# Chime During Other Audio spec

Status: ready-for-agent

Vocabulary: see `GLOSSARY.md`, especially Other Audio and Ringer Mode. Decisions: see `docs/adr/`, especially ADR 0003 (Android Chimes are played by the app).

## Problem Statement

On Android, a Chime sounds even while another app is playing audio: Spotify, a podcast, a video, navigation prompts or a game. A user who is listening to something may not want to be reminded at all then, but SteadyChime offers no way to stay out of the way of Other Audio. During a call the Chime stays silent but still leaves its notification in the tray.

A user who does want the reminder gets it at full strength over their music. The app asks Android to lower the Other Audio, but Android 15 and later refuse that request while SteadyChime is in the background, which is where almost every Chime fires.

## Solution

Android Settings get a "Chime during other audio" switch, on by default, directly below Volume.

- **On**: a Chime sounds over Other Audio, which gets quieter for the length of the Chime Sound and then returns to normal, also while SteadyChime is in the background.
- **Off**: a Chime due in Ring Ringer Mode while Other Audio plays is skipped completely: no sound, no vibration and no notification in the tray.

Other Audio is media, video, games, navigation prompts, voice assistants, alarms and phone or VoIP calls playing through the phone, including over Bluetooth and at a media volume of 0; short notification and touch sounds and audio cast to an external speaker are not. Without Other Audio a Chime sounds as before, whatever the switch says. Vibrate and Silent Ringer Mode, Do Not Disturb, previews, the Next Chime and iOS are unchanged.

## User Stories

1. As an Android user, I want a "Chime during other audio" switch in Settings, so that I decide whether Chimes may interrupt audio I'm listening to.
2. As an Android user, I want a Chime skipped while music, a podcast or a video plays with that switch off, so that my listening isn't interrupted by a reminder.
3. As an Android user, I want a Chime skipped while navigation prompts, a voice assistant, a game or another alarm plays with that switch off, so that nothing the phone is saying or playing gets interrupted.
4. As an Android user, I want a Chime skipped during a phone or VoIP call with that switch off, without the quiet tray notification it leaves today, so that calls stay free of reminders.
5. As an Android user, I want a skipped Chime to leave no sound, no vibration and no tray notification, so that SteadyChime leaves no trace while Other Audio plays.
6. As an Android user, I want a Chime skipped even when the playing audio is inaudible (media volume at 0, a muted video), so that the rule is simple and predictable.
7. As an Android user, I want audio playing over Bluetooth headphones or a Bluetooth speaker to count as Other Audio, so that my listening there isn't interrupted either.
8. As an Android user, I want audio cast to an external speaker not to count as Other Audio, so that Chimes still reach me when my phone itself is quiet.
9. As an Android user, I want a short notification or touch sound from another app not to skip a Chime, so that a key click at the wrong moment doesn't cost me a reminder.
10. As an Android user, I want a Chime to sound over Other Audio while that switch is on, with the Other Audio getting quieter and coming back, so that I hear the Chime without my audio stopping.
11. As an Android user, I want the switch on for a fresh install, so that SteadyChime keeps reminding me until I choose otherwise.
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
22. As a user of any supported language, I want the switch label and the service notification translated, so that the app reads naturally in my language.
23. As an Android user, I want Other Audio to get quieter whether SteadyChime is open, in the background or the phone is locked, so that behaviour doesn't depend on what I last did with the app.
24. As an Android user, I want a Chime to sound even when Android refuses to lower the Other Audio, so that a restriction of the phone never costs me a reminder.
25. As an Android user, I want any extra notification that lowering needs to be silent and gone after the Chime, so that it doesn't distract me.

## Implementation Decisions

- **Settings**: a new `chimeDuringOtherAudio` boolean field, default true. Settings parsing restores a stored boolean and falls back to true for a missing or non-boolean value, keeping the other fields. Every installation is removed before this version is installed, so there is no migration; an older stored value without the field parses to true anyway.
- **Label**: "Chime during other audio" / "Signal bei anderer Wiedergabe".
- **Settings screen**: on Android only, the switch sits in the sound section directly below the Volume slider, above the vibration section.
- **Carrying the setting to delivery time**: as with "Vibrate in vibrate mode", each scheduled Chime carries `chimeDuringOtherAudio` in its notification data, and a changed value reschedules all Chimes through the existing Chime sync. A Chime without the key in its data is treated as on.
- **Native skip (Android, `chime-tray` presentation delegate)**: before the notification is posted, next to the existing Vibrate Ringer Mode skip, the delegate checks for the switch being off, Ring Ringer Mode, no silencing by Do Not Disturb and Other Audio playing. Then it neither posts the notification nor plays or vibrates anything.
- **Lowering Other Audio**: a Chime that sounds first requests duck-allowed audio focus as today. Granted, it plays as today; this covers an open app and Android versions without the restriction. Refused while Other Audio plays, the Chime is played by a short-lived foreground service (the workaround below). Refused without Other Audio, it plays as today, since there is nothing to lower.
- **Workaround service**: a foreground service of type `mediaPlayback` in `chime-tray`, started from the presentation delegate. It enters the foreground, requests the focus again, plays the Chime Sound with alarm audio usage at the Chime Volume, gives the focus back and stops as soon as the sound ends or fails. The "short service" type is not an option: Android 17 does not accept it for background audio. Android allows the start from the background because the Chime comes from an exact alarm; without the "Alarms & reminders" permission Chimes are inexact, and the fallback applies.
- **Fallback**: when Android refuses the service or the service's focus request, the Chime plays without lowering anything.
- **Service notification**: Android requires one. It is separate from the Chime's own notification, says "Playing Chime" / "Signal wird abgespielt", has its own silent low-importance channel with the same name, and is removed when the service stops. Its text travels in the notification data, so that all translations stay in the app's catalog.
- **Detecting Other Audio**: a call is the audio mode not being normal, the check that already silences Chimes during calls. Other playback is any active playback configuration reported by `AudioManager.getActivePlaybackConfigurations()` whose usage is media, game, navigation guidance, assistant, voice communication or alarm; notification, touch and other sonification usages are ignored. A Chime Sound SteadyChime itself is playing, such as a preview, does not count; Android's list doesn't say which app a playback belongs to, so the module leaves out its own. Casting plays nothing on the phone and so has no active playback configuration.
- **Rescheduling is unaffected**: expo-notifications schedules a daily Chime's next trigger independently of presentation, so a skipped Chime does not stop later ones, as for the Vibrate Ringer Mode skip.
- **Previews**: unchanged; they play through the `chime-tray` module directly and never pass the presentation delegate. The app is open then, so Android grants the focus without the service.
- **iOS**: unchanged; the switch is not shown, and the field is stored but unused there.
- **Docs**: `GLOSSARY.md` already defines Other Audio, and ADR 0003's consequences already describe the service and the skip. `README.md` stays as it is.
- **Native change**: the delegate, the service and two manifest permissions (`FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK`) touch native code in a local module, so testing needs a regenerated native project and a reinstalled dev build.

