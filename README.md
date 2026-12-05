# SteadyChime

A phone app that sounds a Chime at a fixed Interval, so people at home are reminded to repeat an action regularly. Built with Expo (SDK 57) for Android and iOS, in English and German.

## Features

- **Interval**: a Chime every 15, 20 or 30 minutes, or every 1, 2, 3 or 4 hours.
- **Active Window**: Chimes sound only between a daily start and end time, which may cross midnight.
- **Chime Sound**: six short sounds to choose from, with a preview in Settings.
- **Chime Volume** (Android): 10 % to 100 % of the phone's alarm volume.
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

Decisions are recorded in [docs/adr](docs/adr).

### Android tools

The Android scripts in `package.json` call `adb` directly, so the Android SDK's `platform-tools` folder must be on the `PATH`. With the Android Studio default SDK location, that folder is:

- Windows: `%LOCALAPPDATA%\Android\Sdk\platform-tools`
- macOS: `~/Library/Android/sdk/platform-tools`
- Linux: `~/Android/Sdk/platform-tools`

If the SDK lives elsewhere, add `platform-tools` inside `ANDROID_HOME`. Check it with `adb version` in a new terminal.

### E2E tests

`pnpm test:e2e` needs Metro running (`pnpm android:start:dev`) and the phone connected over USB. When every flow fails at once with `DeviceServerDiedException`, Maestro's driver on the phone is stuck, usually after an interrupted run. Stop Metro with Ctrl+C in its terminal, run `pnpm test:e2e:reset` (uninstalls the driver and restarts adb), then start Metro again with `pnpm android:start:dev`, which also restores the `adb reverse` mapping.

## License

[MIT](LICENSE)
