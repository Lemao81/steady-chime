# Chime Volume controls spec

Status: ready-for-agent

Vocabulary: see `GLOSSARY.md`, especially Chime Volume and Volume Reference. Decisions: see `docs/adr/`, especially ADR 0003 (Android Chimes are played by the app).

## Problem Statement

On Android, the Chime Volume is always a share of the phone's alarm volume. A user who thinks of Chimes as notifications can't tie them to the notification volume, so turning notifications up or down leaves Chimes unchanged.

The Volume slider is also hard to set precisely. It moves in coarse 10 % steps, shares its row with the label, shows no number, and can only be dragged.

## Solution

On Android, Settings gets a "Volume relative to" choice with two radio buttons, "Alarm volume" (default) and "Notification volume". It sets the Volume Reference: the Chime Volume is that percentage of the chosen phone volume. With "Notification volume", the Chime plays as a notification sound and follows Android's rules for those.

The volume setting becomes two rows in one card. The first shows "Volume" and the current percentage. The second holds a − button, the slider and a + button across the card's full inner width. The Chime Volume moves in 5 % steps from 5 % to 100 %. The Chime Sound plays once when the slider is released, or once after the last of several quick − or + taps.

iOS is unchanged.

## User Stories

### Volume Reference

1. As an Android user, I want to choose whether the Chime Volume is relative to the alarm or the notification volume, so that Chimes follow the phone volume I think of them with.
2. As an Android user, I want "Alarm volume" selected by default, so that Chimes behave as they did until I choose otherwise.
3. As an Android user, I want the choice shown as two radio buttons, so that I see both options and the selected one at a glance.
4. As an Android user, I want to select an option by tapping its label as well as its radio button, so that it is easy to hit.
5. As an Android user, I want the choice directly below the volume card, so that everything about loudness is in one place.
6. As an Android user, I want my percentage kept when I switch the Volume Reference, so that I don't have to set it again.
7. As an Android user, I want to hear the Chime Sound once when I switch, so that I know how loud Chimes will be now.
8. As an Android user, I want 100 % with "Notification volume" to mean the full notification volume, even when the alarm volume is lower, so that the setting does what it says.
9. As an Android user, I want a change of the phone's alarm or notification volume to apply to the next Chime without opening the app, so that the phone's sliders just work.
10. As an Android user, I want a new Volume Reference to apply from the next Chime on, so that I don't have to pause and reactivate anything.
11. As an Android user with "Notification volume" selected and that volume at 0, I want Chimes and previews to make no sound, so that turning notifications down silences Chimes too.
12. As an Android user, I want Other Audio to keep its volume when a Chime or preview makes no sound, so that my music isn't lowered for nothing.
13. As an Android user with "Notification volume" selected, I want Chimes and previews to make no sound in Do Not Disturb, so that they behave like other notification sounds.
14. As an Android user who lets SteadyChime through Do Not Disturb, I want Chimes with "Alarm volume" selected to still sound then, so that I have an option that reaches me.
15. As an Android user with "Alarm volume" selected, I want previews to play even in silent mode and Do Not Disturb, so that they work as before.
16. As an Android user, I want Chimes to stay silent in silent mode, in vibrate mode and during calls with either Volume Reference, so that the choice only affects loudness in the situations where a Chime sounds.
17. As an Android user, I want both vibration settings to work the same with either Volume Reference, so that the choice doesn't change how Chimes vibrate.
18. As an Android user, I want a sounding Chime to lower Other Audio with either Volume Reference, so that I hear it over my music.
19. As an Android user with "Chime during other audio" off, I want Chimes skipped during Other Audio with either Volume Reference, so that both settings work together.
20. As an Android user, I want another app's alarm to still count as Other Audio while a Chime Sound plays at the notification volume, so that Chimes are skipped as reliably as before.

### Volume slider

21. As an Android user, I want to set the Chime Volume in 5 % steps, so that I can set it more precisely.
22. As an Android user, I want 5 % as the lowest value, so that Chimes can be very quiet but never silenced by accident.
23. As an Android user, I want the Chime Volume to start at 70 % on a fresh install, so that Chimes are clearly audible without being jarring.
24. As an Android user, I want a − and a + button at the ends of the slider, so that I can change the volume by exactly one step.
25. As an Android user, I want − greyed out at 5 % and + greyed out at 100 %, so that I see when I've reached the end.
26. As an Android user, I want the buttons and slider to use the card's full inner width, so that single steps are easy to hit.
27. As an Android user, I want to see the current percentage next to the "Volume" label, so that I know the exact value.
28. As an Android user, I want the percentage to change live while I drag, so that I can release at the value I want.
29. As an Android user, I want no sound while I'm still dragging, so that adjusting isn't noisy.
30. As an Android user, I want the Chime Sound to play once when I release the slider, so that I hear the new volume.
31. As an Android user, I want quick − or + taps to lead to a single Chime Sound after the last one, so that I hear the final volume and not one sound per tap.
32. As an Android user, I want every tap to change the shown percentage at once, so that the buttons feel immediate.
33. As an Android user, I want every tap saved at once, so that nothing is lost when I leave the screen quickly.
34. As an Android user, I want the next Chime to use my new volume even if I leave the app right after the last tap, so that the setting is reliable.
35. As an Android user, I want a new preview to stop the one still playing, so that previews never overlap.
36. As an Android user, I want a real Chime never cut off by a preview, so that I don't miss a reminder.

