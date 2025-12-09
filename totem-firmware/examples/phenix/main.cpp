#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_MCP23017.h>
#include <FastLED.h>
#include "TotemCore.h"
#include "../core/hal_config.h"

// --- LED configuration ---
#define LED_COUNT 8        // adjust if your strip has fewer LEDs
#define LED_BRIGHTNESS 64  // keep modest for power/heat

Adafruit_MCP23017 mcp;
TotemCore totem;
CRGB leds[LED_COUNT];

// Non-blocking LED state helper
class PhenixLED {
public:
    enum State { IDLE, ADVERTISING, CONNECTED, PANIC };

    void begin() {
        FastLED.addLeds<WS2812B, PIN_LED_STRIP, GRB>(leds, LED_COUNT);
        FastLED.setBrightness(LED_BRIGHTNESS);
        setState(IDLE);
    }

    void setState(State s) { currentState = s; }

    void update() {
        uint8_t brightness = 0;
        switch (currentState) {
            case ADVERTISING: // Fast yellow pulse
                brightness = beatsin8(60, 40, 200);
                fill_solid(leds, LED_COUNT, CRGB::Yellow);
                break;
            case CONNECTED: // Slow cyan breathe
                brightness = beatsin8(15, 60, 200);
                fill_solid(leds, LED_COUNT, CRGB::Cyan);
                break;
            case PANIC: // Rapid red strobe
                brightness = beatsin8(240, 180, 255);
                fill_solid(leds, LED_COUNT, CRGB::Red);
                break;
            case IDLE:
            default:
                brightness = 10;
                fill_solid(leds, LED_COUNT, CRGB::Black);
                break;
        }
        FastLED.setBrightness(brightness);
        FastLED.show();
    }

private:
    State currentState{IDLE};
};

PhenixLED statusLight;

static bool readTrigger(uint8_t pin) {
    return mcp.digitalRead(pin) == LOW; // active low
}

void setup() {
    Serial.begin(115200);

    Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
    if (!mcp.begin_I2C(MCP_ADDR)) {
        Serial.println("MCP23017 not found");
        while (true) delay(100);
    }

    // Configure trigger pins as inputs with pullups
    mcp.pinMode(MCP_L_TRIG, INPUT_PULLUP);
    mcp.pinMode(MCP_R_TRIG, INPUT_PULLUP);

    statusLight.begin();

    totem.begin("PHENIX_V1");
    totem.onSecretRotate([](const char*) { statusLight.setState(PhenixLED::ADVERTISING); });
    totem.onPeerConnect([](const char*, int8_t) { statusLight.setState(PhenixLED::CONNECTED); });
    totem.onPeerDisconnect([]() { statusLight.setState(PhenixLED::IDLE); });
}

void loop() {
    const bool lTrig = readTrigger(MCP_L_TRIG);
    const bool rTrig = readTrigger(MCP_R_TRIG);

    // Ritual: advertise only when both triggers are held.
    if (lTrig && rTrig) {
        if (!totem.isAdvertising()) {
            statusLight.setState(PhenixLED::ADVERTISING);
            totem.start();
        }
    } else {
        if (totem.isAdvertising() && totem.getPeerCount() == 0) {
            totem.stop();
            statusLight.setState(PhenixLED::IDLE);
        }
    }

    // Visual hint if connected
    if (totem.getPeerCount() > 0) {
        statusLight.setState(PhenixLED::CONNECTED);
    }

    statusLight.update();
    totem.update();
    delay(10);
}


