package com.lemao81.steadychime.chimetray

import android.app.Application
import android.media.AudioManager
import org.junit.Assert.assertEquals
import org.junit.rules.ExternalResource
import org.robolectric.RuntimeEnvironment
import org.robolectric.Shadows.shadowOf
import org.robolectric.shadows.ShadowLooper
import org.robolectric.shadows.ShadowMediaPlayer
import java.util.concurrent.TimeUnit

const val SOUND_FILE = "chime.wav"
const val VOLUME = 50

private const val SOUND_DURATION_MS = 1000
private const val NOTIFICATION_VOLUME = 5

class ChimeSoundRule : ExternalResource() {
  val players = mutableListOf<ShadowMediaPlayer>()

  private val application: Application = RuntimeEnvironment.getApplication()
  private val phoneAudio = application.getSystemService(AudioManager::class.java)

  override fun before() {
    ShadowMediaPlayer.setMediaInfoProvider { ShadowMediaPlayer.MediaInfo(SOUND_DURATION_MS, 0) }
    ShadowMediaPlayer.setCreateListener { _, player -> players.add(player) }
    phoneAudio.setStreamVolume(AudioManager.STREAM_NOTIFICATION, NOTIFICATION_VOLUME, 0)
  }

  override fun after() {
    waitForEnd()
    assertEquals("sounds still playing", 0, ChimePlayer.playingCount)
  }

  fun waitForEnd() {
    ShadowLooper.idleMainLooper(SOUND_DURATION_MS.toLong(), TimeUnit.MILLISECONDS)
  }

  fun assertPlayedAs(usage: Int) {
    val player = players.single()
    val requestedFocus = shadowOf(phoneAudio).lastAudioFocusRequest.audioFocusRequest

    assertEquals("usage of the playback", usage, player.audioAttributes.usage)
    assertEquals("usage of the focus", usage, requestedFocus.audioAttributes.usage)
    assertEquals("volume", VOLUME / 100f, player.leftVolume)
  }
}
