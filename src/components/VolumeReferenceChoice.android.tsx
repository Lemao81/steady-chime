import { Column, Text } from '@expo/ui'
import { fillMaxWidth } from '@expo/ui/jetpack-compose/modifiers'
import type { JSX } from 'react'
import { RadioGroup } from '@/components/RadioGroup.android'
import type { VolumeReferenceChoiceProps } from '@/types'

export function VolumeReferenceChoice({
  label,
  options,
  selectedValue,
  onValueChange,
}: VolumeReferenceChoiceProps): JSX.Element {
  return (
    <Column spacing={4} modifiers={[fillMaxWidth()]}>
      <Text>{label}</Text>
      <RadioGroup
        idPrefix="volume-reference"
        options={options}
        selectedValue={selectedValue}
        onValueChange={onValueChange}
      />
    </Column>
  )
}
