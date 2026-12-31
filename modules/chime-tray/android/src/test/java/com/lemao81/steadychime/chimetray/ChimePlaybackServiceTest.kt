package com.lemao81.steadychime.chimetray

import android.content.pm.ApplicationInfo
import android.media.AudioAttributes
import android.os.Bundle
import expo.modules.notifications.notifications.presentation.builders.ExpoNotificationBuilder
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [35])
class ChimePlaybackServiceTest {
  @get:Rule
  val chimeSounds = ChimeSoundRule()

  private val application = RuntimeEnvironment.getApplication()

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

    chimeSounds.assertPlayedAs(AudioAttributes.USAGE_ALARM)
  }

  @Test
  fun `plays at the notification volume as a notification sound`() {
    playByService(VolumeReference.NOTIFICATION)

    chimeSounds.assertPlayedAs(AudioAttributes.USAGE_NOTIFICATION)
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
    ChimePlaybackService.start(application, SOUND_FILE, VOLUME, volumeReference, "Playing Chime")
    val intent = shadowOf(application).nextStartedService

    return Robolectric.buildService(ChimePlaybackService::class.java, intent)
      .create()
      .startCommand(0, 1)
      .get()
  }

  private companion object {
    const val APP_ICON = android.R.drawable.sym_def_app_icon
    const val NOTIFICATION_ICON = android.R.drawable.ic_popup_reminder
  }
}
