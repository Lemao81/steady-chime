package com.lemao81.steadychime.chimetray

import android.app.NotificationManager
import android.content.Context
import android.media.AudioAttributes
import android.media.AudioManager

enum class VolumeReference(val value: String, usage: Int) {
  ALARM("alarm", AudioAttributes.USAGE_ALARM),
  NOTIFICATION("notification", AudioAttributes.USAGE_NOTIFICATION);

  val audioAttributes: AudioAttributes = AudioAttributes.Builder()
    .setUsage(usage)
    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
    .build()

  fun isMuted(context: Context): Boolean =
    isMutedByDoNotDisturb(context) || (this == NOTIFICATION && notificationVolume(context) == 0)

  fun isMutedByDoNotDisturb(context: Context): Boolean =
    this == NOTIFICATION &&
      context.getSystemService(NotificationManager::class.java).currentInterruptionFilter !=
      NotificationManager.INTERRUPTION_FILTER_ALL

  private fun notificationVolume(context: Context): Int =
    context.getSystemService(AudioManager::class.java).getStreamVolume(AudioManager.STREAM_NOTIFICATION)

  companion object {
    fun from(value: String?): VolumeReference = entries.find { it.value == value } ?: ALARM
  }
}
