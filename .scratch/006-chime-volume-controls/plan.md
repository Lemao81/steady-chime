# Chime Volume controls plan

Spec: [spec.md](spec.md). Each checkbox is one commit; "move on with the plan" means: do the next unticked step, tick it, stop; commit only when told.
Before the first step of an issue, read the issue; if it has an "Open decisions" section, ask the user first and record the answers in the issue.
Steps marked 🔧 change native code: regenerate the native project (`expo prebuild --clean`) and reinstall the dev build before testing.
When the last step of an issue is ticked, set the issue's `Status:` to `resolved`.

## [01 Chime Volume in 5 % steps with step buttons](issues/01-volume-in-5-percent-steps.md)

- [x] 1.1 🔧 New preview stops the previous one
- [x] 1.2 🔧 Each sound keeps its own audio focus
- [x] 1.3 5 % steps and shown percentage
- [x] 1.4 − and + buttons

## [02 Volume Reference: alarm or notification volume](issues/02-volume-reference.md)

- [x] 2.1 "Volume relative to" choice
- [x] 2.2 🔧 Play at the chosen phone volume
- [ ] 2.3 🔧 No sound when Android mutes notification sounds
