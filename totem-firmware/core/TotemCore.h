#ifndef TOTEM_CORE_H
#define TOTEM_CORE_H

#include <Arduino.h>
#include <NimBLEDevice.h>
#include <functional>

// CONSTITUTIONAL CONSTANTS
#define TOTEM_SERVICE_UUID        "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
#define PC_ENDPOINT_UUID          "beb5483e-36e1-4688-b7f5-ea07361b26a8"
#define PHONE_ENDPOINT_UUID       "beb5483e-36e1-4688-b7f5-ea07361b26a9"
#define ROOM_SECRET_UUID          "beb5483e-36e1-4688-b7f5-ea07361b26aa"

#define DEFAULT_RSSI_THRESHOLD    -80   // ~10 meters
#define ROTATION_INTERVAL_MS      300000 // 5 minutes
#define MAX_PEERS                 4      // K4 topology

// CALLBACK TYPEDEFS
typedef std::function<void(const char* peerIP, int8_t rssi)> OnPeerConnectCallback;
typedef std::function<void(void)> OnPeerDisconnectCallback;
typedef std::function<void(const char* newSecret)> OnSecretRotateCallback;

class TotemCore {
public:
    TotemCore();

    // LIFECYCLE
    void begin(String deviceName); // Init BLE
    void start(); // Start advertising
    void stop();  // Stop advertising
    void update(); // Tick function for timers/rotation

    // CONFIGURATION
    void setRSSIThreshold(int8_t threshold); // Default -80
    void setMaxPeers(uint8_t max); // Default 4

    // EVENT HOOKS (hardware integration)
    void onPeerConnect(OnPeerConnectCallback cb);
    void onPeerDisconnect(OnPeerDisconnectCallback cb);
    void onSecretRotate(OnSecretRotateCallback cb);

    // STATE INSPECTION
    bool isAdvertising() const;
    uint8_t getPeerCount() const;
    String getRoomSecret() const; // 32-char hex string
    int8_t getLastRSSI() const;

#ifdef TOTEMCORE_TEST
    // Test-only helpers
    void _testForceRotate() { generateNewSecret(); }
    void _testSetLastRotationTime(unsigned long t) { lastRotationTime = t; }
#endif

private:
    // BLE handles
    NimBLEServer* pServer;
    NimBLEService* pService;
    NimBLECharacteristic* pPCEndpoint;
    NimBLECharacteristic* pPhoneEndpoint;
    NimBLECharacteristic* pSecretEndpoint;
    NimBLEAdvertising* pAdvertising;

    // Internal state
    String roomSecret;
    unsigned long lastRotationTime;
    int8_t rssiThreshold;
    uint8_t maxPeers;
    uint8_t peerCount;
    int8_t lastRSSI;
    bool advertisingState;

    // Callback storage
    OnPeerConnectCallback connectCb;
    OnPeerDisconnectCallback disconnectCb;
    OnSecretRotateCallback rotateCb;

    // Internal methods
    void generateNewSecret();
    void enforceTopology(uint16_t connHandle);
    static bool rssiGate(int8_t rssi, int8_t threshold);

    // Callback bridge
    class ServerCallbacks;
};

#endif // TOTEM_CORE_H


