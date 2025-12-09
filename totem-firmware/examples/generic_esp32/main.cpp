#include <Arduino.h>
#include "TotemCore.h"

TotemCore totem;
const int LED_PIN = 2; // Built-in LED on many ESP32 boards

void setup() {
    pinMode(LED_PIN, OUTPUT);
    digitalWrite(LED_PIN, LOW);

    totem.begin("TOTEM_GENERIC");

    totem.onPeerConnect([](const char*, int8_t){
        digitalWrite(LED_PIN, HIGH); // Light up on connect
    });

    totem.onPeerDisconnect([](){
        digitalWrite(LED_PIN, LOW); // Off on disconnect
    });

    totem.start(); // Always advertising for generic demo
}

void loop() {
    totem.update();
}


