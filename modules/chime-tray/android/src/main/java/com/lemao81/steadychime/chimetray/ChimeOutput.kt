package com.lemao81.steadychime.chimetray

import android.app.NotificationManager
import android.content.Context
import android.media.AudioManager
import androidx.core.app.NotificationManagerCompat

enum class ChimeOutput {
  NONE,
  VIBRATION,
  SOUND;

  companion object {
    fun forPhoneState(context: Context, channelId: String?): ChimeOutput {
      val notificationManager = context.getSystemService(NotificationManager::class.java)
      val audioManager = context.getSystemService(AudioManager::class.java)
      val channel = channelId?.let(notificationManager::getNotificationChannel)
      val notificationShown = NotificationManagerCompat.from(context).areNotificationsEnabled() &&
        channel?.importance != NotificationManager.IMPORTANCE_NONE

      return when {
        !notificationShown -> NONE
        audioManager.mode != AudioManager.MODE_NORMAL -> NONE
        notificationManager.currentInterruptionFilter != NotificationManager.INTERRUPTION_FILTER_ALL -> NONE
        audioManager.ringerMode == AudioManager.RINGER_MODE_SILENT -> NONE
        audioManager.ringerMode == AudioManager.RINGER_MODE_VIBRATE -> if (channel?.shouldVibrate() == true) NONE else VIBRATION
        else -> SOUND
      }
    }
  }
}
