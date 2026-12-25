import { execSync } from 'node:child_process'
import { existsSync } from 'node:fs'

const ANDROID_DIR = 'android'
const GRADLE_WRAPPER = process.platform === 'win32' ? 'gradlew.bat' : './gradlew'

if (existsSync(ANDROID_DIR)) {
  execSync(`${GRADLE_WRAPPER} --stop`, { cwd: ANDROID_DIR, stdio: 'inherit' })
}
