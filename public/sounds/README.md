# Sound Assets

## Required Files

- `click.mp3` - Mechanical click sound for haptic feedback
  - Should mimic the "Kailh Box Navy" switch sound
  - Short, crisp, satisfying click
  - Volume: 0.5 (controlled in code)

## Implementation

The `useHaptics` hook will attempt to play this file on all interactions.
If the file is missing or autoplay is blocked, the interaction will still work
(vibration will still trigger), but the audio confirmation will be silent.

This is intentional - the system degrades gracefully.

