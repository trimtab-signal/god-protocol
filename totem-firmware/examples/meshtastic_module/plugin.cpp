#include <Arduino.h>
#include "TotemCore.h"

TotemCore totem;

void setup() {
    totem.begin("TOTEM_MESHTASTIC");
    totem.onPeerConnect([](const char*, int8_t){
        // Hook into Meshtastic UI to display active link.
    });
}

void loop() {
    totem.update();
    // Example trigger: enable sync for 30 seconds when a user button is pressed.
    // Replace with actual Meshtastic integration hook.
}


