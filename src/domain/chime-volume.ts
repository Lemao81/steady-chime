import { CHIME_VOLUMES } from '@/constants'
import type { ChimeVolume } from '@/types'

export function nearestChimeVolume(position: number): ChimeVolume {
  return CHIME_VOLUMES.reduce((nearest, volume) =>
    Math.abs(volume - position) < Math.abs(nearest - position) ? volume : nearest,
  )
}
