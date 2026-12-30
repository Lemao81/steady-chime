import {
  ACTIVITY_STATES,
  CHIME_SOUNDS,
  CHIME_VOLUMES,
  DEFAULT_SETTINGS,
  INTERVALS,
  VOLUME_REFERENCES,
} from '@/constants'
import { exceedsChimeSlotLimit } from '@/domain/chime-schedule'
import type { ActiveWindow, Settings } from '@/types'
import { booleanOr } from '@/utils/helpers'
import { isOneOf, isRecord, isTimeOfDay } from '@/utils/type-guards'

function parseActiveWindow(value: unknown): ActiveWindow | null {
  if (!isRecord(value) || !isTimeOfDay(value.start) || !isTimeOfDay(value.end)) {
    return null
  }

  return { start: value.start, end: value.end }
}

function readJson(raw: string | null): unknown {
  if (raw === null) {
    return null
  }

  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function parseSettings(raw: string | null): Settings {
  const stored = readJson(raw)

  if (!isRecord(stored)) {
    return DEFAULT_SETTINGS
  }

  const interval = isOneOf(INTERVALS, stored.interval) ? stored.interval : DEFAULT_SETTINGS.interval
  const activeWindow = parseActiveWindow(stored.activeWindow) ?? DEFAULT_SETTINGS.activeWindow
  const withinLimit = !exceedsChimeSlotLimit(activeWindow, interval)

  return {
    interval: withinLimit ? interval : DEFAULT_SETTINGS.interval,
    activeWindow: withinLimit ? activeWindow : DEFAULT_SETTINGS.activeWindow,
    chimeSound: isOneOf(CHIME_SOUNDS, stored.chimeSound)
      ? stored.chimeSound
      : DEFAULT_SETTINGS.chimeSound,
    chimeVolume: isOneOf(CHIME_VOLUMES, stored.chimeVolume)
      ? stored.chimeVolume
      : DEFAULT_SETTINGS.chimeVolume,
    volumeReference: isOneOf(VOLUME_REFERENCES, stored.volumeReference)
      ? stored.volumeReference
      : DEFAULT_SETTINGS.volumeReference,
    chimeDuringOtherAudio: booleanOr(
      stored.chimeDuringOtherAudio,
      DEFAULT_SETTINGS.chimeDuringOtherAudio,
    ),
    vibrateWithSound: booleanOr(stored.vibrateWithSound, DEFAULT_SETTINGS.vibrateWithSound),
    vibrateInVibrateMode: booleanOr(
      stored.vibrateInVibrateMode,
      DEFAULT_SETTINGS.vibrateInVibrateMode,
    ),
    activityState: isOneOf(ACTIVITY_STATES, stored.activityState)
      ? stored.activityState
      : DEFAULT_SETTINGS.activityState,
  }
}