## Testing Decisions

- A good test checks behaviour observable from outside (what Settings restores, what Settings shows, whether a Chime is delivered), never internal calls or structure.
- **Settings parsing (Vitest)**: a stored `chimeDuringOtherAudio` is restored; missing or non-boolean values fall back to true with the other fields kept; fresh-install defaults have it on. Prior art: the existing settings parsing tests.
- **Maestro settings flow (Android emulator, ADR 0002)**: asserts that "Chime during other audio" is shown below the Volume slider and above "Vibrate with sound". Prior art: the vibration switch assertions in the settings flow.
- **Maestro Chime flow**: unchanged, as the regression check that a Chime is still delivered with the new default; nothing plays on the emulator.
- **Kotlin (Robolectric, `modules/chime-tray`)**: a Chime plays directly when Android grants the focus, or refuses it without Other Audio; it plays by the service when the focus is refused during Other Audio, and directly when Android refuses the service, with an exception or silently; with the switch off it stays silent during Other Audio and sounds without it.
- **Manual checklist on a real Android phone**, for how a real phone and other apps behave, which Robolectric only simulates:
    - Switch off, Spotify playing: no sound, no vibration, no tray notification.
    - Switch off, Spotify paused: the Chime sounds.
    - Switch off, a video, navigation prompts, and Spotify at media volume 0: skipped each time.
    - Switch off, during a call: skipped, no tray notification.
    - Switch off, Spotify over Bluetooth: skipped.
    - Switch off, Spotify cast to an external speaker: the Chime sounds.
    - Switch off, Spotify playing, app open: skipped.
    - Switch off, a Chime Sound preview still playing when the Chime is due, no Other Audio: the Chime sounds.
    - Switch on, Spotify playing, app in the background, phone unlocked and then locked: the Chime sounds, Spotify gets quieter and comes back, and the service notification is gone afterwards.
    - Switch on, Spotify playing, app open: the same, without a service notification.
    - Switch on, Spotify playing, app in the background, "Alarms & reminders" not allowed: the Chime sounds, possibly late, even if Spotify doesn't get quieter.
    - Switch on, nothing playing: the Chime sounds, without a service notification.
    - Switch on, during a call: no sound, the tray notification appears as before.
    - Vibrate Ringer Mode with Spotify playing: behaviour follows "Vibrate in vibrate mode" as before.
    - Silent Ringer Mode, and Do Not Disturb, with Spotify playing and the switch on and off: no sound, the tray notification behaves as before.
    - A Chime Sound preview while Spotify plays: plays and ducks Spotify.
    - After a skipped Chime, with the Other Audio stopped: the next Chime sounds.
- A Maestro flow with real Other Audio was rejected because Maestro can't start playback in another app.

## Out of Scope

- Any Other Audio setting on iOS, where no app code runs when a Chime is delivered.
- Skipping Chimes in Vibrate or Silent Ringer Mode because of Other Audio.
- Judging whether Other Audio is audible (per-app volume, media volume, output device).
- Hiding or marking the Next Chime on Home while Other Audio plays.
- Delaying a skipped Chime until the Other Audio stops.

## Further Notes

- ADR 0003 stands; its consequence about lowering other audio gained the service and the optional skip. The switch is easy to reverse, so it got no ADR of its own.
- With the switch off, a call also skips the Chime's quiet tray notification; with it on, calls keep silencing the Chime as before.
- **Prototype (2026-12-25)**: a throwaway service was tested on a phone with Android 17 and the app targeting API 36, in the background, locked and unlocked. In three of three Chimes Android refused the focus without the service and granted it at the first attempt with it. The music got quieter and came back, the Chime started within 0.2 s of the grant, and the service notification was not distracting.
- Android 17 tightens the rules for apps that target API 37: a service started in the background then needs while-in-use rights, waived for apps with the exact-alarm permission that play alarm audio. Recheck the workaround when the target is raised.
- Publishing on Google Play requires declaring why the app uses a `mediaPlayback` foreground service.
