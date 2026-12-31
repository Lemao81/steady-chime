import { readdirSync, readFileSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, join, resolve } from 'node:path'

const USAGE = `Usage: node .claude/skills/my/session-log.mjs <command>
  turns --since <time>        the user's messages, commands, answers and interruptions
  errors --since <time>       failed tool calls, subagents included
                              (misses a failure in a chain whose last command succeeded)
  show <session> <from> <to>  messages and tool calls between two lines of one log
<time> is local: 2026-12-31 or "2026-12-31 19:30". turns and errors print <session>:<line>.`

const PROJECT_DIR = resolve(import.meta.dirname, '../../..')
const LOG_DIR = join(homedir(), '.claude/projects', PROJECT_DIR.replace(/[^a-zA-Z0-9]/g, '-'))
const MAX_TEXT_LENGTH = 1000
const MAX_INPUT_LENGTH = 400

function fail(message) {
  console.error(`${message}\n\n${USAGE}`)
  process.exit(1)
}

function parseSince(args) {
  const [flag, time = ''] = args
  const since = new Date(time.includes(':') ? time : `${time} 00:00`)

  if (flag !== '--since' || Number.isNaN(since.getTime())) {
    fail('Expected --since <time>.')
  }

  return since
}

function listLogs() {
  return readdirSync(LOG_DIR, { recursive: true })
    .filter((path) => path.endsWith('.jsonl'))
    .map((path) => ({
      path: join(LOG_DIR, path),
      session: basename(path).replace('agent-', '').slice(0, 8),
    }))
}

function parseLine(text, session, line) {
  try {
    return {
      ...JSON.parse(text.replaceAll('\0', '')),
      session,
      line,
    }
  } catch {
    console.error(`Skipped unreadable line ${session}:${line}`)

    return null
  }
}

function readEntries({ path, session }) {
  return readFileSync(path, 'utf8')
    .split('\n')
    .map((text, i) => (text === '' ? null : parseLine(text, session, i + 1)))
    .filter((entry) => entry !== null)
}

function readEntriesSince(since) {
  return listLogs()
    .filter(({ path }) => statSync(path).mtime >= since)
    .flatMap(readEntries)
    .filter(({ timestamp }) => new Date(timestamp) >= since)
    .sort((first, second) => first.timestamp.localeCompare(second.timestamp))
}

function toBlocks(content) {
  return typeof content === 'string' ? [{ type: 'text', text: content }] : (content ?? [])
}

function toText(content) {
  return toBlocks(content)
    .map((block) => block.text ?? `[${block.type}]`)
    .join('\n')
}

function shorten(text, maxLength) {
  if (text.length <= maxLength) {
    return text
  }

  const half = maxLength / 2

  return `${text.slice(0, half)} […${text.length - maxLength} characters…] ${text.slice(-half)}`
}

function findToolCalls(entries) {
  const blocks = entries
    .filter(({ type }) => type === 'assistant')
    .flatMap(({ message }) => toBlocks(message.content))

  return new Map(blocks.filter(({ type }) => type === 'tool_use').map((block) => [block.id, block]))
}

function describeCall(call) {
  return call
    ? `${call.name} ${shorten(JSON.stringify(call.input), MAX_INPUT_LENGTH)}`
    : 'Tool call'
}

function readCommand(text) {
  const name = text.match(/<command-name>(.*?)<\/command-name>/s)?.[1]
  const args = text.match(/<command-args>(.*?)<\/command-args>/s)?.[1] ?? ''

  return name && `${name} ${args}`.trim()
}

function readTurn(entry, toolCalls) {
  const { attachment, message, origin, type } = entry

  if (attachment?.type === 'queued_command' && attachment.origin?.kind === 'human') {
    return toText(attachment.prompt)
  }

  if (type !== 'user') {
    return null
  }

  const blocks = toBlocks(message.content)
  const answer = blocks.find(({ tool_use_id: id }) => toolCalls.get(id)?.name === 'AskUserQuestion')

  if (answer) {
    return toText(answer.content)
  }

  const text = toText(message.content)
  const isTyped = origin?.kind === 'human' || text.startsWith('[Request interrupted')

  return readCommand(text) ?? (isTyped ? text : null)
}

function print({ timestamp, session, line }, text) {
  const time = new Date(timestamp).toLocaleString('sv-SE').slice(0, 16)
  console.log(`${time} ${session}:${line} ${text}`)
}

function printTurns(args) {
  const entries = readEntriesSince(parseSince(args))
  const toolCalls = findToolCalls(entries)

  for (const entry of entries) {
    const turn = readTurn(entry, toolCalls)

    if (turn) {
      print(entry, shorten(turn, MAX_TEXT_LENGTH))
    }
  }
}

function printErrors(args) {
  const entries = readEntriesSince(parseSince(args))
  const toolCalls = findToolCalls(entries)

  for (const entry of entries.filter(({ type }) => type === 'user')) {
    for (const block of toBlocks(entry.message.content).filter((result) => result.is_error)) {
      const call = describeCall(toolCalls.get(block.tool_use_id))
      print(entry, `${call}\n${shorten(toText(block.content), MAX_TEXT_LENGTH)}\n`)
    }
  }
}

function describeBlock(type, block) {
  switch (block.type) {
    case 'text':
      return `${type}: ${shorten(block.text, MAX_TEXT_LENGTH)}`
    case 'tool_use':
      return `call: ${describeCall(block)}`
    case 'tool_result':
      return `result: ${shorten(toText(block.content), MAX_TEXT_LENGTH)}`
    default:
      return null
  }
}

function printExcerpt([session, from, to]) {
  const log = listLogs().find((candidate) => candidate.session === session?.slice(0, 8))

  if (!log || !(Number(from) <= Number(to))) {
    fail('Expected a known <session> and two line numbers.')
  }

  const entries = readEntries(log).filter(
    ({ line, type }) =>
      ['user', 'assistant'].includes(type) && line >= Number(from) && line <= Number(to),
  )

  for (const entry of entries) {
    for (const block of toBlocks(entry.message.content)) {
      const text = describeBlock(entry.type, block)

      if (text) {
        print(entry, text)
      }
    }
  }
}

const COMMANDS = {
  turns: printTurns,
  errors: printErrors,
  show: printExcerpt,
}

const [name, ...args] = process.argv.slice(2)

if (!Object.hasOwn(COMMANDS, name ?? '')) {
  fail('Expected a command.')
}

COMMANDS[name](args)
