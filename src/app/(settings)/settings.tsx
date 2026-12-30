import { Button, FieldGroup, Host, Icon, Row, Switch, Text } from '@expo/ui'
import { weight } from '@expo/ui/jetpack-compose/modifiers'
import { type JSX, useEffect, useState } from 'react'
import { AppState, Platform } from 'react-native'
import { SettingPicker } from '@/components/SettingPicker'
import { SettingRow } from '@/components/SettingRow'
import { VolumeReferenceChoice } from '@/components/VolumeReferenceChoice'
import { VolumeSlider } from '@/components/VolumeSlider'
import {
  ACTIVE_WINDOW_TIMES,
  CHIME_SOUNDS,
  CHIME_VOLUME_STEP_DELAY_MS,
  INTERVALS,
  MAX_CHIME_SLOTS,
  VOLUME_REFERENCES,
} from '@/constants'
import { exceedsChimeSlotLimit } from '@/domain/chime-schedule'
import { useChimeSoundPreview } from '@/hooks/use-chime-sound-preview'
import { useSettings } from '@/hooks/use-settings'
import { useStrings } from '@/hooks/use-strings'
import { useTimeFormat } from '@/hooks/use-time-format'
import { formatInterval } from '@/localization/formatters'
import type { ActiveWindow, ChimeSound, ChimeVolume, Interval, VolumeReference } from '@/types'
import { createDebounce } from '@/utils/debounce'

const PLAY_ICON = Icon.select({
  ios: 'play.fill',
  android: import('@expo/material-symbols/play_arrow.xml'),
})

const waitingPreview = createDebounce(CHIME_VOLUME_STEP_DELAY_MS)

export default function SettingsScreen(): JSX.Element | null {
  const { settings, updateSettings } = useSettings()
  const strings = useStrings()
  const formatTime = useTimeFormat()
  const previewChimeSound = useChimeSoundPreview()
  const [limitExceeded, setLimitExceeded] = useState(false)

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') {
        waitingPreview.cancel()
      }
    })

    return () => subscription.remove()
  }, [])

  if (settings === null) {
    return null
  }

  const { interval, activeWindow, chimeSound, chimeVolume, volumeReference } = settings

  function changeSchedule(nextInterval: Interval, nextActiveWindow: ActiveWindow): void {
    const exceeds = exceedsChimeSlotLimit(nextActiveWindow, nextInterval)

    setLimitExceeded(exceeds)

    if (!exceeds) {
      void updateSettings({ interval: nextInterval, activeWindow: nextActiveWindow })
    }
  }

  function previewImmediately(
    sound: ChimeSound,
    volume: ChimeVolume,
    reference: VolumeReference,
  ): void {
    waitingPreview.cancel()
    previewChimeSound(sound, volume, reference)
  }

  function changeChimeSound(sound: ChimeSound, volume: ChimeVolume): void {
    void updateSettings({ chimeSound: sound })
    previewImmediately(sound, volume, volumeReference)
  }

  function changeChimeVolume(sound: ChimeSound, volume: ChimeVolume): void {
    void updateSettings({ chimeVolume: volume })
    previewImmediately(sound, volume, volumeReference)
  }

  function changeChimeVolumeByStep(sound: ChimeSound, volume: ChimeVolume): void {
    void updateSettings({ chimeVolume: volume }, { debounceChimeSync: true })
    waitingPreview.run(() => previewChimeSound(sound, volume, volumeReference))
  }

  function changeVolumeReference(
    sound: ChimeSound,
    volume: ChimeVolume,
    reference: VolumeReference,
  ): void {
    void updateSettings({ volumeReference: reference })
    previewImmediately(sound, volume, reference)
  }

  const intervalOptions = INTERVALS.map((minutes) => ({
    label: formatInterval(minutes, strings.units),
    value: minutes,
  }))

  const timeOptions = ACTIVE_WINDOW_TIMES.map((time) => ({ label: formatTime(time), value: time }))
  const chimeSoundOptions = CHIME_SOUNDS.map((sound) => ({
    label: strings.chimeSounds[sound],
    value: sound,
  }))

  const volumeReferenceOptions = VOLUME_REFERENCES.map((reference) => ({
    label: strings.volumeReferences[reference],
    value: reference,
  }))

  return (
    <Host style={{ flex: 1 }}>
      <FieldGroup>
        <FieldGroup.Section>
          <SettingRow label={strings.settings.interval}>
            <SettingPicker
              options={intervalOptions}
              selectedValue={interval}
              onValueChange={(nextInterval) => changeSchedule(nextInterval, activeWindow)}
            />
          </SettingRow>
          <SettingRow label={strings.settings.activeWindowStart}>
            <SettingPicker
              options={timeOptions}
              selectedValue={activeWindow.start}
              onValueChange={(start) => changeSchedule(interval, { ...activeWindow, start })}
            />
          </SettingRow>
          <SettingRow label={strings.settings.activeWindowEnd}>
            <SettingPicker
              options={timeOptions}
              selectedValue={activeWindow.end}
              onValueChange={(end) => changeSchedule(interval, { ...activeWindow, end })}
            />
          </SettingRow>
          {limitExceeded && (
            <FieldGroup.SectionFooter>
              <Text>{strings.settings.slotLimitExceeded(MAX_CHIME_SLOTS)}</Text>
            </FieldGroup.SectionFooter>
          )}
        </FieldGroup.Section>
        <FieldGroup.Section>
          <SettingRow label={strings.settings.chimeSound}>
            <Row modifiers={Platform.OS === 'android' ? [weight(1)] : undefined}>
              <SettingPicker
                options={chimeSoundOptions}
                selectedValue={chimeSound}
                onValueChange={(sound) => changeChimeSound(sound, chimeVolume)}
              />
            </Row>
            <Button
              testID="play-chime-sound"
              variant="text"
              onPress={() => previewImmediately(chimeSound, chimeVolume, volumeReference)}
            >
              <Icon name={PLAY_ICON} accessibilityLabel={strings.settings.playChimeSound} />
            </Button>
          </SettingRow>
          <VolumeSlider
            label={strings.settings.chimeVolume}
            decreaseLabel={strings.settings.decreaseChimeVolume}
            increaseLabel={strings.settings.increaseChimeVolume}
            value={chimeVolume}
            onRelease={(volume) => changeChimeVolume(chimeSound, volume)}
            onStep={(volume) => changeChimeVolumeByStep(chimeSound, volume)}
          />
          <VolumeReferenceChoice
            label={strings.settings.volumeReference}
            options={volumeReferenceOptions}
            selectedValue={volumeReference}
            onValueChange={(reference) => changeVolumeReference(chimeSound, chimeVolume, reference)}
          />
          {Platform.OS === 'android' && (
            <Switch
              label={strings.settings.chimeDuringOtherAudio}
              value={settings.chimeDuringOtherAudio}
              onValueChange={(chimeDuringOtherAudio) =>
                void updateSettings({ chimeDuringOtherAudio })
              }
            />
          )}
        </FieldGroup.Section>
        {Platform.OS === 'android' && (
          <FieldGroup.Section>
            <Switch
              label={strings.settings.vibrateWithSound}
              value={settings.vibrateWithSound}
              onValueChange={(vibrateWithSound) => void updateSettings({ vibrateWithSound })}
            />
            <Switch
              label={strings.settings.vibrateInVibrateMode}
              value={settings.vibrateInVibrateMode}
              onValueChange={(vibrateInVibrateMode) =>
                void updateSettings({ vibrateInVibrateMode })
              }
            />
          </FieldGroup.Section>
        )}
      </FieldGroup>
    </Host>
  )
}
