import { Column } from '@expo/ui'
import { fillMaxWidth, selectableGroup } from '@expo/ui/jetpack-compose/modifiers'
import type { JSX } from 'react'
import { RadioRow } from '@/components/RadioRow.android'
import type { PickerOption } from '@/types'

type RadioGroupProps<T extends string | number> = {
  idPrefix: string
  options: readonly PickerOption<T>[]
  selectedValue: T
  onValueChange: (value: T) => void
}

export function RadioGroup<T extends string | number>({
  idPrefix,
  options,
  selectedValue,
  onValueChange,
}: RadioGroupProps<T>): JSX.Element {
  function select(value: T): void {
    if (value !== selectedValue) {
      onValueChange(value)
    }
  }

  return (
    <Column modifiers={[fillMaxWidth(), selectableGroup()]}>
      {options.map((option) => (
        <RadioRow
          key={option.value}
          id={`${idPrefix}-${option.value}`}
          label={option.label}
          selected={option.value === selectedValue}
          onSelect={() => select(option.value)}
        />
      ))}
    </Column>
  )
}
