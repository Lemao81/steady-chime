import { writeFileSync } from 'node:fs'

const OUTPUT_DIR = 'assets/sounds'
const SAMPLE_RATE = 44100
const SAMPLE_COUNT = SAMPLE_RATE * 4
const CHANNEL_COUNT = 2
const BYTES_PER_FRAME = CHANNEL_COUNT * 2
const HEADER_BYTES = 44
const END_FADE_SECONDS = 0.7
const FIRST_STRIKE_SECONDS = 0.01
const LEVEL_JITTER = 0.08
const HIGHEST_TONE_HZ = 17000
const REFERENCE_PEAK = 0.5
const DITHER_SEED = 7
const ECHO_LINE_LENGTHS = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617]
const DIFFUSER_LINE_LENGTHS = [556, 441, 341, 225]
const RIGHT_CHANNEL_SPREAD = 23

const CHIME_SOUNDS = {
  glockenspiel: {
    seed: 3,
    gainDb: -10.77,
    roomLevel: 0.12,
    attackSeconds: 0.0012,
    knock: {
      level: 0.25,
      cutoffHz: 5000,
      fadeSeconds: 0.012,
    },
    strikes: [
      {
        atSeconds: FIRST_STRIKE_SECONDS,
        pitchHz: 1318.5,
        force: 0.8,
      },
      {
        atSeconds: 0.36,
        pitchHz: 1568,
        force: 0.75,
      },
      {
        atSeconds: 0.73,
        pitchHz: 2093,
        force: 0.85,
      },
    ],
    tones: () => [
      {
        ratio: 1,
        level: 1,
        fadeSeconds: 6,
        splitHz: 0.7,
      },
      {
        ratio: 2.756,
        level: 0.3,
        fadeSeconds: 2.2,
      },
      {
        ratio: 5.404,
        level: 0.11,
        fadeSeconds: 0.6,
      },
      {
        ratio: 8.933,
        level: 0.03,
        fadeSeconds: 0.25,
      },
    ],
  },
  singing_bowl: {
    seed: 1,
    gainDb: -3.96,
    roomLevel: 0.1,
    attackSeconds: 0.012,
    knock: {
      level: 0.5,
      cutoffHz: 500,
      fadeSeconds: 0.06,
    },
    strikes: [
      {
        atSeconds: FIRST_STRIKE_SECONDS,
        pitchHz: 528,
        force: 1,
      },
    ],
    tones: () => [
      {
        ratio: 1,
        level: 1,
        fadeSeconds: 9,
        splitHz: 1.1,
      },
      {
        ratio: 2.74,
        level: 0.5,
        fadeSeconds: 5.5,
        splitHz: 1.9,
      },
      {
        ratio: 5.12,
        level: 0.16,
        fadeSeconds: 2.4,
        splitHz: 2.8,
      },
      {
        ratio: 8.03,
        level: 0.045,
        fadeSeconds: 1.2,
        splitHz: 3.5,
      },
      {
        ratio: 11.4,
        level: 0.012,
        fadeSeconds: 0.6,
      },
    ],
  },
  vibraphone: {
    seed: 2,
    gainDb: -7.38,
    roomLevel: 0.12,
    attackSeconds: 0.004,
    tremolo: { depth: 0.16, rateHz: 4.6 },
    knock: {
      level: 0.5,
      cutoffHz: 900,
      fadeSeconds: 0.04,
    },
    strikes: [
      {
        atSeconds: FIRST_STRIKE_SECONDS,
        pitchHz: 587.3,
        force: 0.85,
      },
      {
        atSeconds: 0.47,
        pitchHz: 880,
        force: 0.9,
      },
    ],
    tones: () => [
      {
        ratio: 1,
        level: 1,
        fadeSeconds: 7,
      },
      {
        ratio: 4,
        level: 0.2,
        fadeSeconds: 2,
      },
      {
        ratio: 10.1,
        level: 0.035,
        fadeSeconds: 0.35,
      },
    ],
  },
  marimba: {
    seed: 6,
    gainDb: -4.91,
    roomLevel: 0.16,
    attackSeconds: 0.0025,
    knock: {
      level: 1.4,
      cutoffHz: 1100,
      fadeSeconds: 0.035,
    },
    strikes: [
      {
        atSeconds: FIRST_STRIKE_SECONDS,
        pitchHz: 523.25,
        force: 0.85,
      },
      {
        atSeconds: 0.37,
        pitchHz: 659.3,
        force: 0.7,
      },
      {
        atSeconds: 0.73,
        pitchHz: 784,
        force: 0.75,
      },
      {
        atSeconds: 1.11,
        pitchHz: 1046.5,
        force: 0.8,
      },
      {
        atSeconds: 1.86,
        pitchHz: 784,
        force: 0.6,
      },
      {
        atSeconds: 1.87,
        pitchHz: 523.25,
        force: 0.8,
      },
    ],
    tones: (pitchHz) => {
      const fadeSeconds = 2.2 * (523.25 / pitchHz) ** 0.6

      return [
        {
          ratio: 1,
          level: 1,
          fadeSeconds,
        },
        {
          ratio: 3.98,
          level: 0.22,
          fadeSeconds: fadeSeconds * 0.24,
        },
        {
          ratio: 9.7,
          level: 0.06,
          fadeSeconds: 0.07,
        },
      ]
    },
  },
  tubular_bell: {
    seed: 4,
    gainDb: -7.87,
    roomLevel: 0.16,
    attackSeconds: 0.0025,
    knock: {
      level: 0.5,
      cutoffHz: 2500,
      fadeSeconds: 0.025,
    },
    strikes: [
      {
        atSeconds: FIRST_STRIKE_SECONDS,
        pitchHz: 523.25,
        force: 1,
      },
    ],
    tones: () => [
      {
        ratio: 0.617,
        level: 0.18,
        fadeSeconds: 6,
      },
      {
        ratio: 1.21,
        level: 0.3,
        fadeSeconds: 6,
        splitHz: 0.4,
      },
      {
        ratio: 2,
        level: 1,
        fadeSeconds: 8,
        splitHz: 0.7,
      },
      {
        ratio: 2.98,
        level: 0.75,
        fadeSeconds: 6,
        splitHz: 0.9,
      },
      {
        ratio: 4.12,
        level: 0.5,
        fadeSeconds: 4,
        splitHz: 1.2,
      },
      {
        ratio: 5.41,
        level: 0.28,
        fadeSeconds: 1.9,
      },
      {
        ratio: 6.84,
        level: 0.15,
        fadeSeconds: 1.2,
      },
      {
        ratio: 8.4,
        level: 0.07,
        fadeSeconds: 0.8,
      },
      {
        ratio: 10.05,
        level: 0.03,
        fadeSeconds: 0.5,
      },
    ],
  },
}

