package com.lemao81.steadychime.chimetray

import android.media.AudioAttributes

enum class VolumeReference(val value: String, usage: Int) {
  ALARM("alarm", AudioAttributes.USAGE_ALARM),
  NOTIFICATION("notification", AudioAttributes.USAGE_NOTIFICATION);

  val audioAttributes: AudioAttributes = AudioAttributes.Builder()
    .setUsage(usage)
    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
    .build()

  companion object {
    fun from(value: String?): VolumeReference = entries.find { it.value == value } ?: ALARM
  }
}
