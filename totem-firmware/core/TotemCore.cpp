#include "TotemCore.h"
#include <esp_system.h>

// --- Callback Bridge -------------------------------------------------------

class TotemCore::ServerCallbacks : public NimBLEServerCallbacks {
public:
    explicit ServerCallbacks(TotemCore* parent) : parent_(parent) {}

    void onConnect(NimBLEServer* pServer, ble_gap_conn_desc* desc) override {
        if (!desc) {
            pServer->disconnect(pServer->getConnId());
            return;
        }

        const uint16_t connHandle = desc->conn_handle;
        int8_t rssi = desc->rssi;
        if (rssi == 0) {
            rssi = NimBLEDevice::getRSSI(connHandle);
        }
        parent_->lastRSSI = rssi;

        // RSSI gate (Article III)
        if (!TotemCore::rssiGate(rssi, parent_->rssiThreshold)) {
            pServer->disconnect(connHandle);
            return;
        }

        // Topology enforcement (Article II)
        parent_->enforceTopology(connHandle);

        // Update peer count after enforcement
        parent_->peerCount = NimBLEDevice::getServer()->getConnectedCount();

        if (parent_->connectCb) {
            // IP is optional; not all stacks expose it. Pass empty string.
            parent_->connectCb("", rssi);
        }
    }

    void onDisconnect(NimBLEServer* pServer) override {
        parent_->peerCount = NimBLEDevice::getServer()->getConnectedCount();
        if (parent_->disconnectCb) parent_->disconnectCb();
        pServer->startAdvertising();
    }

private:
    TotemCore* parent_;
};

// --- TotemCore Implementation ---------------------------------------------

TotemCore::TotemCore()
    : pServer(nullptr),
      pService(nullptr),
      pPCEndpoint(nullptr),
      pPhoneEndpoint(nullptr),
      pSecretEndpoint(nullptr),
      pAdvertising(nullptr),
      roomSecret(""),
      lastRotationTime(0),
      rssiThreshold(DEFAULT_RSSI_THRESHOLD),
      maxPeers(MAX_PEERS),
      peerCount(0),
      lastRSSI(-100),
      advertisingState(false) {}

void TotemCore::begin(String deviceName) {
    NimBLEDevice::init(deviceName.c_str());
    NimBLEDevice::setSecurityAuth(false, false, true);

    pServer = NimBLEDevice::createServer();
    pServer->setCallbacks(new ServerCallbacks(this));

    pService = pServer->createService(TOTEM_SERVICE_UUID);

    pPCEndpoint = pService->createCharacteristic(
        PC_ENDPOINT_UUID,
        NIMBLE_PROPERTY::READ | NIMBLE_PROPERTY::WRITE | NIMBLE_PROPERTY::NOTIFY);

    pPhoneEndpoint = pService->createCharacteristic(
        PHONE_ENDPOINT_UUID,
        NIMBLE_PROPERTY::READ | NIMBLE_PROPERTY::WRITE | NIMBLE_PROPERTY::NOTIFY);

    pSecretEndpoint = pService->createCharacteristic(
        ROOM_SECRET_UUID,
        NIMBLE_PROPERTY::READ | NIMBLE_PROPERTY::NOTIFY);

    generateNewSecret();
    pSecretEndpoint->setValue(roomSecret.c_str());

    pService->start();

    pAdvertising = NimBLEDevice::getAdvertising();
    pAdvertising->addServiceUUID(TOTEM_SERVICE_UUID);
    pAdvertising->setScanResponse(true);
    pAdvertising->setMinPreferred(0x06);
    pAdvertising->setMaxPreferred(0x12);
}

void TotemCore::start() {
    if (!pAdvertising) return;
    pAdvertising->start();
    advertisingState = true;
}

void TotemCore::stop() {
    if (!pAdvertising) return;
    pAdvertising->stop();
    advertisingState = false;
}

void TotemCore::update() {
    const unsigned long now = millis();
    if (now - lastRotationTime >= ROTATION_INTERVAL_MS) {
        generateNewSecret();
    }
}

void TotemCore::setRSSIThreshold(int8_t threshold) {
    rssiThreshold = threshold;
}

void TotemCore::setMaxPeers(uint8_t max) {
    maxPeers = max;
}

void TotemCore::onPeerConnect(OnPeerConnectCallback cb) { connectCb = cb; }
void TotemCore::onPeerDisconnect(OnPeerDisconnectCallback cb) { disconnectCb = cb; }
void TotemCore::onSecretRotate(OnSecretRotateCallback cb) { rotateCb = cb; }

bool TotemCore::isAdvertising() const { return advertisingState; }
uint8_t TotemCore::getPeerCount() const { return peerCount; }
String TotemCore::getRoomSecret() const { return roomSecret; }
int8_t TotemCore::getLastRSSI() const { return lastRSSI; }

void TotemCore::generateNewSecret() {
    uint8_t raw[16];
    esp_fill_random(raw, sizeof(raw));

    char hexString[33];
    for (int i = 0; i < 16; i++) {
        sprintf(hexString + (i * 2), "%02x", raw[i]);
    }
    hexString[32] = '\0';

    roomSecret = String(hexString);
    lastRotationTime = millis();

    if (pSecretEndpoint) {
        pSecretEndpoint->setValue(roomSecret.c_str());
        pSecretEndpoint->notify();
    }

    if (rotateCb) rotateCb(roomSecret.c_str());
}

bool TotemCore::rssiGate(int8_t rssi, int8_t threshold) {
    return rssi >= threshold;
}

void TotemCore::enforceTopology(uint16_t connHandle) {
    const uint8_t connected = NimBLEDevice::getServer()->getConnectedCount();
    if (connected > maxPeers) {
        NimBLEDevice::getServer()->disconnect(connHandle);
    }
}


