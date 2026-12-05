# Vibrate Mode Chimes plan

Spec: [spec.md](spec.md). Each checkbox is one commit; "move on with the plan" means: do the next unticked step, tick it, stop; commit only when told.
Before the first step of an issue, read the issue; if it has an "Open decisions" section, ask the user first and record the answers in the issue.
Steps marked 🔧 change native code: regenerate the native project (`expo prebuild --clean`) and reinstall the dev build before testing.
When the last step of an issue is ticked, set the issue's `Status:` to `resolved`.

## [01 Chimes skipped in Vibrate Ringer Mode](issues/01-chimes-skipped-in-vibrate-ringer-mode.md)

- [x] 1.1 Rename Vibrate to "Vibrate with sound"
- [x] 1.2 Keep the test Chime in the tray for the Maestro Chime flow
- [x] 1.3 🔧 "Vibrate in vibrate mode"
