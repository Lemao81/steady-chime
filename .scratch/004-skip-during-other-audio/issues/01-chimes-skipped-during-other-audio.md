# 01 Chimes during Other Audio

Status: resolved
Blocked by: None (can start immediately)

On Android, a new "Chime during other audio" switch, on by default and directly below Volume, decides whether a Chime may sound over Other Audio: on, the Chime sounds and Other Audio gets quieter meanwhile, also with the app in the background; off, a Chime due in Ring Ringer Mode while Other Audio plays is skipped completely, without sound, vibration or tray notification. Vibrate and Silent Ringer Mode, Do Not Disturb, previews, the Next Chime and iOS are unchanged ([spec](../spec.md), all user stories; ADR 0003).

## Steps

1. **"Chime during other audio" switch**: Settings gain `chimeDuringOtherAudio`, default true, parsed like `vibrateInVibrateMode`. On Android only, the sound section shows a "Chime during other audio" / "Signal bei anderer Wiedergabe" switch directly below the Volume slider, above the vibration section. Each scheduled Chime carries the value in its notification data, so a change reschedules all Chimes through the existing Chime sync. Chime behaviour is unchanged until step 2. Vitest settings parsing cases and a Maestro settings flow assertion for the new switch.
2. **Skip the Chime while Other Audio plays** 🔧: before posting, next to the existing Vibrate Ringer Mode skip, the `chime-tray` presentation delegate checks for the switch being off (a missing key counts as on), Ring Ringer Mode, no silencing by Do Not Disturb and Other Audio playing; then it posts nothing, plays nothing and vibrates nothing. Other Audio is a call (audio mode not normal) or any active playback configuration whose usage is media, game, navigation guidance, assistant, voice communication or alarm; notification, touch and other sonification usages are ignored, and so is a Chime Sound SteadyChime itself is playing, such as a preview. In every other case the existing behaviour stays.
3. **Lower Other Audio from the background** 🔧: when Android refuses the focus request of a Chime that sounds while Other Audio plays, a short-lived `mediaPlayback` foreground service in `chime-tray` requests it again, plays the Chime and stops when the sound ends or fails. When the service or its focus request is refused, the Chime plays without lowering anything. The service shows its own silent notification, "Playing Chime" / "Signal wird abgespielt", with the text taken from the notification data, on its own low-importance channel. The module manifest gains the service and the permissions `FOREGROUND_SERVICE` and `FOREGROUND_SERVICE_MEDIA_PLAYBACK`.

## Notes

- Skipping the post, not just the sound, is what keeps the tray empty and a vibrating channel quiet, as for the Vibrate Ringer Mode skip.
- expo-notifications schedules a daily Chime's next trigger independently of presentation, so a skipped Chime doesn't stop later ones.
- Previews play through the `chime-tray` module directly and never pass the presentation delegate, so they keep playing over Other Audio without any change.
- Every installation is removed before this version is installed, so nothing migrates an older stored value; one without the field parses to true anyway.
- Steps 2 and 3 change native code in `modules/chime-tray`: regenerate the native project and reinstall the dev build before testing.
- The service was proven by a prototype on Android 17 (spec, Further Notes). Testing it needs the app in the background for longer than the 10 s of the "Chime in 10 s" button, because Android grants an app it has just seen on screen extra rights for a few seconds; use a scheduled Chime or raise the delay locally.
- The prototype's code is on the local branch `prototype/duck-service` (`git show prototype/duck-service`). Use it as a reference for the service calls and the manifest, not as finished code: it only detects music, and the Chime is lost if Android refuses the service after it has started.
- No Maestro flow with real Other Audio (spec, Testing Decisions); the skip and the choice between direct and service playback are covered by Robolectric tests in `modules/chime-tray`, and their effect on a real phone by the manual checklist below.

## Acceptance

- [x] Vitest: a stored `chimeDuringOtherAudio` is restored; missing or non-boolean values fall back to true with the other fields kept; fresh-install defaults have it on.
- [x] The Maestro settings flow shows "Chime during other audio" below the Volume slider and above "Vibrate with sound".
- [x] The Maestro Chime flow ("Chime in 10 s", notification in the shade) still passes.
- [ ] Manual checklist on a real Android phone: (Partly done: the unticked lines were not tested.)
    - [x] Switch off, Spotify playing: no sound, no vibration, no tray notification.
    - [x] Switch off, Spotify paused: the Chime sounds.
    - [x] Switch off, a video, navigation prompts, and Spotify at media volume 0: skipped each time.
    - [ ] Switch off, during a call: skipped, no tray notification. (Not tested, by the user's decision on 2026-12-26.)
    - [x] Switch off, Spotify over Bluetooth: skipped.
    - [x] Switch off, Spotify cast to an external speaker: the Chime sounds.
    - [x] Switch off, Spotify playing, app open: skipped.
    - [ ] Switch off, a Chime Sound preview still playing when the Chime is due, no Other Audio: the Chime sounds. (Not tested, by the user's decision on 2026-12-26.)
    - [x] Switch on, Spotify playing, app in the background, phone unlocked and then locked: the Chime sounds, Spotify gets quieter and comes back, and the service notification is gone afterwards.
    - [ ] Switch on, Spotify playing, app open: the same, without a service notification. (Not tested, by the user's decision on 2026-12-26.)
    - [ ] Switch on, Spotify playing, app in the background, "Alarms & reminders" not allowed: the Chime sounds, possibly late, even if Spotify doesn't get quieter. (Not tested, by the user's decision on 2026-12-26.)
    - [x] Switch on, nothing playing: the Chime sounds, without a service notification.
    - [ ] Switch on, during a call: no sound, the tray notification appears as before. (Not tested, by the user's decision on 2026-12-26.)
    - [x] Vibrate Ringer Mode with Spotify playing: behaviour follows "Vibrate in vibrate mode" as before.
    - [x] Silent Ringer Mode, and Do Not Disturb, with Spotify playing and the switch on and off: no sound, the tray notification behaves as before.
    - [ ] A Chime Sound preview while Spotify plays: plays and ducks Spotify. (Not tested, by the user's decision on 2026-12-26.)
    - [ ] After a skipped Chime, with the Other Audio stopped: the next Chime sounds. (Not tested, by the user's decision on 2026-12-26.)
