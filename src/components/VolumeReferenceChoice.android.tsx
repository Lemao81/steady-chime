import { Column, Text } from '@expo/ui'
import { fillMaxWidth, selectableGroup } from '@expo/ui/jetpack-compose/modifiers'
import type { JSX } from 'react'
import { RadioRow } from '@/components/RadioRow.android'
import type { VolumeReference, VolumeReferenceChoiceProps } from '@/types'

export function VolumeReferenceChoice({
  label,
  options,
  selectedValue,
  onValueChange,
}: VolumeReferenceChoiceProps): JSX.Element {
  function select(value: VolumeReference): void {
    if (value !== selectedValue) {
      onValueChange(value)
    }
  }

  return (
    <Column spacing={4} modifiers={[fillMaxWidth()]}>
      <Text>{label}</Text>
      <Column modifiers={[fillMaxWidth(), selectableGroup()]}>
        {options.map((option) => (
          <RadioRow
            key={option.value}
            id={`volume-reference-${option.value}`}
            label={option.label}
            selected={option.value === selectedValue}
            onSelect={() => select(option.value)}
          />
        ))}
      </Column>
    </Column>
  )
}
