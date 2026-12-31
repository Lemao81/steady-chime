# GitHub Actions

- Give each kind of check the project has its own job, so the jobs run in parallel and a failed run names the kind that broke (e.g. lint and typecheck, unit tests, E2E tests).
- Let a CI workflow skip pushes that change only Markdown: `paths-ignore: ['**/*.md']` under `push`.
- Put the setup steps every job shares (toolchain, dependency install, code generation) in a composite action at `.github/actions/setup/action.yml`.
- Give every job and every step a `name`, in workflows and composite actions alike, so a run's page reads as a list of what happened. Name a test job by its technology and its type of test (`Vitest Unit Tests`, `Playwright E2E Tests`).
- Separate steps with a blank line, in workflows and composite actions alike.
- In `run` commands, use the short name of every parameter that has one (`curl -fsSL -o <file>`).
- Take each tool version `package.json` pins from there: `pnpm/action-setup` reads `devEngines.packageManager` when given no `version`, and `actions/setup-node` reads `devEngines.runtime` through `node-version-file: package.json`. Write a version into a workflow only for a tool `package.json` leaves unpinned.
- Cache dependencies through the setup actions: `actions/setup-node` with `cache: pnpm`, after `pnpm/action-setup`; `actions/setup-java` with `cache: gradle`, after any step that generates Gradle files.
- When a workflow runs Playwright or Maestro, upload the output on failure with `actions/upload-artifact`, named `test-results`, from `path: test-results/local/`, with `retention-days: 7`. Copy any other log a diagnosis needs (e.g. the dev server's) into that folder in a step right before the upload.
- When a workflow uses `actions/upload-artifact`, leave its `if-no-files-found` unset.
- Pin each action to the full `vX.Y.Z` tag of its newest release (`actions/checkout@v7.0.1`). List the tags with `git ls-remote --tags --refs https://github.com/<owner>/<repo>.git`, which works in a sandbox where `gh` has no login.
- To diagnose a failed run, fetch its log and test results with the project's `gh:ci-results` script.
