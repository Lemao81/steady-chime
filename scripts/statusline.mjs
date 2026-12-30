import { readFileSync } from 'node:fs'

const ESC = '\u001b'
const RESET = `${ESC}[0m`
const DIM = `${ESC}[2m`
const BAR_WIDTH = 20
const SEPARATOR = `${color256(250)} │ ${RESET}`
const PLACEHOLDER = `${DIM}–${RESET}`

const CONTEXT_COLORS = {
  low: `${ESC}[32m`,
  medium: `${ESC}[33m`,
  high: `${ESC}[31m`,
}

const RATE_LIMIT_COLORS = {
  low: color256(114),
  medium: color256(229),
  high: color256(210),
}

function color256(code) {
  return `${ESC}[38;5;${code}m`
}

function readSession() {
  try {
    return JSON.parse(readFileSync(0, 'utf8'))
  } catch {
    return {}
  }
}

function roundHalfToEven(value) {
  const floor = Math.floor(value)

  if (value - floor === 0.5) {
    return floor % 2 === 0 ? floor : floor + 1
  }

  return Math.round(value)
}

function pickColor(colors, percentage) {
  if (percentage >= 80) {
    return colors.high
  }

  return percentage >= 50 ? colors.medium : colors.low
}

function formatSize(size) {
  if (size >= 1_000_000) {
    return `${(size / 1_000_000).toFixed(1).replace('.0', '')}M`
  }

  if (size >= 1_000) {
    return `${(size / 1_000).toFixed(1).replace('.0', '')}k`
  }

  return String(size)
}

function renderModel(session) {
  const model = session.model?.display_name
  const effort = session.effort?.level
  const effortSuffix = effort ? ` (${effort})` : ''
  const coloredModel = model ? `${color256(223)}${model}${effortSuffix}${RESET}` : ''

  return [coloredModel, session.output_style?.name].filter(Boolean).join(' ')
}

function renderContext(session) {
  const usedPercentage = session.context_window?.used_percentage
  const size = session.context_window?.context_window_size

  if (usedPercentage == null) {
    return ''
  }

  const percentage = roundHalfToEven(usedPercentage)
  const color = pickColor(CONTEXT_COLORS, percentage)
  const filled = Math.max(0, Math.min(BAR_WIDTH, Math.floor((percentage * BAR_WIDTH) / 100)))
  const usedBar = `${color}${'▓'.repeat(filled)}${RESET}`
  const freeBar = `${DIM}${'░'.repeat(BAR_WIDTH - filled)}${RESET}`
  const sizeSuffix = size ? ` ${color256(248)}of ${formatSize(size)}${RESET}` : ''

  return `${usedBar}${freeBar}${color}${percentage}%${RESET}${sizeSuffix}`
}

function renderRateLimit(label, rateLimit) {
  const usedPercentage = rateLimit?.used_percentage

  if (usedPercentage == null) {
    return `${label}: ${PLACEHOLDER}`
  }

  const percentage = roundHalfToEven(usedPercentage)

  return `${label}: ${pickColor(RATE_LIMIT_COLORS, percentage)}${percentage}%${RESET}`
}

function renderCost(session) {
  const cost = session.cost?.total_cost_usd

  return cost ? `${color256(136)}$${cost.toFixed(2)}${RESET}` : PLACEHOLDER
}

function renderDirectory(session) {
  const directory = session.workspace?.current_dir

  return directory
    ? `${color256(253)}${directory
        .replace(/[\\/]+$/, '')
        .split(/[\\/]/)
        .at(-1)}${RESET}`
    : ''
}

const session = readSession()

// Example: Opus 5.6 (high) default │ ▓▓▓▓▓▓▓▓░░░░░░░░░░░░42% of 1M │ 5h: 8% │ 7d: 61% │ $1.23 │ my-project
const segments = [
  renderModel(session),
  renderContext(session),
  renderRateLimit('5h', session.rate_limits?.five_hour),
  renderRateLimit('7d', session.rate_limits?.seven_day),
  renderCost(session),
  renderDirectory(session),
]

console.log(segments.filter(Boolean).join(SEPARATOR))
