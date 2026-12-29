package com.lemao81.steadychime.chimetray

import android.content.Context
import android.media.MediaPlayer
import android.net.Uri
import expo.modules.notifications.notifications.SoundResolver
import java.util.concurrent.ConcurrentHashMap

object ChimePlayer {
  private val playing: MutableSet<MediaPlayer> = ConcurrentHashMap.newKeySet()
  private var stopPreview: () -> Unit = {}

  val playingCount: Int
    get() = playing.size

  @Synchronized
  fun preview(context: Context, soundFile: String, volume: Int) {
    stopPreview()
    stopPreview = play(context, soundFile, volume)
  }

  fun play(
    context: Context,
    soundFile: String,
    volume: Int,
    focus: ChimeFocus? = ChimeFocus.request(context),
    onEnd: () -> Unit = {},
  ): () -> Unit {
    val share = volume.coerceIn(0, 100) / 100f
    val player = MediaPlayer()
    playing.add(player)

    fun end() {
      if (playing.remove(player)) {
        player.release()
        focus?.abandon()
        onEnd()
      }
    }

    try {
      player.setAudioAttributes(ChimeFocus.alarmAttributes)
      player.setDataSource(context, requireNotNull(soundUri(context, soundFile)))
      player.setVolume(share, share)
      player.setOnCompletionListener { end() }
      player.setOnErrorListener { _, _, _ ->
        end()
        true
      }
      player.prepare()
      player.start()
    } catch (e: Exception) {
      end()
    }

    return ::end
  }

  private fun soundUri(context: Context, soundFile: String): Uri? {
    val resolver = SoundResolver(context)

    return if (resolver.resourceExists(soundFile)) resolver.resolve(soundFile) else null
  }
}