### General

37. As a user of any supported language, I want the new texts translated, so that Settings reads naturally in my language.
38. As an Android user of a screen reader, I want the − and + buttons and the radio buttons to have spoken names, so that I can use them.
39. As an iOS user, I want no Volume controls and unchanged Chimes and previews, so that I'm not offered controls that can't work on my phone.

## Implementation Decisions

- **Settings**: a new `volumeReference` field, `alarm` or `notification`, default `alarm`. Parsing restores a valid stored value and falls back to `alarm` for a missing or invalid one, keeping the other fields. `chimeVolume` becomes a multiple of 5 from 5 to 100, default 70; missing, off-step, out-of-range and non-numeric values still fall back to 70. Both are stored on both platforms but only used and shown on Android.
- **Fresh installation**: every installation is removed before this version is installed, so there is no migration.
- **Volume steps**: pure domain functions give the Chime Volume one step up or down, stopping at 5 % and 100 %, and round a slider position to the nearest step. The component only calls them.
- **Settings screen (Android only)**: in the Chime Sound section, in this order: the Chime Sound picker, the volume card, the Volume Reference card, the "Chime during other audio" switch.
    - The volume card has two rows: "Volume" with the read-only percentage (such as "70 %") where the slider was, and below it −, slider and +.
    - "Full width" is the card's inner width; the card margins stay.
    - One tap on − or + is one step. Holding a button does not repeat.
    - The Volume Reference card has the heading "Volume relative to" above two radio rows.
- **When a preview plays**:
    - − and +: 500 ms after the last tap; not at all if the app leaves the foreground before that.
    - Releasing the slider, choosing a Volume Reference, picking a Chime Sound and ▶: immediately. They replace a preview that is still waiting.
    - Dragging: never.
- **Saving and rescheduling**: every tap and every slider release saves the Chime Volume immediately. Rescheduling the Chimes after − or + taps waits for the same 500 ms, because each reschedule replaces up to 60 Chimes. If the app leaves the foreground during the wait, the Chimes are rescheduled immediately. Any other settings change reschedules immediately, as before, and includes the latest Chime Volume.
- **Debounce helper**: one small reusable helper runs only the last of several quick calls, and can cancel a waiting call or run it immediately.
- **Carrying the setting to delivery time**: each scheduled Chime carries its Volume Reference in its notification data, next to the Chime Volume. A Chime without it is treated as `alarm`. The phone's own volume is never stored; Android applies it when the Chime plays.
- **Native Chime playback (Android, `chime-tray` module)**: the Volume Reference decides the audio usage of both the playback and its audio focus request: alarm or notification. The Chime Volume is the player's volume within it. The app doesn't compare the two phone volumes or limit one by the other. The Volume Reference also travels to the short-lived playback service and through the module's preview operation.
- **No sound with "Notification volume"**: when the phone's notification volume is 0 (Android also reports 0 in silent and vibrate mode) or Do Not Disturb is on, neither a Chime nor a preview is played, no audio focus is requested and the playback service isn't started. This includes Chimes the user lets through Do Not Disturb. The Chime's notification and vibration behave as before. No hint is shown.
- **Skipping during Other Audio in Do Not Disturb**: a Chime that Do Not Disturb silences because of its Volume Reference counts as silenced by Do Not Disturb, so it isn't skipped.
- **Detecting Other Audio**: the module leaves its own alarm sounds out of the count of playing alarms. It must subtract only Chime Sounds it plays as alarm sounds, not those played as notification sounds, or another app's alarm would go unnoticed.
- **Overlapping previews (Android)**: starting a preview stops the previous one and gives its audio focus back. Real Chimes are tracked separately and never stopped by a preview.
- **Strings**, in every catalog language:

    | English | German |
    |---|---|
    | Volume relative to | Lautstärke relativ zu |
    | Alarm volume | Weckerlautstärke |
    | Notification volume | Benachrichtigungslautstärke |
    | Decrease volume (spoken name of −) | Lautstärke verringern |
    | Increase volume (spoken name of +) | Lautstärke erhöhen |

