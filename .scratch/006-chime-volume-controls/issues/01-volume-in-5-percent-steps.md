# 01 Chime Volume in 5 % steps with step buttons

Status: ready-for-agent
Blocked by: None (can start immediately)

On Android, the volume card in Settings has two rows: "Volume" with the current percentage, and below it a − button, the slider and a + button across the card's inner width. The Chime Volume moves in 5 % steps from 5 % to 100 %. The Chime Sound plays once when the slider is released, or once after the last of several quick − or + taps, and a new preview stops the previous one. iOS is unchanged ([spec](../spec.md), user stories 21-36, and 37-39 for these controls).

## Steps

1. **New preview stops the previous one** 🔧: in `chime-tray`, starting a preview stops the preview still playing and gives its audio focus back. Real Chimes are tracked separately and never stopped by a preview. Robolectric tests first.
2. **Each sound keeps its own audio focus** 🔧: in `chime-tray`, each audio focus request gets its own listener. Without one, Android treats all requests from the same `AudioManager` as one, so a preview that ends or is replaced while a real Chime plays also gives up the Chime's focus. Robolectric test first.
3. **5 % steps and shown percentage**: the Chime Volume becomes a multiple of 5 from 5 to 100, default 70; settings parsing follows, and a pure domain function rounds a slider position to the nearest step. The volume card shows "Volume" and the read-only percentage (such as "70 %") in its first row and the slider across the card's inner width in its second. The percentage follows the slider while dragging; releasing saves and plays once, as before. `README.md` states the range from 5 %. Vitest cases for parsing and rounding, and a Maestro settings flow assertion for the percentage and the slider below it.
4. **− and + buttons**: a − button before and a + button after the slider change the Chime Volume by one step per tap, through a pure domain function that stops at both ends; − is greyed out at 5 % and + at 100 %. Each tap shows and saves the new value immediately. The preview plays 500 ms after the last tap, and rescheduling the Chimes waits for the same 500 ms. A small debounce helper runs only the last of several quick calls and can cancel a waiting call or run it immediately. Releasing the slider, picking a Chime Sound and ▶ play immediately and replace a waiting preview. If the app leaves the foreground during the wait, the waiting preview is cancelled and the Chimes are rescheduled immediately; any other settings change also reschedules immediately. The buttons have the spoken names "Decrease volume" / "Lautstärke verringern" and "Increase volume" / "Lautstärke erhöhen". Vitest cases for the step function and, with fake timers, the debounce helper; Maestro settings flow assertions that − and + change the percentage by 5.

## Notes

- Steps 1 and 2 change native code in `modules/chime-tray`: regenerate the native project and reinstall the dev build before testing.
- The existing parsing test that treats 65 as off-step changes, because 65 becomes valid; use a value such as 67 instead.
- Rescheduling waits because each run replaces up to 60 scheduled Chimes.
- Every installation is removed before this version is installed, so nothing migrates stored values.
- Issue 02 reuses the replaced waiting preview and the stopped previous preview for its radio buttons.

## Acceptance

- [x] Vitest: a Chime Volume such as 65 is restored; missing, off-step (67), out-of-range (0, 105) and non-numeric values fall back to 70 % with the other fields kept; the fresh-install default is 70 %.
- [x] Vitest: one step up and down changes the volume by 5 and stops at 5 % and 100 %; a slider position rounds to the nearest step.
- [x] Vitest: several quick calls of the debounce helper run only the last one, after 500 ms; calls further apart each run; a waiting call can be cancelled or run immediately; running immediately with nothing waiting does nothing.
- [x] Robolectric: a second preview stops the first and gives its focus back; a preview doesn't stop a playing Chime.
- [x] Robolectric: the focus requests of two sounds playing at the same time have different listeners, so giving one back keeps the other.
- [x] The Maestro settings flow shows the percentage beside "Volume" and above the slider, and − and + change it by 5.
- [x] The Maestro Chime flow still passes.
- [x] The spoken names of − and + are translated in every catalog language.
- [x] iOS shows none of the new controls, and its code paths for Chimes and previews are unchanged.
- [x] `README.md` states the range from 5 %.
- [ ] Manual checklist on a real Android phone:
    - [x] The buttons and slider use the card's inner width; − is greyed out at 5 % and + at 100 %.
    - [x] Dragging changes the percentage live and makes no sound; releasing plays the Chime Sound once at the new volume.
    - [x] Quick − or + taps change the percentage at once and lead to one sound after the last tap, at the final volume.
    - [x] Two quick taps on ▶: the second stops the first.
    - [ ] With music playing, a preview started during a real Chime and ending before it: the music stays quieter until the Chime ends.
    - [x] Tapping + and closing the app at once: the value is kept, and the next Chime uses the new volume.
    - [x] Tapping +, leaving the app at once and coming back: no preview plays.
