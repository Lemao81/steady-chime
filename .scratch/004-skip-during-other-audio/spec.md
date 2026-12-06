# Skip During Other Audio spec

Status: ready-for-agent

Vocabulary: see `GLOSSARY.md`, especially Other Audio and Ringer Mode. Decisions: see `docs/adr/`, especially ADR 0003 (Android Chimes are played by the app).

## Problem Statement

On Android, a Chime that sounds while another app is playing audio lowers that audio for the length of the Chime Sound: Spotify, a podcast, a video, navigation prompts or a game all duck under it. During a call the Chime stays silent but still leaves its notification in the tray. A user who is listening to something or talking on the phone may not want to be reminded at all then, but SteadyChime offers no way to stay out of the way of Other Audio.

## Solution

Android Settings get a "Skip during other audio" switch, off by default, directly below Volume. While it is on and Other Audio is playing when a Chime is due in Ring Ringer Mode, the Chime is skipped completely: no sound, no vibration and no notification in the tray. Other Audio is media, video, games, navigation prompts, voice assistants, alarms and phone or VoIP calls playing through the phone, including over Bluetooth and at a media volume of 0; short notification and touch sounds and audio cast to an external speaker are not. Vibrate and Silent Ringer Mode, Do Not Disturb, previews, the Next Chime and iOS are unchanged.

## User Stories

1. As an Android user, I want a "Skip during other audio" switch in Settings, so that I decide whether Chimes may interrupt audio I'm listening to.
2. As an Android user, I want a Chime skipped while music, a podcast or a video plays with that switch on, so that my listening isn't ducked by a reminder.
3. As an Android user, I want a Chime skipped while navigation prompts, a voice assistant, a game or another alarm plays with that switch on, so that nothing the phone is saying or playing gets interrupted.
4. As an Android user, I want a Chime skipped during a phone or VoIP call with that switch on, without the quiet tray notification it leaves today, so that calls stay free of reminders.
5. As an Android user, I want a skipped Chime to leave no sound, no vibration and no tray notification, so that SteadyChime leaves no trace while Other Audio plays.
6. As an Android user, I want a Chime skipped even when the playing audio is inaudible (media volume at 0, a muted video), so that the rule is simple and predictable.
7. As an Android user, I want audio playing over Bluetooth headphones or a Bluetooth speaker to count as Other Audio, so that my listening there isn't interrupted either.
8. As an Android user, I want audio cast to an external speaker not to count as Other Audio, so that Chimes still reach me when my phone itself is quiet.
9. As an Android user, I want a short notification or touch sound from another app not to skip a Chime, so that a key click at the wrong moment doesn't cost me a reminder.
10. As an Android user, I want a Chime to sound and duck Other Audio as before while that switch is off, so that nothing changes until I opt in.
11. As an Android user, I want the switch off on a fresh install, so that SteadyChime keeps reminding me until I choose otherwise.
12. As an Android user, I want the switch directly below Volume, so that it sits with the other settings about the Chime Sound.
13. As an Android user, I want Chimes in Vibrate Ringer Mode to keep following "Vibrate in vibrate mode" whether or not Other Audio plays, so that this switch only touches Chimes that would sound.
14. As an Android user, I want Chimes in Silent Ringer Mode and Do Not Disturb to behave as before, so that this change only touches Ring Ringer Mode.
15. As an Android user, I want a skipped Chime not to affect later Chimes, so that the next Chime Slot after the Other Audio stops sounds normally.
16. As an Android user, I want a changed switch to apply from the next Chime on, so that I don't have to pause and reactivate anything.
17. As an Android user, I want a Chime while the app is open to follow the same rules, so that behaviour doesn't depend on whether the app is in front.
18. As an Android user, I want the Next Chime on Home to keep showing the upcoming Chime Slot while Other Audio plays, so that Home always reflects my schedule.
19. As an Android user, I want Chime Sound previews in Settings to keep playing while Other Audio plays, so that I can still hear a sound I'm choosing.
20. As an iOS user, I want no such switch, so that I'm not offered a control my phone can't honour.
21. As an iOS user, I want Chimes to behave as before, so that nothing changes for me.
22. As a user of any supported language, I want the switch label translated, so that Settings reads naturally in my language.

## Implementation Decisions

