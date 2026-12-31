import { Column, Text } from '@expo/ui'
import { fillMaxWidth } from '@expo/ui/jetpack-compose/modifiers'
import { type JSX, useRef, useState } from 'react'
import { SettingRow } from '@/components/SettingRow'
import { VolumeControls } from '@/components/VolumeControls.android'
import type { ChimeVolume, VolumeSliderProps } from '@/types'

export function VolumeSlider({
  label,
  decreaseLabel,
  increaseLabel,
  value,
  onRelease,
  onStep,
}: VolumeSliderProps): JSX.Element {
  const [dragged, setDragged] = useState<ChimeVolume | null>(null)
  const draggedRef = useRef<ChimeVolume | null>(null)
  const shownVolume = dragged ?? value

  function drag(volume: ChimeVolume): void {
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
    <Column spacing={4} modifiers={[fillMaxWidth()]}>
      <SettingRow label={label}>
        <Text>{`${shownVolume} %`}</Text>
      </SettingRow>
      <VolumeControls
        decreaseLabel={decreaseLabel}
        increaseLabel={increaseLabel}
        volume={shownVolume}
        onDrag={drag}
        onRelease={release}
        onStep={onStep}
      />
    </Column>
  )
}
