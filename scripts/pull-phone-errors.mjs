import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'

const OUTPUT_DIR = 'phone-output'
const MAX_OUTPUT_BYTES = 100 * 1024 * 1024
const LOG_FILTER = ['ReactNativeJS:V', 'ReactNative:V', 'AndroidRuntime:E', '*:S']

function adb(...args) {
  return execFileSync('adb', args, { maxBuffer: MAX_OUTPUT_BYTES })
}

rmSync(OUTPUT_DIR, { recursive: true, force: true })
mkdirSync(OUTPUT_DIR)
writeFileSync(`${OUTPUT_DIR}/screen.png`, adb('exec-out', 'screencap', '-p'))
writeFileSync(`${OUTPUT_DIR}/errors.log`, adb('logcat', '-d', '-v', 'time', ...LOG_FILTER))
