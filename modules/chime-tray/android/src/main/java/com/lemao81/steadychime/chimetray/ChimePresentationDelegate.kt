package com.lemao81.steadychime.chimetray

import android.content.Context
import expo.modules.notifications.notifications.model.Notification
import expo.modules.notifications.notifications.model.NotificationBehaviorRecord
import expo.modules.notifications.service.delegates.ExpoPresentationDelegate

class ChimePresentationDelegate(context: Context) : ExpoPresentationDelegate(context) {
  override fun presentNotification(notification: Notification, behavior: NotificationBehaviorRecord?) {
    super.presentNotification(notification, behavior)

    if (behavior?.shouldPlaySound == false) {
      return
    }

    val data = notification.notificationRequest.content.body ?: return

    ChimePlayer.play(context, data.optString(CHIME_SOUND_FILE_KEY), data.optInt(CHIME_VOLUME_KEY))
  }

  override suspend fun createNotification(
    notification: Notification,
    notificationBehavior: NotificationBehaviorRecord?,
  ): android.app.Notification {
    val built = super.createNotification(notification, notificationBehavior)
    val data = notification.notificationRequest.content.body
    val timeoutAfterMs = data?.optLong(TIMEOUT_AFTER_MS_KEY) ?: 0

    if (timeoutAfterMs <= 0) {
      return built
    }

    return android.app.Notification.Builder.recoverBuilder(context, built)
      .setTimeoutAfter(timeoutAfterMs)
      .build()
  }

  private companion object {
    const val TIMEOUT_AFTER_MS_KEY = "timeoutAfterMs"
    const val CHIME_SOUND_FILE_KEY = "chimeSoundFile"
    const val CHIME_VOLUME_KEY = "chimeVolume"
  }
}
