import addIcon from '@expo/material-symbols/add.xml'
import removeIcon from '@expo/material-symbols/remove.xml'
import { Row } from '@expo/ui'
import { Slider } from '@expo/ui/jetpack-compose'
import { fillMaxWidth, testID, weight } from '@expo/ui/jetpack-compose/modifiers'
import type { JSX } from 'react'
import { StepButton } from '@/components/StepButton.android'
import { CHIME_VOLUMES } from '@/constants'
import { nearestChimeVolume, stepChimeVolume } from '@/domain/chime-volume'
import type { ChimeVolume } from '@/types'

const MIN_VOLUME = CHIME_VOLUMES[0]
const MAX_VOLUME = CHIME_VOLUMES[CHIME_VOLUMES.length - 1]

type VolumeControlsProps = {
  decreaseLabel: string
  increaseLabel: string
  volume: ChimeVolume
  onDrag: (volume: ChimeVolume) => void
  onRelease: () => void
  onStep: (volume: ChimeVolume) => void
}

export function VolumeControls({
  decreaseLabel,
  increaseLabel,
  volume,
  onDrag,
  onRelease,
  onStep,
}: VolumeControlsProps): JSX.Element {
  return (
    <Row alignment="center" spacing={4} modifiers={[fillMaxWidth()]}>
      <StepButton
        id="decrease-chime-volume"
        icon={removeIcon}
        label={decreaseLabel}
        enabled={volume > MIN_VOLUME}
        onClick={() => onStep(stepChimeVolume(volume, -1))}
      />
      <Slider
        value={volume}
        min={MIN_VOLUME}
        max={MAX_VOLUME}
        steps={CHIME_VOLUMES.length - 2}
        onValueChange={(position) => onDrag(nearestChimeVolume(position))}
        onValueChangeFinished={onRelease}
        modifiers={[weight(1), testID('chime-volume-slider')]}
      />
      <StepButton
        id="increase-chime-volume"
        icon={addIcon}
        label={increaseLabel}
        enabled={volume < MAX_VOLUME}
        onClick={() => onStep(stepChimeVolume(volume, 1))}
      />
    </Row>
  )
}
