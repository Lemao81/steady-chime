# Vibrate Mode Chimes spec

Status: ready-for-agent

Vocabulary: see `GLOSSARY.md`, especially Ringer Mode. Decisions: see `docs/adr/`, especially ADR 0003 (Android Chimes are played by the app).

## Problem Statement

On Android, a Chime always reaches the user when the phone is in Vibrate Ringer Mode: it vibrates, either through the vibrating notification channel or from the app itself, and its notification appears in the tray. A user who puts the phone in Vibrate Ringer Mode usually wants to be left alone, but SteadyChime offers no way to stay out of the way then. Its only vibration setting, labelled "Vibrate", is also misleading: it does not choose between sound and vibration, it only adds vibration to the sound in Ring Ringer Mode.

## Solution

Android Settings get two clearly labelled vibration switches. The existing one is renamed "Vibrate with sound" and keeps its behaviour: in Ring Ringer Mode it adds vibration to the Chime Sound. A new "Vibrate in vibrate mode" switch, off by default, decides what happens in Vibrate Ringer Mode: on, the Chime vibrates as it does today; off, the Chime is skipped completely, without vibration and without a notification in the tray. Ring Ringer Mode, Silent Ringer Mode, Do Not Disturb, calls, previews and iOS are unchanged. The Next Chime keeps showing the upcoming Chime Slot, since the Ringer Mode is only known when a Chime is due.

## User Stories

1. As an Android user, I want a "Vibrate in vibrate mode" switch in Settings, so that I decide whether Chimes reach me while my phone is in Vibrate Ringer Mode.
2. As an Android user, I want no vibration from a Chime in Vibrate Ringer Mode while that switch is off, so that SteadyChime leaves me alone when I've muted my phone.
3. As an Android user, I want no Chime notification in the tray in Vibrate Ringer Mode while that switch is off, so that nothing from SteadyChime piles up while I don't want to be bothered.
4. As an Android user, I want a Chime in Vibrate Ringer Mode to vibrate once with the Chime vibration pattern while that switch is on, so that I can still feel my reminders when I want to.
5. As an Android user, I want a Chime in Vibrate Ringer Mode to show its self-dismissing notification while that switch is on, as before, so that I can see a Chime happened.
6. As an Android user, I want "Vibrate in vibrate mode" to be off on a fresh install, so that SteadyChime only reminds me in Ring Ringer Mode until I choose otherwise.
7. As an Android user, I want the existing Vibrate switch labelled "Vibrate with sound", so that I understand it adds vibration to the Chime Sound in Ring Ringer Mode.
8. As an Android user, I want "Vibrate with sound" to keep working as before, so that Chimes in Ring Ringer Mode sound, or sound and vibrate, as I chose.
9. As an Android user, I want "Vibrate with sound" to be off on a fresh install, as before, so that Chimes only sound until I choose otherwise.
10. As an Android user with both switches on, I want a Chime in Vibrate Ringer Mode to vibrate only once, so that the two settings don't add up to a double buzz.
11. As an Android user with "Vibrate with sound" on and "Vibrate in vibrate mode" off, I want no vibration in Vibrate Ringer Mode, so that the Ring Ringer Mode setting never leaks into Vibrate Ringer Mode.
12. As an Android user, I want both vibration switches next to each other in one Settings section, so that I see at a glance how Chimes behave in each Ringer Mode.
13. As an Android user, I want a changed "Vibrate in vibrate mode" to apply from the next Chime on, so that I don't have to pause and reactivate anything.
14. As an Android user, I want a Chime that was skipped in Vibrate Ringer Mode not to affect later Chimes, so that switching back to Ring Ringer Mode brings Chimes back at the next Chime Slot.
15. As an Android user, I want a Chime while the app is open to follow the same rules, so that behaviour doesn't depend on whether the app is in front.
16. As an Android user, I want Chimes in Silent Ringer Mode to behave as before (no sound, no vibration, a quiet self-dismissing notification), so that this change only touches Vibrate Ringer Mode.
17. As an Android user, I want Do Not Disturb, calls and the Android notification settings for SteadyChime to keep silencing Chimes as before, so that the system switches I rely on keep working.
18. As an Android user, I want the Next Chime on Home to keep showing the upcoming Chime Slot in Vibrate Ringer Mode, so that Home always reflects my schedule.
19. As an Android user, I want Chime Sound previews in Settings to keep playing whatever the Ringer Mode, so that I can still hear a sound I'm choosing.
20. As an Android user, I want the vibrating notification category in Android's notification settings to carry the "Vibrate with sound" name, so that it matches what I see in the app.
21. As an iOS user, I want neither vibration switch, so that I'm not offered controls my phone handles itself.
22. As an iOS user, I want Chimes to behave as before, so that nothing changes for me.
23. As a user of any supported language, I want both switch labels translated, so that Settings reads naturally in my language.

