import { ExposedDropdownMenuBox, TextField, type TextFieldRef } from '@expo/ui/jetpack-compose'
import { menuAnchor, onVisibilityChanged } from '@expo/ui/jetpack-compose/modifiers'
import { type JSX, useEffect, useRef, useState } from 'react'
import type { SettingPickerProps } from '@/types'
import { OptionMenu } from '../../modules/option-menu/src/OptionMenu'

async function showLabel(textField: TextFieldRef | null, label: string): Promise<void> {
  await textField?.setText(label)
  await textField?.setSelection(0, 0)
}

// On Android, the universal Picker from @expo/ui renders a multi-line TextField, so a long label makes the field taller.
// This Compose version makes that field single-line.
export function SettingPicker<T extends string | number>({
  options,
  selectedValue,
  onValueChange,
}: SettingPickerProps<T>): JSX.Element {
  const [expanded, setExpanded] = useState(false)
  const [visible, setVisible] = useState(false)
  const textFieldRef = useRef<TextFieldRef>(null)
  const selectedIndex = options.findIndex((option) => option.value === selectedValue)
  const selectedLabel = options[selectedIndex]?.label ?? ''

  useEffect(() => {
    if (visible) {
      void showLabel(textFieldRef.current, selectedLabel).catch(() => undefined)
    }
  }, [selectedLabel, visible])

  function select(index: number): void {
    const option = options[index]

    if (option !== undefined) {
      onValueChange(option.value)
    }

    setExpanded(false)
  }

  return (
    <ExposedDropdownMenuBox expanded={expanded} onExpandedChange={setExpanded}>
      <TextField
        ref={textFieldRef}
        readOnly
        singleLine
        modifiers={[menuAnchor(), onVisibilityChanged(setVisible)]}
      />
      <OptionMenu
        expanded={expanded}
        labels={options.map((option) => option.label)}
        selectedIndex={selectedIndex}
        onOptionSelect={select}
        onDismissRequest={() => setExpanded(false)}
      />
    </ExposedDropdownMenuBox>
  )
}
