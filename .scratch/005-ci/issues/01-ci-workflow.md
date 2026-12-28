# 01 CI workflow

Status: resolved
Blocked by: None (can start immediately)

One GitHub Actions workflow, `.github/workflows/ci.yml`, runs every check the project has: lint and typecheck, the unit tests, the Kotlin tests of the native modules, and all Maestro flows against the Android dev app on an emulator. Each kind of check is its own job, so a failed run names what broke (`docs/references/github-actions.md`). The checks, the flows and the app stay as they are (ADR 0002).

## Decisions

- One workflow file named `ci.yml` holds everything CI runs, including the lint and type checks, instead of a separate E2E workflow (user, 2026-12-26).
- CI also runs the Robolectric tests of the native modules (user, 2026-12-27). They are a job of their own, because they need Java and the generated `android/` folder, which the Vitest job does without.
- CI runs on pushes to `main` and by hand, and skips pushes that change only Markdown (user, 2026-12-27).
- The Maestro job runs on the same triggers as the other jobs (user, 2026-12-27).
- The two Gradle jobs cache Gradle's downloads, for the same reason the pnpm store is cached; `docs/references/github-actions.md` now covers both (user, 2026-12-27).
- Maestro writes local runs to `test-results/local/`; `pnpm gh:ci-results` downloads the last failed CI run to `test-results/ci/`, so an agent can examine it (user, 2026-12-28). The Metro log is copied into `test-results/local/` before the upload, so one artifact holds both and the download has the same layout as a local run. It is copied only then because `pnpm test:e2e` clears that folder first.

## Steps

Recheck the versions of the actions and of Maestro before each step.

1. **Lint, type and unit test jobs**: create the setup action `.github/actions/setup/action.yml` and `.github/workflows/ci.yml` with the jobs "Lint and typecheck" and "Vitest Unit Tests" from the drafts below.
2. **Kotlin test job**: add the job "Robolectric Unit Tests" from the draft. Its Gradle command names each module that has tests (`chime-tray` as of 2026-12-27); add any that gained some since.
3. **Maestro job**: add the job "Maestro E2E Tests" from the draft.

## Findings (2026-12-26)

Why the Maestro job is built this way:

- The flows need the dev build with Metro running, not a release APK: `.maestro/subflows/launch.yaml` opens the app through `steadychime-dev://expo-development-client`, and the flows use the "Scheduled Chimes" count and the "Chime in 10 s" button, which exist only under `__DEV__` (`src/app/(home)/index.tsx`).
- `launch.yaml` opens Metro at `localhost:8081` unless `METRO_URL` is set, so the emulator needs `adb reverse tcp:8081 tcp:8081`, which `android:adb:reverse` does.
- Without `APP_VARIANT`, `app.config.ts` gives the app the id `com.lemao81.steadychime.dev`, which the flows expect.
- No step needs a secret.
- The emulator needs KVM. The emulator action's README recommends `ubuntu-latest` with the udev rule used in the draft.
- The emulator action runs each line of `script` in its own `sh -c`, so Metro starts in a step of its own before it.
- `emulator-options` repeats the emulator action's defaults except for `-gpu`: the action's own `swiftshader_indirect` loads the emulator's old SwiftShader renderer, which several projects report crashing with `device offline`; `software` loads ANGLE (both seen in the logs of emulator 37.3.10, 2026-12-28).
- The generated `android/gradle.properties` builds four architectures; the emulator needs only `x86_64`.
- Maestro's release files sit under the tag `cli-<version>`; the same URL with `v<version>` returns 404.

Why the Kotlin test job is built this way (2026-12-27):

- Robolectric simulates Android on the JVM, so the job needs no emulator and no Metro.
- `android/` is git-ignored, so the job generates it before it can call Gradle.
- `testDebugUnitTest` without a module name would also run the tests of every linked package, so the command names the module.
- Java stays at 17, as for the build. The tests simulate API 35, the newest Robolectric supports on it; API 36 needs Java 21.

How the Gradle cache works (2026-12-27, `src/cache.ts` of `actions/setup-java` at v6.3.0):

- `cache: gradle` saves `~/.gradle/caches` under a key hashed from the Gradle files present when the action runs, so the drafts set up Java after generating `android/`.
- A restored key is not saved again. With equal keys the Kotlin job, probably the faster one, would save its small cache first and the Maestro job's downloads would never be cached, so the Kotlin job hashes other files (`cache-dependency-path`).
- Robolectric downloads its Android image to `~/.m2/repository` (198 MB, seen in the sandbox), outside Gradle's own cache, so the Kotlin job adds that folder through `cache-path`. The input replaces the default path, so `~/.gradle/caches` is listed too.
- The Kotlin job fills `~/.gradle/caches` with 3.5 GB before compression; its cache on GitHub is 1.8 GB (2026-12-27). GitHub's limit for all caches of a repository is 10 GB (from memory), so check the sizes once the Maestro job has run too.

