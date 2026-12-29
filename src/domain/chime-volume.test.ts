import { describe, expect, test } from 'vitest'
import { nearestChimeVolume } from './chime-volume'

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
