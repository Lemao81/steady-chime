# 02 Android Chimes played by the app

Status: ready-for-agent
Blocked by: None (can start immediately)

On Android, every Chime is played by the app at the Chime Volume instead of by the notification, while staying silent wherever a Chime was silent before (ADR 0003; [spec](../spec.md), user stories 11-23 and 28). The Chime Volume stays at its 70 % default until issue 03 adds the slider.

## Steps

1. **Chime Volume setting**: Settings gain a Chime Volume, a whole percentage in steps of 10 from 10 to 100, default 70. Settings parsing restores a valid stored value and falls back to the default for a missing, off-step, out-of-range or non-numeric one, keeping the other fields. Vitest tests in the style of the existing settings parsing tests, including the fresh-install defaults.
2. **App-played Chimes** 🔧: the Android Chime notification channel has no sound and its identifier depends only on Vibrate. Each scheduled Chime carries its Chime Sound and Chime Volume in its notification data, next to the self-dismiss timeout, so a changed Chime Volume reschedules all Chimes through the existing Chime sync. The `chime-tray` presentation delegate plays the Chime Sound with alarm audio usage at the Chime Volume as a share of the alarm volume, in the background and in the foreground. iOS scheduling is unchanged.
3. **Android 8 minimum** 📦 🔧: the app requires Android 8 (API 26) or later, set as `minSdkVersion` through the `expo-build-properties` config plugin, so it can't be installed on Android 7 and earlier; the Android 7 handling from step 2 (stripping the notification sound) and the version check around the self-dismiss timeout are removed.
4. **Respecting the phone's state** 🔧: at presentation, the delegate plays nothing when Android would not show the notification (app notifications or the Chime channel turned off) or when the Chime channel is set to silent (importance below default); plays no sound during a call, in silent mode or in Do Not Disturb (any interruption filter other than "all"), unless Do Not Disturb is in priority mode and the Chime channel may override it; in vibrate mode plays no sound and vibrates with the Chime vibration pattern unless the channel already vibrates because Vibrate is on; otherwise holds temporary, duck-allowed audio focus for the length of the sound and gives it back afterwards.

## Notes

- After step 2 and until step 4, Android Chimes also sound in silent mode, vibrate mode, Do Not Disturb and calls; acceptable while the app is unreleased.
- Steps 2 to 4 change native code in `modules/chime-tray`: regenerate the native project and reinstall the dev build before testing.
- Every installation is removed before this version is installed, so nothing handles channels or scheduled Chimes left by earlier versions (decided during step 2).
- The app requires Android 8 (API 26) or later through `expo-build-properties`, so the native code has no Android 7 branches (decided during step 3).
- The notification data also carries the Chime vibration pattern, for vibrating in vibrate mode. On Android 8 to 12 that vibration uses the deprecated `Vibrator.vibrate(effect, AudioAttributes)`, the only call there that carries the notification usage, with its deprecation warning suppressed (decided during step 4).
- A Chime sounds in Do Not Disturb when the user lets the Chime channel override it, so that deliberately letting SteadyChime through works (decided during step 4). Android offers apps no public way to read whether the active Do Not Disturb mode lets such channels through, so only the channel's own setting is checked.
- No Kotlin unit tests (spec, Testing Decisions); the phone-state behaviour is verified by the manual checklist below.

## Acceptance

- [x] Vitest: a stored Chime Volume is restored; missing, off-step, out-of-range and non-numeric values fall back to 70 % with the other fields kept; fresh-install defaults include 70 %.
- [ ] The Maestro Chime flow ("Chime in 10 s", notification in the shade) still passes.
- [ ] Manual checklist on a real Android phone:
    - [ ] A Chime sounds at the alarm volume, unaffected by the notification volume.
    - [ ] Silent mode: no sound.
    - [ ] Vibrate mode with Vibrate off: vibrates, no sound.
    - [ ] Do Not Disturb: no sound.
    - [ ] Do Not Disturb with the Chime category allowed to override it: sounds.
    - [ ] During a call: no sound.
    - [ ] Chime category turned off in Android settings: no sound.
    - [ ] Chime category set to Silent in Android settings: no sound, no vibration.
    - [ ] Music playing: gets quieter during the Chime and comes back.
    - [ ] A Chime while the app is open sounds the same.
    - [ ] Android's notification settings for the app show only the Chime channels in use (no per-sound channels).
