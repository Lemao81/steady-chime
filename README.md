<img src="assets/android-icon-foreground.png" alt="SteadyChime app icon" width="192">

# SteadyChime

A phone app that sounds a Chime at a fixed Interval, so people at home are reminded to repeat an action regularly. Built with Expo (SDK 57) for Android and iOS, in English and German.

## Features

- **Interval**: a Chime every 15, 20 or 30 minutes, or every 1, 2, 3 or 4 hours.
- **Active Window**: Chimes sound only between a daily start and end time, which may cross midnight.
- **Chime Sound**: six short sounds to choose from, with a preview in Settings.
- **Chime Volume** (Android): 5 % to 100 % of the phone's alarm or notification volume.
- **Vibrate with sound** (Android): adds vibration to the Chime Sound.
- **Active / Paused**: Home starts or stops all Chimes at once and shows the Next Chime.

Chimes are scheduled with the operating system, so they keep coming while the app is closed and after a phone restart. They need notification permission; without it the app switches to Paused. The phone's Ringer Mode and Do Not Disturb still apply. The terms used here are defined in [GLOSSARY.md](GLOSSARY.md).

## Development

Requires Node.js and pnpm in the versions given by `devEngines` in `package.json`, and the Android SDK for Android builds.

```sh
pnpm install
pnpm android:run:dev    # build and install the dev build, then start Metro
pnpm android:start:dev  # start Metro for an installed dev build
pnpm test               # unit tests (Vitest)
pnpm test:e2e           # end-to-end flows (Maestro) on a connected phone
```

The Android scripts above are for a phone connected over USB. An Android emulator has scripts of its own:

| Task | Phone | Emulator |
| --- | --- | --- |
| Build and install the dev build, then start Metro: the first time and after native changes | `pnpm android:run:dev` | `pnpm android:run:dev:emulator` |
| Start Metro for an installed dev build | `pnpm android:start:dev` | `pnpm android:start:dev:emulator` |
| Run the end-to-end flows while Metro is running | `pnpm test:e2e` | `pnpm test:e2e:emulator` |

The phone reaches Metro through `adb reverse`, the emulator through `10.0.2.2`, its built-in address for the computer it runs on. Start the emulator yourself, and connect only one device at a time.

Decisions are recorded in [docs/adr](docs/adr).

### Android tools

The Android scripts in `package.json` call `adb` directly, so the Android SDK's `platform-tools` folder must be on the `PATH`. With the Android Studio default SDK location, that folder is:

- Windows: `%LOCALAPPDATA%\Android\Sdk\platform-tools`
- macOS: `~/Library/Android/sdk/platform-tools`
- Linux: `~/Android/Sdk/platform-tools`

If the SDK lives elsewhere, add `platform-tools` inside `ANDROID_HOME`. Check it with `adb version` in a new terminal.

### Android Studio

Open the `android` folder in the repo root; the native modules from `modules/` appear there after the Gradle sync. When the sync fails with `A restricted method in java.lang.System has been called`, Android Studio has set Gradle to a Java version that is too new: replace the content of `android/gradle/gradle-daemon-jvm.properties` with `toolchainVersion=17` and sync again. This can recur after `pnpm android:prebuild`.

### E2E tests

`pnpm test:e2e` needs Metro running (`pnpm android:start:dev`) and the phone connected over USB; for the emulator, use the scripts from the table under [Development](#development). When every flow fails at once with `DeviceServerDiedException`, Maestro's driver on the phone is stuck, usually after an interrupted run. Stop Metro with Ctrl+C in its terminal, run `pnpm test:e2e:reset` (uninstalls the driver and restarts adb), then start Metro again with `pnpm android:start:dev`, which also restores the `adb reverse` mapping.