Checked in the sandbox:

- `biome ci`, `eslint .`, `tsc --noEmit` and `vitest run` pass in a fresh clone without the git-ignored `expo-env.d.ts` and `.expo/`, so the quick jobs need no code generation. The clone used the existing `node_modules`.
- `CI=1 expo start` runs without a terminal, answers on `/status`, and built the Android bundle in 4 s (Metro's cache may have been warm).
- The job's Metro step returns after 3 s with Metro running, and Metro gives the app URLs on `localhost:8081` (2026-12-27).
- `system-images;android-36;google_apis;x86_64` exists; 36 is the app's target SDK.
- The Maestro 2.14.0 download exists, and the job's install commands give a working `maestro` on Java 17.
- `:chime-tray:testDebugUnitTest` passes with 7 tests on Java 17. Its task list holds no CMake task and covers four projects: `chime-tray`, `expo-modules-core`, `expo-notifications` and `react-native-worklets`.
- The Kotlin job's prebuild and Gradle command pass in a fresh clone with an empty Gradle home on Java 17: 7 tests, 6 min 30 s on 20 cores (2026-12-27). The clone used a copy of the existing `node_modules`, and Robolectric's Android image was already downloaded.
- The Maestro job's prebuild and Gradle command pass in a fresh clone on Java 17: 9 min 28 s on 20 cores, with most of Gradle's downloads already cached. The APK is 100 MB, holds only `x86_64` libraries and has the app id the flows expect (2026-12-27).
- The repository is public. Standard runners being free for public repositories is from memory, not looked up.

Seen on GitHub:

- Pushes to `main` and a start by hand each started the workflow (2026-12-27).
- The push of step 1 (`bc41fea`) started the workflow; "Lint and typecheck" (29 s) and "Vitest Unit Tests" (21 s) passed (2026-12-27).
- The Kotlin job of step 2 (`e8dc524`) passed in both of its runs. The second one restored the Gradle cache in 22 s and took 2 min 42 s in total (2026-12-27).
- The Maestro job's first run (`486ae33`) built and installed the app and passed `activate` and `chime`. In `settings` the emulator went offline within 1.5 s of the tap on `30 min`, so `pause` failed too (2026-12-28).
- The second run (`555ece0`), with the new renderer, kept its emulator to the end and passed `activate`, `settings` and `pause`. `chime` failed: the app posted its notification on time, but the notification shade had closed again within a second of the swipe, while one frame of the system UI took 710 ms. The flow's swipe is now slower and repeated until the app is covered (2026-12-28).

Not proven:

- That the old renderer took the emulator offline. The emulator process still answered afterwards, whereas in the reported crashes it died, and one run without the problem can be luck.
- That the changed swipe opens the shade reliably.

Limits:

- The manual checklists stay manual: a CI emulator has no calls, Spotify or Bluetooth.
- Emulator runs can be flaky, so the workflow should not become a required check before it has proved stable.

Sources:

- Emulator action: https://github.com/ReactiveCircus/android-emulator-runner (README; `src/main.ts` and `src/script-parser.ts` at v2.38.0)
- Emulator going offline with the old renderer: https://github.com/expo/eas-cli/issues/4928, https://github.com/bdero/flutter_scene/issues/314
- Maestro installer: https://github.com/mobile-dev-inc/maestro/blob/main/scripts/install.sh. The sandbox firewall blocks `get.maestro.mobile.dev`.
- System images: https://dl.google.com/android/repository/sys-img/google_apis/sys-img2-3.xml

## Drafts

`.github/actions/setup/action.yml`:

```yaml
name: Set up the project
description: Installs pnpm, Node and the dependencies

runs:
  using: composite
  steps:
    - name: Set up pnpm
      uses: pnpm/action-setup@v6.1.1

    - name: Set up Node
      uses: actions/setup-node@v7.2.0
      with:
        node-version-file: package.json
        cache: pnpm

    - name: Install dependencies
      shell: bash
      run: pnpm install --frozen-lockfile
```

`.github/workflows/ci.yml`:

```yaml
name: CI

on:
  push:
    branches: [main]
    paths-ignore: ['**/*.md']
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true

jobs:
  lint-typecheck:
    name: Lint and typecheck
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - name: Check out the repository
        uses: actions/checkout@v7.0.1

      - name: Set up the project
        uses: ./.github/actions/setup

      - name: Lint with ESLint
        run: pnpm es:lint

      - name: Check with Biome
        run: pnpm bm:check:ci

      - name: Check types
        run: pnpm typecheck

  unit-tests:
    name: Vitest Unit Tests
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - name: Check out the repository
        uses: actions/checkout@v7.0.1

      - name: Set up the project
        uses: ./.github/actions/setup

      - name: Run the unit tests
        run: pnpm test

  kotlin-tests:
    name: Robolectric Unit Tests
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - name: Check out the repository
        uses: actions/checkout@v7.0.1

      - name: Set up the project
        uses: ./.github/actions/setup

      - name: Generate the native project
        run: pnpm android:prebuild

      - name: Set up Java
        uses: actions/setup-java@v6.3.0
        with:
          distribution: temurin
          java-version: 17
          cache: gradle
          cache-dependency-path: |
            pnpm-lock.yaml
            modules/*/android/build.gradle
          cache-path: |
            ~/.gradle/caches
            ~/.m2/repository

      - name: Run the Kotlin tests
        working-directory: android
        run: ./gradlew :chime-tray:testDebugUnitTest --no-daemon

      - name: Upload the test report
        if: failure()
        uses: actions/upload-artifact@v7.0.2
        with:
          name: kotlin-test-report
          path: modules/*/android/build/reports/tests/
          retention-days: 7

  maestro-android:
    name: Maestro E2E Tests
    runs-on: ubuntu-latest
    timeout-minutes: 60
    env:
      MAESTRO_VERSION: 2.14.0
    steps:
      - name: Check out the repository
        uses: actions/checkout@v7.0.1

      - name: Set up the project
        uses: ./.github/actions/setup

      - name: Install Maestro
        run: |
          curl -fsSL -o "$RUNNER_TEMP/maestro.zip" "https://github.com/mobile-dev-inc/maestro/releases/download/cli-$MAESTRO_VERSION/maestro.zip"
          unzip -q "$RUNNER_TEMP/maestro.zip" -d "$RUNNER_TEMP"
          echo "$RUNNER_TEMP/maestro/bin" >> "$GITHUB_PATH"

      - name: Generate the native project
        run: pnpm android:prebuild

      - name: Set up Java
        uses: actions/setup-java@v6.3.0
        with:
          distribution: temurin
          java-version: 17
          cache: gradle

      - name: Build the dev app
        working-directory: android
        run: ./gradlew assembleDebug --no-daemon -PreactNativeArchitectures=x86_64

      - name: Start Metro
        id: metro
        env:
          EXPO_PACKAGER_PROXY_URL: http://localhost:8081
        run: |
          nohup pnpm start > "$RUNNER_TEMP/metro.log" 2>&1 &
          curl -fs --retry 60 --retry-connrefused --retry-delay 1 http://localhost:8081/status

      - name: Enable hardware acceleration
        run: |
          echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules
          sudo udevadm control -R
          sudo udevadm trigger --name-match=kvm

      - name: Run the Maestro flows
        uses: ReactiveCircus/android-emulator-runner@v2.38.0
        with:
          api-level: 36
          target: google_apis
          arch: x86_64
          profile: pixel_7
          emulator-options: -no-window -gpu software -no-snapshot -noaudio -no-boot-anim
          script: |
            adb install -r android/app/build/outputs/apk/debug/app-debug.apk
            pnpm android:adb:reverse
            pnpm test:e2e

      - name: Add the Metro log to the test results
        if: failure() && steps.metro.outcome != 'skipped'
        run: |
          mkdir -p test-results/local
          cp "$RUNNER_TEMP/metro.log" test-results/local/

      - name: Upload the test results
        if: failure()
        uses: actions/upload-artifact@v7.0.2
        with:
          name: test-results
          path: test-results/local/
          retention-days: 7
```

## Acceptance

- [x] A run on GitHub shows "Lint and typecheck", "Vitest Unit Tests", "Robolectric Unit Tests" and "Maestro E2E Tests" as separate jobs, and the first three pass. (Seen in the run of `ea0babe`, 2026-12-28.)
- [ ] A failed Kotlin test job offers the test report for download. (Built in step 2; open until a failed run on GitHub shows it.)
- [x] The Maestro job passes with all four flows (`activate`, `chime`, `pause`, `settings`). (The run of `ea0babe` passed; the job took 16 min, 2026-12-28.)
- [ ] A failed Maestro job offers the Maestro output and the Metro log for download, in one artifact. (Worked as two artifacts after the run of `486ae33`, 2026-12-28; open until a failed run shows the single one.)
- [ ] The workflow starts on the agreed triggers and on nothing else. (A push to `main` and a start by hand both started it; open until a push that changes only Markdown shows no run.)
