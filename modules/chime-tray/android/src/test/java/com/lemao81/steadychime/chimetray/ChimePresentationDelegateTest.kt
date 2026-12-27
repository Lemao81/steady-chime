package com.lemao81.steadychime.chimetray

import android.content.ComponentName
import android.content.Context
import android.content.ContextWrapper
import android.content.Intent
import android.media.AudioAttributes
import android.media.AudioManager
import expo.modules.notifications.notifications.model.Notification
import expo.modules.notifications.notifications.model.NotificationContent
import expo.modules.notifications.notifications.model.NotificationRequest
import expo.modules.notifications.notifications.triggers.ChannelAwareTrigger
import org.json.JSONObject
import org.junit.After
import org.junit.Assert.assertEquals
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
class ChimePresentationDelegateTest {
  private val application = RuntimeEnvironment.getApplication()
  private val audioManager = shadowOf(application.getSystemService(AudioManager::class.java))

  @Before
  fun provideSound() {
    ShadowMediaPlayer.setMediaInfoProvider { ShadowMediaPlayer.MediaInfo(CHIME_DURATION_MS, 0) }
  }

  @After
  fun endChimes() {
    ShadowLooper.idleMainLooper(CHIME_DURATION_MS.toLong(), TimeUnit.MILLISECONDS)
    assertEquals(0, ChimePlayer.playingCount)
  }

  @Test
  fun `plays directly when Android grants the focus`() {
    playOtherAudio()

    presentChime()

    assertPlayed(directly = 1, byService = 0)
  }

  @Test
  fun `plays directly when Android refuses the focus without Other Audio`() {
    refuseFocus()

    presentChime()

    assertPlayed(directly = 1, byService = 0)
  }

  @Test
  fun `plays by the service when Android refuses the focus during Other Audio`() {
    refuseFocus()
    playOtherAudio()

    presentChime()

    assertPlayed(directly = 0, byService = 1)
  }

  @Test
  fun `plays directly when Android refuses the service with an exception`() {
    refuseFocus()
    playOtherAudio()

    presentChime(contextStartingService { throw IllegalStateException("refused") })

    assertPlayed(directly = 1, byService = 0)
  }

  @Test
  fun `plays directly when Android refuses the service silently`() {
    refuseFocus()
    playOtherAudio()

    presentChime(contextStartingService { null })

    assertPlayed(directly = 1, byService = 0)
  }

  @Test
  fun `skips the Chime during Other Audio when it is switched off`() {
    playOtherAudio()

    presentChime(chimeDuringOtherAudio = false)

    assertPlayed(directly = 0, byService = 0)
  }

  @Test
  fun `plays without Other Audio when Chimes during it are switched off`() {
    presentChime(chimeDuringOtherAudio = false)

    assertPlayed(directly = 1, byService = 0)
  }

  private fun refuseFocus() {
    audioManager.setNextFocusRequestResponse(AudioManager.AUDIOFOCUS_REQUEST_FAILED)
  }

  private fun playOtherAudio() {
    audioManager.setActivePlaybackConfigurationsFor(
      listOf(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).build()),
    )
  }

  private fun contextStartingService(start: () -> ComponentName?): Context =
    object : ContextWrapper(application) {
      override fun startForegroundService(service: Intent): ComponentName? = start()
    }

  private fun presentChime(context: Context = application, chimeDuringOtherAudio: Boolean = true) {
    val data = JSONObject()
      .put("chimeSoundFile", "chime.wav")
      .put("chimeVolume", 50)
      .put("chimeDuringOtherAudio", chimeDuringOtherAudio)
      .put("playingChimeText", "Playing Chime")
    val content = NotificationContent.Builder().setTitle("Chime").setBody(data).build()
    val request = NotificationRequest("chime", content, ChannelAwareTrigger(null))

    ChimePresentationDelegate(context).presentNotification(Notification(request), null)
  }

  private fun assertPlayed(directly: Int, byService: Int) {
    val startedServices = generateSequence { shadowOf(application).nextStartedService }
      .count { it.component?.className == ChimePlaybackService::class.java.name }

    assertEquals("played directly", directly, ChimePlayer.playingCount)
    assertEquals("played by the service", byService, startedServices)
  }

  private companion object {
    const val CHIME_DURATION_MS = 1000
  }
}
