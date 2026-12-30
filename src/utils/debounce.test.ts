import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { createDebounce } from './debounce'

describe('createDebounce', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test('quick calls run only the last one after the delay', () => {
    const ran: string[] = []
    const debounce = createDebounce(500)

    debounce.run(() => ran.push('first'))
    vi.advanceTimersByTime(300)
    debounce.run(() => ran.push('second'))
    vi.advanceTimersByTime(499)
    expect(ran).toEqual([])

    vi.advanceTimersByTime(1)
    expect(ran).toEqual(['second'])
  })

  test('calls further apart each run', () => {
    const ran: string[] = []
    const debounce = createDebounce(500)

    debounce.run(() => ran.push('first'))
    vi.advanceTimersByTime(500)
    debounce.run(() => ran.push('second'))
    vi.advanceTimersByTime(500)

    expect(ran).toEqual(['first', 'second'])
  })

  test('a cancelled call never runs', () => {
    const ran: string[] = []
    const debounce = createDebounce(500)

    debounce.run(() => ran.push('cancelled'))
    debounce.cancel()
    debounce.flush()
    vi.advanceTimersByTime(500)

    expect(ran).toEqual([])
  })

  test('a flushed call runs once, immediately', () => {
    const ran: string[] = []
    const debounce = createDebounce(500)

    debounce.run(() => ran.push('flushed'))
    debounce.flush()
    expect(ran).toEqual(['flushed'])

    vi.advanceTimersByTime(500)
    expect(ran).toEqual(['flushed'])
  })

  test('a flush with nothing waiting does nothing', () => {
    const ran: string[] = []
    const debounce = createDebounce(500)

    debounce.flush()
    debounce.run(() => ran.push('done'))
    vi.advanceTimersByTime(500)
    debounce.flush()

    expect(ran).toEqual(['done'])
  })
})
