import { CHIME_VOLUMES } from '@/constants'
import type { ChimeVolume, ChimeVolumeStep } from '@/types'

export function nearestChimeVolume(position: number): ChimeVolume {
  return CHIME_VOLUMES.reduce((nearest, volume) =>
    Math.abs(volume - position) < Math.abs(nearest - position) ? volume : nearest,
  )
}

export function stepChimeVolume(volume: ChimeVolume, step: ChimeVolumeStep): ChimeVolume {
  return CHIME_VOLUMES[CHIME_VOLUMES.indexOf(volume) + step] ?? volume
}
