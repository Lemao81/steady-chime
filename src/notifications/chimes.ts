import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'
import {
  APP_NAME,
  CHIME_IDENTIFIER_PREFIX,
  CHIME_SOUND_FILES,
  CHIME_TIMEOUT_MS,
  CHIME_VIBRATION_PATTERN,
} from '@/constants'
import { chimeSlots } from '@/domain/chime-schedule'
import type { Settings, Strings } from '@/types'

const syncListeners = new Set<() => void>()

let pending: Promise<void> = Promise.resolve()

function chimeChannelId(vibrate: boolean): string {
  return vibrate ? 'chime-vibrate' : 'chime'
}

export async function ensureChimeChannel(settings: Settings, strings: Strings): Promise<string> {
  const channelId = chimeChannelId(settings.vibrateWithSound)

  await Notifications.setNotificationChannelAsync(channelId, {
    name: settings.vibrateWithSound
      ? `${APP_NAME} · ${strings.settings.vibrateWithSound}`
      : APP_NAME,
    importance: Notifications.AndroidImportance.DEFAULT,
    sound: null,
    enableVibrate: settings.vibrateWithSound,
    vibrationPattern: settings.vibrateWithSound ? CHIME_VIBRATION_PATTERN : null,
  })

  return channelId
}

export function chimeContent(
  settings: Settings,
  strings: Strings,
  time: number,
  formatTime: (time: number) => string,
): Notifications.NotificationContentInput {
  return {
    title: `${APP_NAME} · ${formatTime(time)}`,
    sound: CHIME_SOUND_FILES[settings.chimeSound],
    data: {
      timeoutAfterMs: CHIME_TIMEOUT_MS,
      chimeSoundFile: CHIME_SOUND_FILES[settings.chimeSound],
      chimeVolume: settings.chimeVolume,
      volumeReference: settings.volumeReference,
      chimeDuringOtherAudio: settings.chimeDuringOtherAudio,
      playingChimeText: strings.notifications.playingChime,
      chimeVibrationPattern: CHIME_VIBRATION_PATTERN,
      vibrateInVibrateMode: settings.vibrateInVibrateMode,
    },
  }
}

async function applyChimes(
  settings: Settings,
  strings: Strings,
  formatTime: (time: number) => string,
): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync()

  if (settings.activityState === 'paused') {
    return
  }

  const channelId =
    Platform.OS === 'android' ? await ensureChimeChannel(settings, strings) : undefined

  const slots = chimeSlots(settings.activeWindow, settings.interval)

  await Promise.all(
    slots.map((slot) =>
      Notifications.scheduleNotificationAsync({
        identifier: `${CHIME_IDENTIFIER_PREFIX}${slot}`,
        content: chimeContent(settings, strings, slot, formatTime),
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          channelId,
          hour: Math.floor(slot / 60),
          minute: slot % 60,
        },
      }),
    ),
  )
}

export function syncChimes(
  settings: Settings,
  strings: Strings,
  formatTime: (time: number) => string,
): Promise<void> {
  pending = pending
    .catch(() => undefined)
    .then(() => applyChimes(settings, strings, formatTime))
    .finally(notifyChimeSync)

  return pending
}

function notifyChimeSync(): void {
  for (const listener of syncListeners) {
    listener()
  }
}

export function subscribeToChimeSync(listener: () => void): () => void {
  syncListeners.add(listener)

  return () => {
    syncListeners.delete(listener)
  }
}

export function configureForegroundChimes(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldShowBanner: false,
      shouldShowList: true,
      shouldSetBadge: false,
    }),
  })
}

export function clearDeliveredChimes(): Promise<void> {
  return Notifications.dismissAllNotificationsAsync()
}
