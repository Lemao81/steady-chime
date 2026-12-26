package com.lemao81.steadychime.chimetray

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.MediaPlayer
import expo.modules.notifications.notifications.SoundResolver
import java.util.concurrent.ConcurrentHashMap

object ChimePlayer {
  private val playing = ConcurrentHashMap<MediaPlayer, AudioFocusRequest>()

  val playingCount: Int
    get() = playing.size

  private val alarmAttributes: AudioAttributes = AudioAttributes.Builder()
    .setUsage(AudioAttributes.USAGE_ALARM)
    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
    .build()

  fun play(context: Context, soundFile: String, volume: Int) {
    val resolver = SoundResolver(context)

    if (!resolver.resourceExists(soundFile)) {
      return
    }

    val uri = resolver.resolve(soundFile) ?: return
    val share = volume.coerceIn(0, 100) / 100f
    val audioManager = context.getSystemService(AudioManager::class.java)
    val focusRequest = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
      .setAudioAttributes(alarmAttributes)
      .build()
    val player = MediaPlayer()
    playing[player] = focusRequest

    try {
      player.setAudioAttributes(alarmAttributes)
      player.setDataSource(context, uri)
      player.setVolume(share, share)
      player.setOnCompletionListener { release(audioManager, it) }
      player.setOnErrorListener { failed, _, _ ->
        release(audioManager, failed)
        true
      }
      player.prepare()
      audioManager.requestAudioFocus(focusRequest)
      player.start()
    } catch (e: Exception) {
      release(audioManager, player)
    }
  }

  private fun release(audioManager: AudioManager, player: MediaPlayer) {
    playing.remove(player)?.let(audioManager::abandonAudioFocusRequest)
    player.release()
  }
}
