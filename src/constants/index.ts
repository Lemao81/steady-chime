import type { ChimeSound, Language, Settings } from '@/types'

export const APP_NAME = 'SteadyChime'

export const MINUTES_PER_DAY = 1440

export const MAX_CHIME_SLOTS = 60

export const ACTIVE_WINDOW_STEP = 15

export const ACTIVE_WINDOW_TIMES = Array.from(
  { length: MINUTES_PER_DAY / ACTIVE_WINDOW_STEP },
  (_, i) => i * ACTIVE_WINDOW_STEP,
)

export const INTERVALS = [15, 20, 30, 60, 120, 180, 240] as const

export const CHIME_SOUNDS = [
  'soft-bell',
  'boxing-bell',
  'triangle-chime',
  'jaw-harp',
  'harmonic-guitar',
  'boom-piano',
  'glockenspiel',
  'singing-bowl',
  'vibraphone',
  'marimba',
  'tubular-bell',
] as const

export const CHIME_SOUND_FILES: Record<ChimeSound, string> = {
  'soft-bell': 'soft_bell.wav',
  'boxing-bell': 'boxing_bell.wav',
  'triangle-chime': 'triangle_chime.wav',
  'jaw-harp': 'jaw_harp.wav',
  'harmonic-guitar': 'harmonic_guitar.wav',
  'boom-piano': 'boom_piano.wav',
  glockenspiel: 'glockenspiel.wav',
  'singing-bowl': 'singing_bowl.wav',
  vibraphone: 'vibraphone.wav',
  marimba: 'marimba.wav',
  'tubular-bell': 'tubular_bell.wav',
}

export const CHIME_VOLUMES = [
  5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100,
] as const

export const VOLUME_REFERENCES = ['alarm', 'notification'] as const

export const CHIME_VOLUME_STEP_DELAY_MS = 500

export const CHIME_VIBRATION_PATTERN = [0, 250, 250, 250]

export const CHIME_TIMEOUT_MS = 1

export const CHIME_IDENTIFIER_PREFIX = 'chime-'

export const ACTIVITY_STATES = ['active', 'paused'] as const

export const DEFAULT_SETTINGS: Settings = {
  interval: 30,
  activeWindow: { start: 8 * 60, end: 22 * 60 },
  chimeSound: 'triangle-chime',
  chimeVolume: 70,
  volumeReference: 'alarm',
  chimeDuringOtherAudio: true,
  vibrateWithSound: false,
  vibrateInVibrateMode: false,
  activityState: 'paused',
}

export const LANGUAGES = ['en', 'de'] as const

export const FALLBACK_LANGUAGE: Language = 'en'

export const SETTING_LABEL_WIDTH = 120

export const RADIO_ROW_MIN_HEIGHT = 48
