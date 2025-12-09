#define TOTEMCORE_TEST
#include <Arduino.h>
#include <unity.h>
#include "../core/TotemCore.h"

TotemCore totem;
String initialSecret;

void test_secret_generation_length() {
    initialSecret = totem.getRoomSecret();
    TEST_ASSERT_EQUAL_UINT32(32, initialSecret.length());
}

void test_secret_regeneration_changes_value() {
    const String before = totem.getRoomSecret();
    totem._testForceRotate();
    const String after = totem.getRoomSecret();
    TEST_ASSERT_NOT_EQUAL_STRING(before.c_str(), after.c_str());
}

void setup() {
    UNITY_BEGIN();
    totem.begin("TOTEM_TEST");
    RUN_TEST(test_secret_generation_length);
    RUN_TEST(test_secret_regeneration_changes_value);
    UNITY_END();
}

void loop() {}


