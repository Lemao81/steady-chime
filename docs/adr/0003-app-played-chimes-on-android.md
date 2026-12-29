# Android Chimes are played by the app

On Android, a Chime's notification is silent and the app plays the Chime Sound itself from the `chime-tray` notification receiver, which already runs app code at every Chime (added for self-dismissing Chimes). This lets the user set a Chime Volume in the app and choose whether it depends on the phone's alarm or notification volume, which ADR 0001 ruled out. Chimes are still OS-scheduled notifications (ADR 0001 stands); iOS keeps the OS-played notification sound because no app code runs when a local notification is delivered there.

## Consequences

- The Chime Volume is a share of the Volume Reference, the phone's alarm volume by default or its notification volume: an app can scale its sound within a system volume stream but cannot exceed it without changing that stream.
- With the notification volume as the Volume Reference, the Chime Sound plays as a notification sound, so Android's rules for those apply: it is muted in silent mode, vibrate mode and Do Not Disturb, even when the user lets Chimes through Do Not Disturb, and with headphones connected it sounds only there.
- Because the alarm stream ignores silent mode and, by default, Do Not Disturb, the app itself must stay silent while the phone is in silent or vibrate mode or Do Not Disturb, to keep the behaviour Chimes had when the OS played them.
- The app also takes over what Android did for a sounding notification: it vibrates in Vibrate Ringer Mode only when *Vibrate in vibrate mode* is on and otherwise does not show the Chime at all, stays silent during phone calls and whenever Android would not show the Chime's notification, and lowers Other Audio while the Chime plays instead of pausing it.
- Android lets its own notification sounds lower Other Audio, but since Android 15 refuses that to an app in the background. When it refuses while Other Audio plays, a foreground service that lives only as long as the Chime plays it instead, at the price of a second, silent notification for that moment. If the service is refused too, the Chime plays without lowering anything.
- Because the app decides at every Chime, it can also skip one entirely while Other Audio plays, when the user turns *Chime during other audio* off.
- Chime Sound previews in Settings must use the same playback path, so they sound like a real Chime; being user-initiated, they play even in silent mode and Do Not Disturb while the alarm volume is the Volume Reference.
- Android and iOS now differ: Chime Volume is an Android-only setting, like *Vibrate with sound* and *Vibrate in vibrate mode*.

## Considered Options

- **Fixed absolute level** (the app sets the alarm volume for each Chime and restores it): rejected because the app would temporarily change a system setting.
- **Alarm sound scaled to match the notification volume** (to avoid Android's rules for notification sounds): rejected because the Chime could never be louder than the alarm volume, so the notification volume would not be followed when it is the higher one.
- **Media volume as the reference**: rejected because music volume changes would also change Chimes.
