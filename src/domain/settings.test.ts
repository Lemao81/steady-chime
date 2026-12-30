import { describe, expect, test } from 'vitest'
import { DEFAULT_SETTINGS } from '@/constants'
import type { Settings } from '@/types'
import { parseSettings } from './settings'

const stored: Settings = {
  interval: 60,
  activeWindow: { start: 22 * 60, end: 2 * 60 },
  chimeSound: 'soft-bell',
  chimeVolume: 40,
  volumeReference: 'notification',
  chimeDuringOtherAudio: false,
  vibrateWithSound: true,
  vibrateInVibrateMode: true,
  activityState: 'active',
}

describe('parseSettings', () => {
  test('returns the fresh-install defaults when nothing is stored', () => {
    expect(parseSettings(null)).toEqual({
      interval: 30,
      activeWindow: { start: 8 * 60, end: 22 * 60 },
      chimeSound: 'triangle-chime',
      chimeVolume: 70,
      volumeReference: 'alarm',
      chimeDuringOtherAudio: true,
      vibrateWithSound: false,
      vibrateInVibrateMode: false,
      activityState: 'paused',
    })
  })

  test('restores complete stored settings', () => {
    expect(parseSettings(JSON.stringify(stored))).toEqual(stored)
  })

  test('returns the defaults for a value that is not valid JSON', () => {
    expect(parseSettings('{"interval": 60,')).toEqual(DEFAULT_SETTINGS)
  })

  test('returns the defaults for JSON that is not an object', () => {
    expect(parseSettings('[60]')).toEqual(DEFAULT_SETTINGS)
  })

  test('fills fields missing from a partial value with their defaults', () => {
    expect(parseSettings(JSON.stringify({ vibrateWithSound: true }))).toEqual({
      ...DEFAULT_SETTINGS,
      vibrateWithSound: true,
    })
  })

  test.each([
    ['missing', 'Vibrate with sound', 'vibrateWithSound', undefined],
    ['non-boolean', 'Vibrate with sound', 'vibrateWithSound', 'true'],
    ['missing', 'Vibrate in vibrate mode', 'vibrateInVibrateMode', undefined],
    ['non-boolean', 'Vibrate in vibrate mode', 'vibrateInVibrateMode', 'true'],
  ])('falls back to off for a %s %s and keeps the other fields', (_, __, field, value) => {
    const raw = JSON.stringify({ ...stored, [field]: value })

    expect(parseSettings(raw)).toEqual({ ...stored, [field]: false })
  })

  test.each([
    ['missing', undefined],
    ['non-boolean', 'false'],
  ])('a %s Chime during other audio falls back to on', (_, value) => {
    const raw = JSON.stringify({ ...stored, chimeDuringOtherAudio: value })

    expect(parseSettings(raw)).toEqual({ ...stored, chimeDuringOtherAudio: true })
  })

  test('ignores a stored value of the former Vibrate setting', () => {
    const { vibrateWithSound: _, ...rest } = stored
    const raw = JSON.stringify({ ...rest, vibrate: true })

    expect(parseSettings(raw)).toEqual({ ...stored, vibrateWithSound: false })
  })

  test('replaces each invalid field with its default and keeps the valid ones', () => {
    const raw = JSON.stringify({
      ...stored,
      interval: 45,
      chimeSound: 'air-horn',
      activityState: 'running',
    })

    expect(parseSettings(raw)).toEqual({
      ...stored,
      interval: DEFAULT_SETTINGS.interval,
      chimeSound: DEFAULT_SETTINGS.chimeSound,
      activityState: DEFAULT_SETTINGS.activityState,
    })
  })

  test.each([5, 65, 100])('restores a stored Chime Volume of %i', (chimeVolume) => {
    const raw = JSON.stringify({ ...stored, chimeVolume })

    expect(parseSettings(raw)).toEqual({ ...stored, chimeVolume })
  })

  test.each([
    ['missing', undefined],
    ['off-step', 67],
    ['below the range', 0],
    ['above the range', 105],
    ['not a number', '70'],
  ])('falls back to 70 %% for a %s Chime Volume and keeps the other fields', (_, chimeVolume) => {
    const raw = JSON.stringify({ ...stored, chimeVolume })

    expect(parseSettings(raw)).toEqual({ ...stored, chimeVolume: 70 })
  })

  test.each(['alarm', 'notification'])(
    'restores a stored Volume Reference of %s',
    (volumeReference) => {
      const raw = JSON.stringify({ ...stored, volumeReference })

      expect(parseSettings(raw)).toEqual({ ...stored, volumeReference })
    },
  )

  test.each([
    ['missing', undefined],
    ['unknown', 'media'],
    ['non-string', 1],
  ])(
    'falls back to alarm for a %s Volume Reference and keeps the other fields',
    (_, volumeReference) => {
      const raw = JSON.stringify({ ...stored, volumeReference })

      expect(parseSettings(raw)).toEqual({ ...stored, volumeReference: 'alarm' })
    },
  )

  test('rejects an Active Window off the 15 minute grid', () => {
    const raw = JSON.stringify({ ...stored, activeWindow: { start: 8 * 60 + 5, end: 22 * 60 } })

    expect(parseSettings(raw).activeWindow).toEqual(DEFAULT_SETTINGS.activeWindow)
  })

  test('resets the Interval and Active Window when together they exceed the slot limit', () => {
    const raw = JSON.stringify({
      ...stored,
      interval: 15,
      activeWindow: { start: 7 * 60, end: 22 * 60 },
    })

    expect(parseSettings(raw)).toEqual({
      ...stored,
      interval: DEFAULT_SETTINGS.interval,
      activeWindow: DEFAULT_SETTINGS.activeWindow,
    })
  })
})
