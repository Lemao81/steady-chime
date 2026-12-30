import { Row, Text } from '@expo/ui'
import { RadioButton } from '@expo/ui/jetpack-compose'
import {
  defaultMinSize,
  fillMaxWidth,
  selectable,
  testID,
} from '@expo/ui/jetpack-compose/modifiers'
import type { JSX } from 'react'
import { RADIO_ROW_MIN_HEIGHT } from '@/constants'

type RadioRowProps = {
  id: string
  label: string
  selected: boolean
  onSelect: () => void
}

export function RadioRow({ id, label, selected, onSelect }: RadioRowProps): JSX.Element {
  return (
    <Row
      alignment="center"
      spacing={12}
      modifiers={[
        fillMaxWidth(),
        defaultMinSize({ minHeight: RADIO_ROW_MIN_HEIGHT }),
        testID(id),
        selectable(selected, onSelect, 'radioButton'),
      ]}
    >
      <RadioButton selected={selected} />
      <Text>{label}</Text>
    </Row>
  )
}
