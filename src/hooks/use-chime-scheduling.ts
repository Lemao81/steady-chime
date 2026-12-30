import { useEffect } from 'react'
import { AppState } from 'react-native'
import { CHIME_VOLUME_STEP_DELAY_MS } from '@/constants'
import { useChimePermissions } from '@/hooks/use-chime-permissions'
import { useSettings } from '@/hooks/use-settings'
import { useStrings } from '@/hooks/use-strings'
import { useTimeFormat } from '@/hooks/use-time-format'
import { enforcePermissions } from '@/notifications/activation'
import { clearDeliveredChimes, configureForegroundChimes, syncChimes } from '@/notifications/chimes'
import { isChimeSyncDebounced } from '@/storage/settings'
import { createDebounce } from '@/utils/debounce'

const waitingSync = createDebounce(CHIME_VOLUME_STEP_DELAY_MS)

function onForeground(): void {
  void clearDeliveredChimes().catch(() => undefined)
  void enforcePermissions().catch(() => undefined)
}

export function useChimeScheduling(): void {
  const { settings } = useSettings()
  const permissions = useChimePermissions()
  const strings = useStrings()
  const formatTime = useTimeFormat()
  const exactAlarms = permissions?.exactAlarms

  useEffect(() => {
    configureForegroundChimes()
    onForeground()

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        onForeground()
      } else {
        waitingSync.flush()
      }
    })

    return () => subscription.remove()
  }, [])

  useEffect(() => {
    if (settings === null || exactAlarms === undefined) {
      return
    }

    waitingSync.run(() => {
      void syncChimes(settings, strings, formatTime).catch(() => undefined)
    })

    if (!isChimeSyncDebounced() || AppState.currentState !== 'active') {
      waitingSync.flush()
    }
  }, [settings, strings, formatTime, exactAlarms])
}
