# Chime During Other Audio plan

Spec: [spec.md](spec.md). Each checkbox is one commit; "move on with the plan" means: do the next unticked step, tick it, stop; commit only when told.
Before the first step of an issue, read the issue; if it has an "Open decisions" section, ask the user first and record the answers in the issue.
Steps marked 🔧 change native code: regenerate the native project (`expo prebuild --clean`) and reinstall the dev build before testing.
When the last step of an issue is ticked, set the issue's `Status:` to `resolved`.

## [01 Chimes during Other Audio](issues/01-chimes-skipped-during-other-audio.md)

- [x] 1.1 "Chime during other audio" switch
- [x] 1.2 🔧 Skip the Chime while Other Audio plays
- [ ] 1.3 🔧 Lower Other Audio from the background
