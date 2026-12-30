import { describe, expect, test } from 'vitest'
import type { ChimeVolume, ChimeVolumeStep } from '@/types'
import { nearestChimeVolume, stepChimeVolume } from './chime-volume'

describe('nearestChimeVolume', () => {
  test.each([
    ['on a step', 65, 65],
    ['just below a step', 64.99999, 65],
    ['closer to the step below', 72, 70],
    ['closer to the step above', 73, 75],
    ['below the range', 0, 5],
    ['above the range', 104, 100],
  ])('a position %s rounds to the nearest step', (_, position, volume) => {
    expect(nearestChimeVolume(position)).toBe(volume)
  })
})

describe('stepChimeVolume', () => {
  test.each<[string, ChimeVolume, ChimeVolumeStep, ChimeVolume]>([
    ['up adds 5', 70, 1, 75],
    ['down subtracts 5', 70, -1, 65],
    ['up reaches the top', 95, 1, 100],
    ['down reaches the bottom', 10, -1, 5],
    ['up stops at the top', 100, 1, 100],
    ['down stops at the bottom', 5, -1, 5],
  ])('a step %s', (_, volume, step, stepped) => {
    expect(stepChimeVolume(volume, step)).toBe(stepped)
  })
})
