# 02 Volume Reference: alarm or notification volume

Status: ready-for-agent
Blocked by: 01

On Android, a "Volume relative to" card directly below the volume card lets the user choose the Volume Reference with two radio buttons: "Alarm volume" (default) or "Notification volume". The Chime Volume is that percentage of the chosen phone volume, for Chimes and previews. With "Notification volume", the Chime plays as a notification sound and follows Android's rules for those. iOS is unchanged ([spec](../spec.md), user stories 1-20, and 37-39 for these controls; ADR 0003).

## Steps

1. **"Volume relative to" choice**: Settings gain `volumeReference`, `alarm` or `notification`, default `alarm`; a missing or invalid stored value falls back to `alarm`. On Android only, a card between the volume card and "Chime during other audio" shows the heading "Volume relative to" / "Lautstärke relativ zu" above two radio rows, "Alarm volume" / "Weckerlautstärke" and "Notification volume" / "Benachrichtigungslautstärke"; tapping a label selects its option too. Choosing the other option keeps the percentage and plays a preview immediately, replacing a waiting one. Each scheduled Chime carries the value in its notification data, so a change reschedules all Chimes through the existing Chime sync. Chimes and previews still use the alarm volume until step 2. Vitest settings parsing cases and Maestro settings flow assertions for the card's place and for selecting the other option.
2. **Play at the chosen phone volume** 🔧: in `chime-tray`, the Volume Reference decides the audio usage, alarm or notification, of the playback and of its audio focus request; the Chime Volume is the player's volume within it. It also travels to the playback service and through the preview operation. A Chime without it in its data plays as an alarm sound. When detecting Other Audio, the module subtracts only the Chime Sounds it plays as alarm sounds, so another app's alarm still counts while a Chime Sound plays as a notification sound. `README.md` names both phone volumes. Robolectric tests first.
3. **No sound when Android mutes notification sounds** 🔧: with `notification`, a notification volume of 0 or active Do Not Disturb means that neither a Chime nor a preview is played, no audio focus is requested and the playback service isn't started, including for Chimes the user lets through Do Not Disturb. The Chime's notification and vibration behave as before. A Chime silenced this way by Do Not Disturb isn't skipped during Other Audio. With `alarm`, everything stays as it is. Robolectric tests first.

## Notes

- Steps 2 and 3 change native code in `modules/chime-tray`: regenerate the native project and reinstall the dev build before testing.
- The app never compares the two phone volumes or limits one by the other; Android applies the phone's volume when the sound plays.
- Android reports a notification volume of 0 in silent and vibrate mode too, so the check for 0 also covers previews there.
- Android mutes notification sounds that an app plays itself during Do Not Disturb, even when its notification channel may override it (read from Android's source, not tried on a phone).
- Every installation is removed before this version is installed, so nothing migrates stored values.

## Acceptance

- [ ] Vitest: a stored Volume Reference is restored; a missing or invalid one falls back to `alarm` with the other fields kept; the fresh-install default is `alarm`.
- [ ] Robolectric: a Chime plays with the usage of its Volume Reference, at its Chime Volume, and requests the focus with the same usage; without a Volume Reference it plays as an alarm sound; previews and the playback service follow the given Volume Reference.
- [ ] Robolectric: with "Chime during other audio" off, another app's alarm leads to a skip while a Chime Sound plays as a notification sound.
- [ ] Robolectric: with `notification`, notification volume 0 and Do Not Disturb each lead to no playback, no focus request and no service, for Chimes and previews.
- [ ] Robolectric: with `alarm`, a Chime allowed through Do Not Disturb and a preview in silent mode still play.
- [ ] The Maestro settings flow shows both options between the slider and "Chime during other audio", and the other option can be selected.
- [ ] The Maestro Chime flow still passes.
- [ ] The heading and both options are translated in every catalog language, and a screen reader reads each radio button with its label.
- [ ] iOS shows none of the new controls, and its code paths for Chimes and previews are unchanged.
- [ ] `README.md` names the alarm and the notification volume.
- [ ] Manual checklist on a real Android phone:
    - [ ] Switching the option keeps the percentage and plays the Chime Sound once.
    - [ ] "Alarm volume": loudness follows the alarm slider and not the notification slider.
    - [ ] "Notification volume": loudness follows the notification slider and not the alarm slider, also when the alarm volume is lower.
    - [ ] Changing the phone's slider while the app is closed applies to the next Chime.
    - [ ] "Notification volume" at 0 in Ring mode, in silent mode and in vibrate mode: no sound from Chimes or previews, playing music isn't lowered, and vibration follows its two settings as before.
    - [ ] During a call: no sound with either option.
    - [ ] Do Not Disturb with Chimes let through: silent with "Notification volume", sounds with "Alarm volume".
    - [ ] "Alarm volume": previews play in silent mode and Do Not Disturb.
    - [ ] Headphones connected, "Notification volume": the Chime sounds only there; with music playing, it is no louder than the music.
    - [ ] "Notification volume", music playing, app in the background: the Chime sounds, the music gets quieter and comes back, and the service notification is gone afterwards.
    - [ ] "Notification volume", "Chime during other audio" off, music playing: the Chime is skipped.
