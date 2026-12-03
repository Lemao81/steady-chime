package com.lemao81.steadychime.chimetray

import android.content.Context
import android.media.AudioAttributes
import android.media.MediaPlayer
import expo.modules.notifications.notifications.SoundResolver
import java.util.Collections

object ChimePlayer {
  private val playing: MutableSet<MediaPlayer> = Collections.synchronizedSet(mutableSetOf())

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
    val player = MediaPlayer()
    playing.add(player)

    try {
      player.setAudioAttributes(alarmAttributes)
      player.setDataSource(context, uri)
      player.setVolume(share, share)
      player.setOnCompletionListener(::release)
      player.setOnErrorListener { failed, _, _ ->
        release(failed)
        true
      }
      player.prepare()
      player.start()
    } catch (e: Exception) {
      release(player)
    }
  }

  private fun release(player: MediaPlayer) {
    playing.remove(player)
    player.release()
  }
}
