package com.lemao81.steadychime.chimetray

import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.media.AudioManager

enum class ChimeOutput {
  NONE,
  VIBRATION,
  SOUND;

  companion object {
    fun forPhoneState(context: Context, channelId: String?): ChimeOutput {
      val notificationManager = context.getSystemService(NotificationManager::class.java)
      val audioManager = context.getSystemService(AudioManager::class.java)
      val channel = channelId?.let(notificationManager::getNotificationChannel)
      val channelAlerts = (channel?.importance ?: NotificationManager.IMPORTANCE_DEFAULT) >= NotificationManager.IMPORTANCE_DEFAULT
      val notificationAlerts = notificationManager.areNotificationsEnabled() && channelAlerts

      return when {
        !notificationAlerts -> NONE
        audioManager.mode != AudioManager.MODE_NORMAL -> NONE
        silencedByDoNotDisturb(notificationManager.currentInterruptionFilter, channel) -> NONE
        audioManager.ringerMode == AudioManager.RINGER_MODE_SILENT -> NONE
        audioManager.ringerMode == AudioManager.RINGER_MODE_VIBRATE -> if (channel?.shouldVibrate() == true) NONE else VIBRATION
        else -> SOUND
      }
    }

    private fun silencedByDoNotDisturb(interruptionFilter: Int, channel: NotificationChannel?): Boolean =
      when (interruptionFilter) {
        NotificationManager.INTERRUPTION_FILTER_ALL -> false
        NotificationManager.INTERRUPTION_FILTER_PRIORITY -> channel?.canBypassDnd() != true
        else -> true
      }
  }
}
