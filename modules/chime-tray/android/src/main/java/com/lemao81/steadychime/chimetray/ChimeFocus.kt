package com.lemao81.steadychime.chimetray

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager

class ChimeFocus private constructor(
  private val audioManager: AudioManager,
  private val request: AudioFocusRequest,
) {
  fun abandon() {
    audioManager.abandonAudioFocusRequest(request)
  }

  private class OwnFocusListener : AudioManager.OnAudioFocusChangeListener {
    override fun onAudioFocusChange(focusChange: Int) = Unit
  }

  companion object {
    val alarmAttributes: AudioAttributes = AudioAttributes.Builder()
      .setUsage(AudioAttributes.USAGE_ALARM)
      .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
      .build()

    fun request(context: Context): ChimeFocus? {
      val audioManager = context.getSystemService(AudioManager::class.java)
      val request = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
        .setAudioAttributes(alarmAttributes)
        .setOnAudioFocusChangeListener(OwnFocusListener())
        .build()
      val granted = audioManager.requestAudioFocus(request) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED

      return if (granted) ChimeFocus(audioManager, request) else null
    }
  }
}
