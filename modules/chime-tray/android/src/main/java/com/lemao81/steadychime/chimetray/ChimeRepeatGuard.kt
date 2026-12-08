package com.lemao81.steadychime.chimetray

import android.content.Context
import expo.modules.notifications.notifications.model.Notification
import expo.modules.notifications.notifications.triggers.DailyTrigger

object ChimeRepeatGuard {
  private const val PREFERENCES_NAME = "chime-tray.repeat-guard"
  private const val REPEAT_WINDOW_MS = 10 * 60 * 1000L

  @Synchronized
  fun isRepeat(context: Context, notification: Notification): Boolean {
    val request = notification.notificationRequest

    if (request.trigger !is DailyTrigger) {
      return false
    }

    val preferences = context.getSharedPreferences(PREFERENCES_NAME, Context.MODE_PRIVATE)
    val now = System.currentTimeMillis()
    val sinceLast = now - preferences.getLong(request.identifier, 0L)

    if (sinceLast in 0 until REPEAT_WINDOW_MS) {
      return true
    }

    preferences.edit().putLong(request.identifier, now).commit()

    return false
  }
}