function createRandom(seed) {
  let state = seed

  return () => {
    state = (state + 0x6d2b79f5) | 0
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed

    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}

function addTone(samples, { atSeconds, frequencyHz, level, fadeSeconds, attackSeconds }) {
  if (frequencyHz > HIGHEST_TONE_HZ) {
    return
  }

  const start = Math.round(atSeconds * SAMPLE_RATE)
  const decay = Math.log(1000) / fadeSeconds

  for (let i = start; i < SAMPLE_COUNT; i++) {
    const seconds = (i - start) / SAMPLE_RATE
    const rise =
      seconds < attackSeconds ? 0.5 - 0.5 * Math.cos((Math.PI * seconds) / attackSeconds) : 1

    samples[i] +=
      level * rise * Math.exp(-decay * seconds) * Math.sin(2 * Math.PI * frequencyHz * seconds)
  }
}

function addKnock(samples, random, { atSeconds, level, cutoffHz, fadeSeconds }) {
  const start = Math.round(atSeconds * SAMPLE_RATE)
  const end = Math.min(SAMPLE_COUNT, start + SAMPLE_RATE * fadeSeconds * 2)
  const smoothing = 1 - Math.exp((-2 * Math.PI * cutoffHz) / SAMPLE_RATE)
  let smoothedOnce = 0
  let smoothedTwice = 0

  for (let i = start; i < end; i++) {
    const seconds = (i - start) / SAMPLE_RATE
    smoothedOnce += smoothing * (random() * 2 - 1 - smoothedOnce)
    smoothedTwice += smoothing * (smoothedOnce - smoothedTwice)
    samples[i] +=
      level *
      Math.min(1, seconds / 0.001) *
      Math.exp((-Math.log(1000) * seconds) / fadeSeconds) *
      smoothedTwice
  }
}

function addStrike(samples, random, sound, { atSeconds, pitchHz, force }) {
  const { attackSeconds, knock } = sound

  for (const { ratio, level, fadeSeconds, splitHz = 0 } of sound.tones(pitchHz)) {
    const strength = force * level * (1 + LEVEL_JITTER * (random() * 2 - 1))
    const tone = {
      atSeconds,
      frequencyHz: pitchHz * ratio - splitHz / 2,
      level: strength,
      fadeSeconds,
      attackSeconds,
    }

    if (splitHz === 0) {
      addTone(samples, tone)
    } else {
      addTone(samples, { ...tone, level: strength * 0.78 })
      addTone(samples, {
        ...tone,
        frequencyHz: pitchHz * ratio + splitHz / 2,
        level: strength * 0.22,
        fadeSeconds: fadeSeconds * 0.93,
      })
    }
  }

  addKnock(samples, random, {
    ...knock,
    atSeconds,
    level: knock.level * force,
  })
}

function addTremolo(samples, { depth, rateHz }) {
  for (let i = 0; i < SAMPLE_COUNT; i++) {
    samples[i] *= 1 - depth * (1 - Math.cos((2 * Math.PI * rateHz * i) / SAMPLE_RATE))
  }
}

function createDelayLine(length) {
  return {
    values: new Float64Array(length),
    position: 0,
    damped: 0,
  }
}

function advance(line) {
  line.position = (line.position + 1) % line.values.length
}

function roomEcho(dry, spread) {
  const echoes = ECHO_LINE_LENGTHS.map((length) => createDelayLine(length + spread))
  const diffusers = DIFFUSER_LINE_LENGTHS.map((length) => createDelayLine(length + spread))

  return dry.map((input) => {
    let sum = 0

    for (const echo of echoes) {
      const delayed = echo.values[echo.position]
      echo.damped = delayed * 0.65 + echo.damped * 0.35
      echo.values[echo.position] = input * 0.125 + echo.damped * 0.8
      advance(echo)
      sum += delayed
    }

    for (const diffuser of diffusers) {
      const delayed = diffuser.values[diffuser.position]
      diffuser.values[diffuser.position] = sum + delayed * 0.5
      sum = delayed - sum
      advance(diffuser)
    }

    return sum
  })
}

function averageLevel(samples) {
  return Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length)
}

