import addIcon from '@expo/material-symbols/add.xml'
import removeIcon from '@expo/material-symbols/remove.xml'
import { Column, Row, Text } from '@expo/ui'
import { Slider } from '@expo/ui/jetpack-compose'
import { fillMaxWidth, testID, weight } from '@expo/ui/jetpack-compose/modifiers'
import { type JSX, useRef, useState } from 'react'
import { SettingRow } from '@/components/SettingRow'
import { StepButton } from '@/components/StepButton.android'
import { CHIME_VOLUMES } from '@/constants'
import { nearestChimeVolume, stepChimeVolume } from '@/domain/chime-volume'
import type { ChimeVolume, VolumeSliderProps } from '@/types'

const MIN_VOLUME = CHIME_VOLUMES[0]
const MAX_VOLUME = CHIME_VOLUMES[CHIME_VOLUMES.length - 1]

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

  function drag(position: number): void {
    const volume = nearestChimeVolume(position)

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
      <Row alignment="center" spacing={4} modifiers={[fillMaxWidth()]}>
        <StepButton
          id="decrease-chime-volume"
          icon={removeIcon}
          label={decreaseLabel}
          enabled={shownVolume > MIN_VOLUME}
          onClick={() => onStep(stepChimeVolume(shownVolume, -1))}
        />
        <Slider
          value={shownVolume}
          min={MIN_VOLUME}
          max={MAX_VOLUME}
          steps={CHIME_VOLUMES.length - 2}
          onValueChange={drag}
          onValueChangeFinished={release}
          modifiers={[weight(1), testID('chime-volume-slider')]}
        />
        <StepButton
          id="increase-chime-volume"
          icon={addIcon}
          label={increaseLabel}
          enabled={shownVolume < MAX_VOLUME}
          onClick={() => onStep(stepChimeVolume(shownVolume, 1))}
        />
      </Row>
    </Column>
  )
}
