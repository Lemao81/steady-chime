# 01 Chimes skipped in Vibrate Ringer Mode

Status: ready-for-agent
Blocked by: None (can start immediately)

On Android, the existing Vibrate setting becomes "Vibrate with sound", and a new "Vibrate in vibrate mode" switch, off by default, decides whether a Chime reaches the user in Vibrate Ringer Mode: on, it vibrates and shows its notification as before; off, the Chime is skipped completely, without vibration and without a tray notification ([spec](../spec.md), all user stories; ADR 0003).

## Steps

1. **Rename Vibrate to "Vibrate with sound"**: the stored setting `vibrate` becomes `vibrateWithSound`, default false, with no migration of an old `vibrate` value. The Settings label becomes "Vibrate with sound" / "Mit Ton vibrieren", and the vibrating Chime channel's visible name follows it. Chime behaviour is unchanged. Vitest settings parsing tests cover the renamed field, its false fallback for missing or non-boolean values, and that an old `vibrate` value is ignored; the Maestro settings flow asserts the new label.
2. **Keep the test Chime in the tray for the Maestro Chime flow**: since real Chimes leave the tray 1 ms after they arrive, the Maestro Chime flow can no longer see the "Chime in 10 s" notification in the shade, and its failure leaves the shade open for the flows after it. The dev test Chime in `src/notifications/dev-chimes.ts` sets its own `timeoutAfterMs` of 10 s instead of `CHIME_TIMEOUT_MS`; real Chimes keep the 1 ms timeout. The Maestro Chime flow passes again; it no longer covers how fast a real Chime leaves the tray.
3. **"Vibrate in vibrate mode"** 🔧: Settings gain `vibrateInVibrateMode`, default false, parsed like `vibrateWithSound`. The Android-only vibration section shows a "Vibrate in vibrate mode" / "Im Vibrationsmodus vibrieren" switch below "Vibrate with sound". Each scheduled Chime carries the value in its notification data, so a change reschedules all Chimes through the existing Chime sync. Before posting, the `chime-tray` presentation delegate checks the Ringer Mode: in Vibrate Ringer Mode with the switch off it posts nothing, plays nothing and vibrates nothing; in every other case the existing behaviour stays. Vitest cases and a Maestro assertion for the new switch.

## Notes

- Skipping the post, not just the app's own vibration, is required: with "Vibrate with sound" on, the channel vibrates in Vibrate Ringer Mode once the notification is posted, and the app can't stop that.
- expo-notifications schedules a daily Chime's next trigger independently of presentation, so a skipped Chime doesn't stop later ones.
- Every installation is removed before this version is installed, so nothing handles an old stored `vibrate` value or old channels.
- Step 3 changes native code in `modules/chime-tray`: regenerate the native project and reinstall the dev build before testing.
- No Kotlin unit tests (spec, Testing Decisions); the Ringer Mode behaviour is verified by the manual checklist below.

## Acceptance

- [ ] Vitest: stored `vibrateWithSound` and `vibrateInVibrateMode` are restored; missing or non-boolean values fall back to false with the other fields kept; an old `vibrate` value is ignored; fresh-install defaults have both off.
- [ ] The Maestro settings flow shows "Vibrate with sound" and "Vibrate in vibrate mode".
- [x] The Maestro Chime flow ("Chime in 10 s", notification in the shade) still passes.
- [ ] Manual checklist on a real Android phone:
    - [ ] Ring Ringer Mode, "Vibrate with sound" off: sound, no vibration.
    - [ ] Ring Ringer Mode, "Vibrate with sound" on: sound and vibration.
    - [ ] Vibrate Ringer Mode, "Vibrate in vibrate mode" off, "Vibrate with sound" off: no vibration, no tray notification.
    - [ ] Vibrate Ringer Mode, "Vibrate in vibrate mode" off, "Vibrate with sound" on: no vibration, no tray notification.
    - [ ] Vibrate Ringer Mode, "Vibrate in vibrate mode" on, "Vibrate with sound" off: one vibration, self-dismissing notification.
    - [ ] Vibrate Ringer Mode, "Vibrate in vibrate mode" on, "Vibrate with sound" on: one vibration, self-dismissing notification.
    - [ ] After a skipped Chime, switching back to Ring Ringer Mode: the next Chime sounds.
    - [ ] Silent Ringer Mode: no sound, no vibration, quiet notification, as before.
    - [ ] The Next Chime on Home still shows in Vibrate Ringer Mode.
    - [ ] Android's notification settings name the vibrating Chime category after "Vibrate with sound".
