import { execSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const ANDROID_DIR = 'android'
const IS_WINDOWS = process.platform === 'win32'
const WRAPPER_FILE = IS_WINDOWS ? 'gradlew.bat' : 'gradlew'
const WRAPPER_COMMAND = IS_WINDOWS ? WRAPPER_FILE : `./${WRAPPER_FILE}`

if (existsSync(join(ANDROID_DIR, WRAPPER_FILE))) {
  execSync(`${WRAPPER_COMMAND} --stop`, { cwd: ANDROID_DIR, stdio: 'inherit' })
}
