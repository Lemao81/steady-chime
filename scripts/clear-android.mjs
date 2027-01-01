import { rm } from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'

const ANDROID_DIR = 'android'
const MAX_ATTEMPTS = 30
const RETRY_DELAY_MS = 1000

console.log(`Removing the ${ANDROID_DIR} folder`)

for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
  try {
    await rm(ANDROID_DIR, { recursive: true, force: true })
    break
  } catch (error) {
    if (attempt === MAX_ATTEMPTS) {
      throw error
    }

    console.log(`Attempt ${attempt} of ${MAX_ATTEMPTS}: ${error.message}`)
    await wait(RETRY_DELAY_MS)
  }
}
