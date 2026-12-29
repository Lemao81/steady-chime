# SteadyChime

A phone app that sounds a Chime at a fixed Interval, so people at home are reminded to repeat an action regularly.

## Language

**Chime**:
The reminder the phone gives at a Chime Slot: the Chime Sound, a vibration, or both, as the Ringer Mode and settings allow.
_Avoid_: Alarm, beep, notification, tick

**Interval**:
The fixed duration between two consecutive Chimes, chosen from a preset list (15, 20, 30 minutes or 1, 2, 3, 4 hours).
_Avoid_: Period, frequency, timer

**Active Window**:
The daily span of clock time (e.g. 08:00-22:00), edges included and possibly crossing midnight, within which Chimes sound.
_Avoid_: Quiet hours, schedule, time range

**Chime Slot**:
A clock time at which a Chime sounds every day: the Active Window start plus every whole multiple of the Interval that still falls within the window.
_Avoid_: Tick, occurrence, trigger

**Chime Sound**:
The audio a Chime plays, picked from a small fixed list of short sounds shipped with the app.
_Avoid_: Ringtone, tone

**Chime Volume**:
How loud a Chime sounds on Android, set in the app in 5 % steps from 5 % to 100 % of the Volume Reference; on iOS a Chime always sounds at the phone's notification volume.
_Avoid_: Loudness, sound level, notification volume

**Volume Reference**:
The phone volume that the Chime Volume is a share of on Android: the alarm volume or the notification volume.
_Avoid_: Volume source, base volume, volume stream

**Ringer Mode**:
The phone's own setting of Ring, Vibrate or Silent, which decides on Android whether a Chime sounds, only vibrates, or stays quiet.
_Avoid_: Vibration mode, sound mode, phone mode, profile

**Other Audio**:
Sound another app is playing through the phone when a Chime is due, such as music, a video, a game, navigation prompts or a call; short notification and touch sounds, and audio cast to an external speaker, are not Other Audio.
_Avoid_: Media playing, background audio, other playback

**Active** / **Paused**:
The single global state of the app: while Active, a Chime is due at every Chime Slot, including after a phone restart; while Paused, none are. Losing notification permission forces the app to Paused.
_Avoid_: Enabled, running, on/off, activated

**Next Chime**:
The upcoming Chime Slot at which a Chime is due, or none while Paused.
_Avoid_: Next alarm, upcoming notification