function peakLevel(channels) {
  return channels
    .flatMap((channel) => [...channel])
    .reduce((top, value) => Math.max(top, Math.abs(value)), 0)
}

function endFade(index) {
  const remaining = (SAMPLE_COUNT - 1 - index) / SAMPLE_RATE / END_FADE_SECONDS

  return remaining < 1 ? 0.5 - 0.5 * Math.cos(Math.PI * remaining) : 1
}

function renderChannels(sound) {
  const random = createRandom(sound.seed)
  const dry = new Float64Array(SAMPLE_COUNT)

  for (const strike of sound.strikes) {
    addStrike(dry, random, sound, strike)
  }

  if (sound.tremolo) {
    addTremolo(dry, sound.tremolo)
  }

  return [0, RIGHT_CHANNEL_SPREAD].map((spread) => {
    const echo = roomEcho(dry, spread)
    const echoGain = (sound.roomLevel * 2 * averageLevel(dry)) / averageLevel(echo)

    return dry.map((value, i) => (value + echo[i] * echoGain) * endFade(i))
  })
}

function encodeWav(channels, gain) {
  const random = createRandom(DITHER_SEED)
  const dataBytes = SAMPLE_COUNT * BYTES_PER_FRAME
  const bytes = Buffer.alloc(HEADER_BYTES + dataBytes)
  bytes.write('RIFF', 0)
  bytes.writeUInt32LE(HEADER_BYTES - 8 + dataBytes, 4)
  bytes.write('WAVEfmt ', 8)
  bytes.writeUInt32LE(16, 16)
  bytes.writeUInt16LE(1, 20)
  bytes.writeUInt16LE(CHANNEL_COUNT, 22)
  bytes.writeUInt32LE(SAMPLE_RATE, 24)
  bytes.writeUInt32LE(SAMPLE_RATE * BYTES_PER_FRAME, 28)
  bytes.writeUInt16LE(BYTES_PER_FRAME, 32)
  bytes.writeUInt16LE(16, 34)
  bytes.write('data', 36)
  bytes.writeUInt32LE(dataBytes, 40)

  for (let i = 0; i < SAMPLE_COUNT; i++) {
    for (const [channelIndex, channel] of channels.entries()) {
      const value = Math.round(channel[i] * gain * 32767 + random() - random())
      const offset = HEADER_BYTES + i * BYTES_PER_FRAME + channelIndex * 2
      bytes.writeInt16LE(Math.max(-32768, Math.min(32767, value)), offset)
    }
  }

  return bytes
}

for (const [name, sound] of Object.entries(CHIME_SOUNDS)) {
  const channels = renderChannels(sound)
  const gain = (REFERENCE_PEAK / peakLevel(channels)) * 10 ** (sound.gainDb / 20)
  writeFileSync(`${OUTPUT_DIR}/${name}.wav`, encodeWav(channels, gain))
}
