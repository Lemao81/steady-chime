package com.lemao81.steadychime.chimetray

import android.content.pm.ApplicationInfo
import android.media.AudioAttributes
import android.media.AudioManager
import android.os.Bundle
import expo.modules.notifications.notifications.presentation.builders.ExpoNotificationBuilder
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.shadows.ShadowLooper
import org.robolectric.shadows.ShadowMediaPlayer
import java.util.concurrent.TimeUnit

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [35])
class ChimePlaybackServiceTest {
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
  fun `shows the configured notification icon`() {
    installedApp().metaData = Bundle().apply {
      putInt(ExpoNotificationBuilder.META_DATA_DEFAULT_ICON_KEY, NOTIFICATION_ICON)
    }

    assertEquals(NOTIFICATION_ICON, shownIcon())
  }

  @Test
  fun `shows the app icon without a configured notification icon`() {
    installedApp().metaData = Bundle()

    assertEquals(APP_ICON, shownIcon())
  }

  @Test
  fun `shows the app icon without any app metadata`() {
    installedApp().metaData = null

    assertEquals(APP_ICON, shownIcon())
  }

  @Test
  fun `plays at the alarm volume as an alarm sound`() {
    playByService(VolumeReference.ALARM)

    assertPlayed(AudioAttributes.USAGE_ALARM)
  }

  @Test
  fun `plays at the notification volume as a notification sound`() {
    playByService(VolumeReference.NOTIFICATION)

    assertPlayed(AudioAttributes.USAGE_NOTIFICATION)
  }

  private fun installedApp(): ApplicationInfo {
    application.applicationInfo.icon = APP_ICON

    return shadowOf(application.packageManager)
      .getInternalMutablePackageInfo(application.packageName)
      .applicationInfo!!
  }

  private fun shownIcon(): Int =
    shadowOf(playByService(VolumeReference.ALARM)).lastForegroundNotification.smallIcon.resId

  private fun playByService(volumeReference: VolumeReference): ChimePlaybackService {
    ChimePlaybackService.start(application, "chime.wav", VOLUME, volumeReference, "Playing Chime")
    val intent = shadowOf(application).nextStartedService

    return Robolectric.buildService(ChimePlaybackService::class.java, intent)
      .create()
      .startCommand(0, 1)
      .get()
  }

  private fun assertPlayed(usage: Int) {
    val player = players.single()
    val requestedFocus = audioManager.lastAudioFocusRequest.audioFocusRequest

    assertEquals("usage of the playback", usage, player.audioAttributes.usage)
    assertEquals("usage of the focus", usage, requestedFocus.audioAttributes.usage)
    assertEquals("volume", VOLUME / 100f, player.leftVolume)
  }

  private companion object {
    const val CHIME_DURATION_MS = 1000
    const val VOLUME = 50
    const val APP_ICON = android.R.drawable.sym_def_app_icon
    const val NOTIFICATION_ICON = android.R.drawable.ic_popup_reminder
  }
}
