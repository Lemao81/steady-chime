# Maestro Tests

- Flows live in `.maestro/`: one flow per top-level file, shared steps in `.maestro/subflows/`. The sandbox has no device, so the user runs them on the Windows host.
- Test results live in `test-results/`, one folder per flow: `local/<flow>/` for a local run, `ci/<flow>/` for a downloaded CI run.
