package com.lemao81.steadychime.chimetray

import android.content.pm.ApplicationInfo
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

  private fun installedApp(): ApplicationInfo {
    application.applicationInfo.icon = APP_ICON

    return shadowOf(application.packageManager)
      .getInternalMutablePackageInfo(application.packageName)
      .applicationInfo!!
  }

  private fun shownIcon(): Int {
    ChimePlaybackService.start(application, "chime.wav", 50, "Playing Chime")
    val intent = shadowOf(application).nextStartedService
    val service = Robolectric.buildService(ChimePlaybackService::class.java, intent)
      .create()
      .startCommand(0, 1)
      .get()

    return shadowOf(service).lastForegroundNotification.smallIcon.resId
  }

  private companion object {
    const val CHIME_DURATION_MS = 1000
    const val APP_ICON = android.R.drawable.sym_def_app_icon
    const val NOTIFICATION_ICON = android.R.drawable.ic_popup_reminder
  }
}
