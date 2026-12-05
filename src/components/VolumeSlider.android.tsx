import { Slider } from '@expo/ui/jetpack-compose'
import { testID, weight } from '@expo/ui/jetpack-compose/modifiers'
import { type JSX, useRef, useState } from 'react'
import { SettingRow } from '@/components/SettingRow'
import { CHIME_VOLUMES } from '@/constants'
import type { ChimeVolume, VolumeSliderProps } from '@/types'
import { isOneOf } from '@/utils/type-guards'

const MIN_VOLUME = CHIME_VOLUMES[0]
const MAX_VOLUME = CHIME_VOLUMES[CHIME_VOLUMES.length - 1]
const VOLUME_STEP = CHIME_VOLUMES[1] - CHIME_VOLUMES[0]

function nearestChimeVolume(value: number): ChimeVolume | null {
  const rounded = Math.round(value / VOLUME_STEP) * VOLUME_STEP

  return isOneOf(CHIME_VOLUMES, rounded) ? rounded : null
}

export function VolumeSlider({ label, value, onRelease }: VolumeSliderProps): JSX.Element {
  const [dragged, setDragged] = useState<ChimeVolume | null>(null)
  const draggedRef = useRef<ChimeVolume | null>(null)

  function drag(next: number): void {
    const volume = nearestChimeVolume(next)

    draggedRef.current = volume
    setDragged(volume)
  }

  function release(): void {
    const volume = draggedRef.current

    draggedRef.current = null
    setDragged(null)

    if (volume !== null) {
      onRelease(volume)
    }
  }

  return (
    <SettingRow label={label}>
      <Slider
        value={dragged ?? value}
        min={MIN_VOLUME}
        max={MAX_VOLUME}
        steps={CHIME_VOLUMES.length - 2}
        onValueChange={drag}
        onValueChangeFinished={release}
        modifiers={[weight(1), testID('chime-volume-slider')]}
      />
    </SettingRow>
  )
}
