import { mkdirSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const CI_RESULTS_DIR = 'maestro-output/ci'

mkdirSync(CI_RESULTS_DIR, { recursive: true })

for (const name of readdirSync(CI_RESULTS_DIR)) {
  rmSync(join(CI_RESULTS_DIR, name), { recursive: true, force: true })
}