- **Settings**: a new `skipDuringOtherAudio` boolean field, default false. Settings parsing restores a stored boolean and falls back to false for a missing or non-boolean value, keeping the other fields. Every installation is removed before this version is installed, so there is no migration; an older stored value without the field parses to false anyway.
- **Label**: "Skip during other audio" / "Bei anderer Wiedergabe aussetzen".
- **Settings screen**: on Android only, the switch sits in the sound section directly below the Volume slider, above the vibration section.
- **Carrying the setting to delivery time**: as with "Vibrate in vibrate mode", each scheduled Chime carries `skipDuringOtherAudio` in its notification data, and a changed value reschedules all Chimes through the existing Chime sync. A Chime without the key in its data is treated as off.
- **Native skip (Android, `chime-tray` presentation delegate)**: before the notification is posted, next to the existing Vibrate Ringer Mode skip, the delegate checks for the switch being on, Ring Ringer Mode and Other Audio playing. Then it neither posts the notification nor plays or vibrates anything. In every other case the existing behaviour of ADR 0003 applies unchanged.
- **Detecting Other Audio**: a call is the audio mode not being normal, the check that already silences Chimes during calls. Other playback is any active playback configuration reported by `AudioManager.getActivePlaybackConfigurations()` whose usage is media, game, navigation guidance, assistant, voice communication or alarm; notification, touch and other sonification usages are ignored. Casting plays nothing on the phone and so has no active playback configuration.
- **Rescheduling is unaffected**: expo-notifications schedules a daily Chime's next trigger independently of presentation, so a skipped Chime does not stop later ones, as for the Vibrate Ringer Mode skip.
- **Previews**: unchanged; they play through the `chime-tray` module directly and never pass the presentation delegate.
- **iOS**: unchanged; the switch is not shown, and the field is stored but unused there.
- **Docs**: `GLOSSARY.md` already defines Other Audio. ADR 0003's consequences gain that, when the user chooses, the app skips a Chime entirely while Other Audio plays instead of lowering it. `README.md` stays as it is.
- **Native change**: the delegate change touches native code in a local module, so testing it needs a regenerated native project and a reinstalled dev build.

## Testing Decisions

- A good test checks behaviour observable from outside (what Settings restores, what Settings shows, whether a Chime is delivered), never internal calls or structure.
- **Settings parsing (Vitest)**: a stored `skipDuringOtherAudio` is restored; missing or non-boolean values fall back to false with the other fields kept; fresh-install defaults have it off. Prior art: the existing settings parsing tests.
- **Maestro settings flow (Android emulator, ADR 0002)**: asserts that "Skip during other audio" is shown below the Volume slider and above "Vibrate with sound". Prior art: the vibration switch assertions in the settings flow.
- **Maestro Chime flow**: unchanged, as the regression check that a Chime is still delivered with the new default; nothing plays on the emulator.
- **Manual checklist on a real Android phone**, for the native skip no automated seam reaches:
    - Switch on, Spotify playing: no sound, no vibration, no tray notification.
    - Switch on, Spotify paused: the Chime sounds.
    - Switch on, a video, navigation prompts, and Spotify at media volume 0: skipped each time.
    - Switch on, during a call: skipped, no tray notification.
    - Switch on, Spotify over Bluetooth: skipped.
    - Switch on, Spotify cast to an external speaker: the Chime sounds.
    - Switch off, Spotify playing: the Chime sounds and Spotify ducks.
    - Vibrate Ringer Mode with Spotify playing: behaviour follows "Vibrate in vibrate mode" as before.
    - A Chime Sound preview while Spotify plays: plays and ducks Spotify.
    - After a skipped Chime, with the Other Audio stopped: the next Chime sounds.
- No new seams: no Kotlin unit tests, as in the earlier specs, since the project has no JVM test setup; a Maestro flow with real Other Audio was rejected because Maestro can't start playback in another app.

## Out of Scope

- Any Other Audio setting on iOS, where no app code runs when a Chime is delivered.
- Skipping Chimes in Vibrate or Silent Ringer Mode because of Other Audio.
- Judging whether Other Audio is audible (per-app volume, media volume, output device).
- Hiding or marking the Next Chime on Home while Other Audio plays.
- Delaying a skipped Chime until the Other Audio stops.

## Further Notes

- ADR 0003 stands; only its consequence about lowering other audio gains the optional skip. The switch is easy to reverse, so it got no ADR of its own.
- With the switch on, a call now also skips the Chime's quiet tray notification; with it off, calls keep silencing the Chime as before.
