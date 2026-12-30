package com.lemao81.steadychime.chimetray

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioManager

object OtherAudio {
  private val countedUsages = setOf(
    AudioAttributes.USAGE_MEDIA,
    AudioAttributes.USAGE_GAME,
    AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE,
    AudioAttributes.USAGE_ASSISTANT,
    AudioAttributes.USAGE_VOICE_COMMUNICATION,
  )

  fun isPlaying(context: Context): Boolean {
    val audioManager = context.getSystemService(AudioManager::class.java)

    if (audioManager.mode != AudioManager.MODE_NORMAL) {
      return true
    }

    val usages = audioManager.activePlaybackConfigurations.map { it.audioAttributes.usage }
    val alarms = usages.count { it == AudioAttributes.USAGE_ALARM }

    return alarms > ChimePlayer.playingAlarmSoundCount || usages.any(countedUsages::contains)
  }
}
