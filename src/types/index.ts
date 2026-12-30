import type {
  ACTIVITY_STATES,
  CHIME_SOUNDS,
  CHIME_VOLUMES,
  INTERVALS,
  LANGUAGES,
  VOLUME_REFERENCES,
} from '@/constants'

export type Interval = (typeof INTERVALS)[number]

export type ActiveWindow = {
  start: number
  end: number
}

export type ChimeSlot = number

export type ActivityState = (typeof ACTIVITY_STATES)[number]

export type NextChime = {
  time: ChimeSlot
  tomorrow: boolean
}

export type ChimeSound = (typeof CHIME_SOUNDS)[number]

export type ChimeVolume = (typeof CHIME_VOLUMES)[number]

export type ChimeVolumeStep = -1 | 1

export type VolumeReference = (typeof VOLUME_REFERENCES)[number]

export type NotificationPermission = 'granted' | 'denied' | 'undetermined'

export type ChimePermissions = {
  notifications: NotificationPermission
  exactAlarms: boolean
}

export type PermissionNotice = 'notifications-denied' | 'exact-alarms-denied'

export type Settings = {
  interval: Interval
  activeWindow: ActiveWindow
  chimeSound: ChimeSound
  chimeVolume: ChimeVolume
  volumeReference: VolumeReference
  chimeDuringOtherAudio: boolean
  vibrateWithSound: boolean
  vibrateInVibrateMode: boolean
  activityState: ActivityState
}

export type UpdateSettingsOptions = {
  debounceChimeSync?: boolean
}

export type PickerOption<T extends string | number> = {
  label: string
  value: T
}

export type SettingPickerProps<T extends string | number> = {
  options: readonly PickerOption<T>[]
  selectedValue: T
  onValueChange: (value: T) => void
}

export type VolumeSliderProps = {
  label: string
  decreaseLabel: string
  increaseLabel: string
  value: ChimeVolume
  onRelease: (volume: ChimeVolume) => void
  onStep: (volume: ChimeVolume) => void
}

export type VolumeReferenceChoiceProps = {
  label: string
  options: readonly PickerOption<VolumeReference>[]
  selectedValue: VolumeReference
  onValueChange: (value: VolumeReference) => void
}

export type ChimeSoundPreview = (
  sound: ChimeSound,
  volume: ChimeVolume,
  volumeReference: VolumeReference,
) => void

export type Language = (typeof LANGUAGES)[number]

export type Strings = {
  tabs: {
    home: string
    settings: string
  }
  home: {
    nextChime: string
    noNextChime: string
    tomorrow: string
    activate: string
    pause: string
    summary: (interval: string, activeWindow: string, chimeSound: string) => string
  }
  settings: {
    interval: string
    activeWindowStart: string
    activeWindowEnd: string
    chimeSound: string
    playChimeSound: string
    chimeVolume: string
    decreaseChimeVolume: string
    increaseChimeVolume: string
    volumeReference: string
    chimeDuringOtherAudio: string
    vibrateWithSound: string
    vibrateInVibrateMode: string
    slotLimitExceeded: (maxSlots: number) => string
  }
  permissions: {
    notificationsDenied: string
    exactAlarmsDenied: string
    openSystemSettings: string
  }
  notifications: {
    playingChime: string
  }
  chimeSounds: Record<ChimeSound, string>
  volumeReferences: Record<VolumeReference, string>
  units: {
    minutes: string
    hours: string
  }
}
