import { Icon, IconButton } from '@expo/ui/jetpack-compose'
import { testID } from '@expo/ui/jetpack-compose/modifiers'
import type { JSX } from 'react'
import type { ImageSourcePropType } from 'react-native'

type StepButtonProps = {
  id: string
  icon: ImageSourcePropType
  label: string
  enabled: boolean
  onClick: () => void
}

export function StepButton({ id, icon, label, enabled, onClick }: StepButtonProps): JSX.Element {
  return (
    <IconButton enabled={enabled} onClick={onClick} modifiers={[testID(id)]}>
      <Icon source={icon} size={24} contentDescription={label} />
    </IconButton>
  )
}
