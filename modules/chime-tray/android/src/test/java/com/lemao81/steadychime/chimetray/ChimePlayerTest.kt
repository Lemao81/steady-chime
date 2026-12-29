package com.lemao81.steadychime.chimetray

import android.media.AudioFocusRequest
import android.media.AudioManager
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotSame
import org.junit.Assert.assertNull
import org.junit.Assert.assertSame
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.shadows.ShadowLooper
import org.robolectric.shadows.ShadowMediaPlayer
import java.util.concurrent.TimeUnit

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [35])
class ChimePlayerTest {
  private val application = RuntimeEnvironment.getApplication()
  private val audioManager = shadowOf(application.getSystemService(AudioManager::class.java))
  private val players = mutableListOf<ShadowMediaPlayer>()

  @Before
  fun provideSound() {
    ShadowMediaPlayer.setMediaInfoProvider { ShadowMediaPlayer.MediaInfo(CHIME_DURATION_MS, 0) }
    ShadowMediaPlayer.setCreateListener { _, player -> players.add(player) }
  }

  @After
  fun endChimes() {
    ShadowLooper.idleMainLooper(CHIME_DURATION_MS.toLong(), TimeUnit.MILLISECONDS)
    assertEquals(0, ChimePlayer.playingCount)
  }

  @Test
  fun `a second preview stops the first`() {
    preview()
    preview()

    assertEquals(listOf(ShadowMediaPlayer.State.END, ShadowMediaPlayer.State.STARTED), playerStates())
  }

  @Test
  fun `a second preview gives back the focus of the first and keeps its own`() {
    preview()
    val firstFocus = requestedFocus()

    preview()

    assertNotSame(firstFocus, requestedFocus())
    assertSame(firstFocus, audioManager.lastAbandonedAudioFocusRequest)
  }

  @Test
  fun `a preview does not stop a playing Chime`() {
    ChimePlayer.play(application, SOUND_FILE, VOLUME)

    preview()
    preview()

    assertEquals(
      listOf(ShadowMediaPlayer.State.STARTED, ShadowMediaPlayer.State.END, ShadowMediaPlayer.State.STARTED),
      playerStates(),
    )
  }

  @Test
  fun `a preview plays after the previous one has ended`() {
    preview()
    ShadowLooper.idleMainLooper(CHIME_DURATION_MS.toLong(), TimeUnit.MILLISECONDS)

    preview()

    assertEquals(listOf(ShadowMediaPlayer.State.END, ShadowMediaPlayer.State.STARTED), playerStates())
  }

  @Test
  fun `a single preview keeps its focus while it plays`() {
    preview()

    assertNull(audioManager.lastAbandonedAudioFocusRequest)
  }

  @Test
  fun `a preview and a playing Chime have different focus listeners`() {
    ChimePlayer.play(application, SOUND_FILE, VOLUME)
    val chimeListener = audioManager.lastAudioFocusRequest.listener

    preview()

    assertNotSame(chimeListener, audioManager.lastAudioFocusRequest.listener)
  }

  private fun preview() {
    ChimePlayer.preview(application, SOUND_FILE, VOLUME)
  }

  private fun requestedFocus(): AudioFocusRequest = audioManager.lastAudioFocusRequest.audioFocusRequest

  private fun playerStates(): List<ShadowMediaPlayer.State> = players.map { it.state }

  private companion object {
    const val CHIME_DURATION_MS = 1000
    const val SOUND_FILE = "chime.wav"
    const val VOLUME = 50
  }
}
