type Debounce = {
  run: (callback: () => void) => void
  cancel: () => void
  flush: () => void
}

export function createDebounce(delayMs: number): Debounce {
  let waiting: (() => void) | null = null
  let timer: ReturnType<typeof setTimeout> | undefined

  function cancel(): void {
    clearTimeout(timer)
    waiting = null
  }

  function flush(): void {
    const callback = waiting

    cancel()
    callback?.()
  }

  function run(callback: () => void): void {
    cancel()
    waiting = callback
    timer = setTimeout(flush, delayMs)
  }

  return {
    run,
    cancel,
    flush,
  }
}
