import { requireNativeView } from 'expo'
import type { ComponentType, JSX } from 'react'
import type { NativeSyntheticEvent } from 'react-native'

type OptionMenuProps = {
  expanded: boolean
  labels: readonly string[]
  selectedIndex: number
  onOptionSelect: (index: number) => void
  onDismissRequest: () => void
}

type NativeOptionMenuProps = Omit<OptionMenuProps, 'onOptionSelect'> & {
  onOptionSelect: (event: NativeSyntheticEvent<{ value: number }>) => void
}

const NativeOptionMenu: ComponentType<NativeOptionMenuProps> = requireNativeView(
  'OptionMenu',
  'OptionMenuView',
)

export function OptionMenu({ onOptionSelect, ...props }: OptionMenuProps): JSX.Element {
  return (
    <NativeOptionMenu
      {...props}
      onOptionSelect={({ nativeEvent }) => onOptionSelect(nativeEvent.value)}
    />
  )
}