- **iOS**: scheduling, playback and previews are unchanged, and none of the new controls are shown.
- **Docs**: `GLOSSARY.md` and ADR 0003 are already updated. `README.md` states "10 % to 100 % of the phone's alarm volume", which this feature makes wrong; correct that line only.
- **Native change**: the work in `chime-tray` needs a regenerated native project and a reinstalled dev build before testing.

## Testing Decisions

- A good test checks behaviour observable from outside (what Settings restores and shows, what sound the phone is asked to play), never internal calls or structure.
- **Domain functions (Vitest)**:
    - Settings parsing: a stored Volume Reference is restored; a missing or invalid one falls back to `alarm` with the other fields kept; fresh-install defaults have `alarm` and 70 %; a Chime Volume such as 65 is restored, while an off-step one such as 67, 0, 105 and a non-number fall back to 70 %. The current test that treats 65 as off-step changes.
    - Volume steps: one step up and down, stopping at both ends, rounding a slider position to the nearest step.
    - Prior art: the existing settings parsing tests.
- **Debounce helper (Vitest, fake timers)**: several quick calls run only the last one, after 500 ms; calls further apart each run; a waiting call can be cancelled or run immediately; running immediately with nothing waiting does nothing. Prior art: the utility tests, though none use fake timers yet.
- **Native Chime playback (Robolectric, `modules/chime-tray`)**:
    - A Chime plays with alarm or notification usage as its data says, at its Chime Volume, with a focus request of the same usage; without a Volume Reference in its data it plays as an alarm sound.
    - The playback service plays with the given Volume Reference.
    - With `notification`, notification volume 0 and Do Not Disturb each lead to no playback, no focus request and no service, for Chimes and previews.
    - With `alarm`, a Chime allowed through Do Not Disturb and a preview in silent mode still play.
    - A second preview stops the first; a preview doesn't stop a playing Chime.
    - With "Chime during other audio" off, another app's alarm leads to a skip while a Chime Sound plays as a notification sound.
    - Prior art: the presentation delegate and playback service tests.
- **Maestro settings flow (Android emulator, ADR 0002)**: the percentage is shown beside "Volume" and above the slider row; − and + change it by 5; the Volume Reference options are shown between the slider and "Chime during other audio"; the other option can be selected. The flow restores what it changes. Prior art: the slider and switch assertions in the settings flow.
- **Maestro Chime flow**: unchanged, as the regression check that a Chime is still delivered.
- **Manual checklist on a real Android phone**, because the behaviour with "Notification volume" was read from Android's source and not tried on a phone:
    - "Alarm volume": loudness follows the alarm slider and not the notification slider.
    - "Notification volume": loudness follows the notification slider and not the alarm slider, also when the alarm volume is lower.
    - Changing the phone's slider while the app is closed applies to the next Chime.
    - "Notification volume" at 0 in Ring mode, in silent mode and in vibrate mode: no sound from Chimes or previews, and playing music isn't lowered.
    - Do Not Disturb with Chimes let through: silent with "Notification volume", sounds with "Alarm volume".
    - "Alarm volume": previews play in silent mode and Do Not Disturb.
    - Headphones connected, "Notification volume": the Chime sounds only there; with music playing, it is no louder than the music.
    - "Notification volume", music playing, app in the background: the Chime sounds, the music gets quieter and comes back, and the service notification is gone afterwards.
    - "Notification volume", "Chime during other audio" off, music playing: the Chime is skipped.
    - Quick − or + taps: one sound after the last tap, at the final volume.
    - Dragging: no sound until release.
    - Two quick taps on ▶: the second stops the first.
    - Tapping + and closing the app at once: the next Chime uses the new volume.

## Out of Scope

- Any change on iOS.
- A hint when Chimes are inaudible because the chosen phone volume is 0 or Do Not Disturb is on.
- Limiting the notification volume by the alarm volume, or the other way round.
- Playing a Chime at the alarm volume when Android mutes notification sounds.
- Other Volume References, such as the media or ring volume.
- A separate percentage per Volume Reference or per Chime Sound.
- A 0 % step or mute option; Pause covers silencing.
- Repeating steps while − or + is held, and entering the percentage as a number.
- Changing any phone volume from the app.

## Further Notes

- On phones where ring and notification volume share one slider, "Notification volume" follows that shared slider.
- With headphones connected, an alarm sound also uses the phone's speaker, while a notification sound plays only on the headphones. This comes from Android and is accepted.
- This spec replaces two decisions of the Chime Volume spec (002): 10 % steps, and no percentage next to the slider. Its rule of no sound while dragging stays.
- The Other Audio spec (004) notes that Android 17 tightens background playback for apps targeting API 37 and exempts alarm audio of apps with the exact-alarm permission. Notification sounds may not be covered by that exemption. Recheck the playback service with "Notification volume" when the target is raised.
- This spec covers the `TRIAGE.md` entries of 2026-12-06 (volume relative to the notification volume) and 2026-12-29 (volume slider overhaul). The intended split is one issue per entry.
