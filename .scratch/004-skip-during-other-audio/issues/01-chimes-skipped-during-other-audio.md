# 01 Chimes skipped during Other Audio

Status: ready-for-agent
Blocked by: None (can start immediately)

On Android, a new "Skip during other audio" switch, off by default and directly below Volume, decides whether a Chime may sound over Other Audio: on, a Chime due in Ring Ringer Mode while Other Audio plays is skipped completely, without sound, vibration or tray notification; off, the Chime sounds and ducks Other Audio as before. Vibrate and Silent Ringer Mode, Do Not Disturb, previews, the Next Chime and iOS are unchanged ([spec](../spec.md), all user stories; ADR 0003).

## Steps

1. **"Skip during other audio" switch**: Settings gain `skipDuringOtherAudio`, default false, parsed like `vibrateInVibrateMode`. On Android only, the sound section shows a "Skip during other audio" / "Bei anderer Wiedergabe aussetzen" switch directly below the Volume slider, above the vibration section. Each scheduled Chime carries the value in its notification data, so a change reschedules all Chimes through the existing Chime sync. Chime behaviour is unchanged until step 2. Vitest settings parsing cases and a Maestro settings flow assertion for the new switch.
2. **Skip the Chime while Other Audio plays** 🔧: before posting, next to the existing Vibrate Ringer Mode skip, the `chime-tray` presentation delegate checks for the switch being on (a missing key counts as off), Ring Ringer Mode and Other Audio playing; then it posts nothing, plays nothing and vibrates nothing. Other Audio is a call (audio mode not normal) or any active playback configuration whose usage is media, game, navigation guidance, assistant, voice communication or alarm; notification, touch and other sonification usages are ignored. In every other case the existing behaviour stays. ADR 0003's consequences gain that, when the user chooses, the app skips a Chime entirely while Other Audio plays instead of lowering it.

## Notes

- Skipping the post, not just the sound, is what keeps the tray empty and a vibrating channel quiet, as for the Vibrate Ringer Mode skip.
- expo-notifications schedules a daily Chime's next trigger independently of presentation, so a skipped Chime doesn't stop later ones.
- Previews play through the `chime-tray` module directly and never pass the presentation delegate, so they keep playing over Other Audio without any change.
- Every installation is removed before this version is installed, so nothing migrates an older stored value; one without the field parses to false anyway.
- Step 2 changes native code in `modules/chime-tray`: regenerate the native project and reinstall the dev build before testing.
- No Kotlin unit tests and no Maestro flow with real Other Audio (spec, Testing Decisions); the skip is verified by the manual checklist below.

## Acceptance

- [ ] Vitest: a stored `skipDuringOtherAudio` is restored; missing or non-boolean values fall back to false with the other fields kept; fresh-install defaults have it off.
- [ ] The Maestro settings flow shows "Skip during other audio" below the Volume slider and above "Vibrate with sound".
- [ ] The Maestro Chime flow ("Chime in 10 s", notification in the shade) still passes.
- [ ] Manual checklist on a real Android phone:
    - [ ] Switch on, Spotify playing: no sound, no vibration, no tray notification.
    - [ ] Switch on, Spotify paused: the Chime sounds.
    - [ ] Switch on, a video, navigation prompts, and Spotify at media volume 0: skipped each time.
    - [ ] Switch on, during a call: skipped, no tray notification.
    - [ ] Switch on, Spotify over Bluetooth: skipped.
    - [ ] Switch on, Spotify cast to an external speaker: the Chime sounds.
    - [ ] Switch off, Spotify playing: the Chime sounds and Spotify ducks.
    - [ ] Vibrate Ringer Mode with Spotify playing: behaviour follows "Vibrate in vibrate mode" as before.
    - [ ] A Chime Sound preview while Spotify plays: plays and ducks Spotify.
    - [ ] After a skipped Chime, with the Other Audio stopped: the next Chime sounds.