## Implementation Decisions

- **Settings**: the stored `vibrate` field becomes `vibrateWithSound`, and a new `vibrateInVibrateMode` field joins it; both are booleans defaulting to false. Settings parsing restores a stored boolean and falls back to false for a missing or non-boolean value, keeping the other fields. An old stored `vibrate` value is ignored: every installation is removed before this version is installed, so there is no migration.
- **Labels**: "Vibrate with sound" / "Mit Ton vibrieren" and "Vibrate in vibrate mode" / "Im Vibrationsmodus vibrieren", replacing the "Vibrate" / "Vibrieren" string. The vibrating Chime channel's visible name follows the "Vibrate with sound" label.
- **Notification channel**: unchanged apart from its name. Its vibration still follows "Vibrate with sound", so in Ring Ringer Mode the channel provides the vibration alongside the app-played Chime Sound.
- **Carrying the setting to delivery time**: as with the Chime Volume, each scheduled Chime carries "Vibrate in vibrate mode" in its notification data, and a changed value reschedules all Chimes through the existing Chime sync.
- **Native skip (Android, `chime-tray` presentation delegate)**: before the notification is posted, the delegate checks the Ringer Mode. In Vibrate Ringer Mode with "Vibrate in vibrate mode" off, it neither posts the notification nor plays or vibrates anything. Skipping the post is what keeps a vibrating channel from buzzing: Android vibrates such a channel in Vibrate Ringer Mode, and the app cannot stop that once the notification is posted. In every other case the existing behaviour of ADR 0003 applies unchanged: with the switch on in Vibrate Ringer Mode, the channel vibrates if "Vibrate with sound" is on, otherwise the app vibrates.
- **Rescheduling is unaffected**: expo-notifications schedules a daily Chime's next trigger after handing it to the presentation path, regardless of whether the notification is posted, so a skipped Chime does not stop later ones.
- **Settings screen**: the Android-only vibration section shows "Vibrate with sound", then "Vibrate in vibrate mode".
- **iOS**: unchanged; neither switch is shown, and the new field is stored but unused there.
- **Docs**: `GLOSSARY.md` gains Ringer Mode and rewords Chime, Active and Next Chime; ADR 0003's consequences describe the skip in Vibrate Ringer Mode and the renamed settings.
- **Native change**: the delegate change touches native code in a local module, so testing it needs a regenerated native project and a reinstalled dev build.

## Testing Decisions

- A good test checks behaviour observable from outside (what Settings restores, what Settings shows, whether a Chime is delivered), never internal calls or structure.
- **Settings parsing (Vitest)**: stored `vibrateWithSound` and `vibrateInVibrateMode` are restored; missing or non-boolean values fall back to false with the other fields kept; an old `vibrate` value is ignored; fresh-install defaults have both off. Prior art: the existing settings parsing tests.
- **Maestro settings flow (Android emulator, ADR 0002)**: asserts that both switches are shown with their new labels. Prior art: the Volume slider assertions in the settings flow.
- **Maestro Chime flow**: unchanged, as the regression check that a Chime is still delivered in Ring Ringer Mode with the new defaults.
- **Manual checklist on a real Android phone**, for what Vitest and Maestro can't observe:
    - Ring Ringer Mode: sound only; with "Vibrate with sound" on, sound and vibration.
    - Vibrate Ringer Mode, "Vibrate in vibrate mode" off: no vibration and no tray notification, with "Vibrate with sound" off and on.
    - Vibrate Ringer Mode, "Vibrate in vibrate mode" on: one vibration and a self-dismissing notification, with "Vibrate with sound" off and on.
    - Switching from Vibrate back to Ring Ringer Mode: the next Chime sounds.
    - Silent Ringer Mode: no sound, no vibration, quiet notification, as before.
    - The Next Chime on Home still shows in Vibrate Ringer Mode.
- **Kotlin (Robolectric)**: none were written with this feature. `modules/chime-tray` has had a test setup since feature 004, so a change to the Ringer Mode check covers it there.
- A Maestro flow in Vibrate Ringer Mode was rejected because Maestro can't set the Ringer Mode and `pnpm test:e2e` can't do the host-side `adb` step.

## Out of Scope

- Skipping the notification in Silent Ringer Mode or Do Not Disturb.
- Any vibration or Ringer Mode setting on iOS.
- Hiding or marking the Next Chime on Home while the phone is in Vibrate Ringer Mode.
- Migrating a stored `vibrate` value or old notification channels.
- A separate vibration pattern per Ringer Mode.

## Further Notes

- The default of "Vibrate in vibrate mode" (off) changes behaviour compared with today, where Chimes always vibrate in Vibrate Ringer Mode; this is intended.
- ADR 0003 stands; only its consequence about vibrate mode and its note on Android-only settings changed. The change is easy to reverse, so it got no ADR of its own.
