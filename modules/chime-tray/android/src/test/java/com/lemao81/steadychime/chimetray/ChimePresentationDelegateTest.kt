package com.lemao81.steadychime.chimetray

import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.ComponentName
import android.content.Context
import android.content.ContextWrapper
import android.content.Intent
import android.media.AudioAttributes
import android.media.AudioManager
import android.os.Vibrator
import expo.modules.notifications.notifications.model.Notification
import expo.modules.notifications.notifications.model.NotificationContent
import expo.modules.notifications.notifications.model.NotificationRequest
import expo.modules.notifications.notifications.triggers.ChannelAwareTrigger
import org.json.JSONArray
import org.json.JSONObject
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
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
import java.util.UUID
import java.util.concurrent.TimeUnit

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [35])
class ChimePresentationDelegateTest {
  private val application = RuntimeEnvironment.getApplication()
  private val phoneAudio = application.getSystemService(AudioManager::class.java)
  private val audioManager = shadowOf(phoneAudio)
  private val notificationManager = application.getSystemService(NotificationManager::class.java)
  private val players = mutableListOf<ShadowMediaPlayer>()
  private val chimeId = UUID.randomUUID().toString()

  @Before
  fun provideSound() {
    ShadowMediaPlayer.setMediaInfoProvider { ShadowMediaPlayer.MediaInfo(CHIME_DURATION_MS, 0) }
    ShadowMediaPlayer.setCreateListener { _, player -> players.add(player) }
  }

  @Before
  fun turnUpNotificationVolume() {
    phoneAudio.setStreamVolume(AudioManager.STREAM_NOTIFICATION, NOTIFICATION_VOLUME, 0)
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

  @Test
  fun `plays at the alarm volume as an alarm sound`() {
    presentChime(volumeReference = "alarm")

    assertPlayedAs(AudioAttributes.USAGE_ALARM)
  }

  @Test
  fun `plays at the notification volume as a notification sound`() {
    presentChime(volumeReference = "notification")

    assertPlayedAs(AudioAttributes.USAGE_NOTIFICATION)
  }

  @Test
  fun `plays as an alarm sound without a Volume Reference`() {
    presentChime(volumeReference = null)

    assertPlayedAs(AudioAttributes.USAGE_ALARM)
  }

  @Test
  fun `the service plays at the Volume Reference of the Chime`() {
    refuseFocus()
    playOtherAudio()

    presentChime(volumeReference = "notification")

    val intent = shadowOf(application).nextStartedService
    Robolectric.buildService(ChimePlaybackService::class.java, intent).create().startCommand(0, 1)
    assertPlayedAs(AudioAttributes.USAGE_NOTIFICATION)
  }

  @Test
  fun `skips the Chime during another app's alarm while a Chime Sound plays as a notification sound`() {
    ChimePlayer.play(application, SOUND_FILE, VOLUME, VolumeReference.NOTIFICATION)
    playAudio(AudioAttributes.USAGE_NOTIFICATION, AudioAttributes.USAGE_ALARM)

    presentChime(chimeDuringOtherAudio = false)

    assertPlayed(directly = 1, byService = 0)
  }

  @Test
  fun `does not skip the Chime while only a Chime Sound plays as an alarm sound`() {
    ChimePlayer.play(application, SOUND_FILE, VOLUME, VolumeReference.ALARM)
    playAudio(AudioAttributes.USAGE_ALARM)

    presentChime(chimeDuringOtherAudio = false)

    assertPlayed(directly = 2, byService = 0)
  }

  @Test
  fun `makes no sound at the notification volume while that volume is 0`() {
    muteNotificationVolume()

    presentChime(volumeReference = "notification")

    assertNoSound()
  }

  @Test
  fun `makes no sound at the notification volume in Do Not Disturb that lets Chimes through`() {
    turnOnDoNotDisturbLettingChimesThrough()

    presentChime(volumeReference = "notification")

    assertNoSound()
  }

  @Test
  fun `does not start the service while the notification volume is 0`() {
    muteNotificationVolume()
    refuseFocus()
    playOtherAudio()

    presentChime(volumeReference = "notification")

    assertNoSound()
  }

  @Test
  fun `does not start the service in Do Not Disturb that lets Chimes through`() {
    turnOnDoNotDisturbLettingChimesThrough()
    refuseFocus()
    playOtherAudio()

    presentChime(volumeReference = "notification")

    assertNoSound()
  }

  @Test
  fun `plays at the alarm volume in Do Not Disturb that lets Chimes through`() {
    muteNotificationVolume()
    turnOnDoNotDisturbLettingChimesThrough()

    presentChime(volumeReference = "alarm")

    assertPlayedAs(AudioAttributes.USAGE_ALARM)
  }

  @Test
  fun `shows the Chime during Other Audio when Do Not Disturb mutes the notification volume`() {
    turnOnDoNotDisturbLettingChimesThrough()
    playOtherAudio()

    presentChime(chimeDuringOtherAudio = false, volumeReference = "notification")

    assertShown()
    assertNoSound()
  }

  @Test
  fun `skips the Chime during Other Audio in Do Not Disturb that lets it sound at the alarm volume`() {
    turnOnDoNotDisturbLettingChimesThrough()
    playOtherAudio()

    presentChime(chimeDuringOtherAudio = false, volumeReference = "alarm")

    assertNoSound()
  }

  @Test
  fun `vibrates in vibrate mode while Android mutes the notification volume`() {
    muteNotificationVolume()
    turnOnDoNotDisturbLettingChimesThrough()
    phoneAudio.ringerMode = AudioManager.RINGER_MODE_VIBRATE

    presentChime(volumeReference = "notification")

    assertTrue("vibrates", shadowOf(application.getSystemService(Vibrator::class.java)).isVibrating)
    assertNoSound()
  }

  private fun muteNotificationVolume() {
    phoneAudio.setStreamVolume(AudioManager.STREAM_NOTIFICATION, 0, 0)
  }

  private fun turnOnDoNotDisturbLettingChimesThrough() {
    val channel = NotificationChannel(CHANNEL_ID, "Chimes", NotificationManager.IMPORTANCE_DEFAULT)
    channel.setBypassDnd(true)
    notificationManager.createNotificationChannel(channel)
    shadowOf(notificationManager).setNotificationPolicyAccessGranted(true)
    notificationManager.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_PRIORITY)
  }

  private fun refuseFocus() {
    audioManager.setNextFocusRequestResponse(AudioManager.AUDIOFOCUS_REQUEST_FAILED)
  }

  private fun playOtherAudio() {
    playAudio(AudioAttributes.USAGE_MEDIA)
  }

  private fun playAudio(vararg usages: Int) {
    audioManager.setActivePlaybackConfigurationsFor(
      usages.map { AudioAttributes.Builder().setUsage(it).build() },
    )
  }

  private fun contextStartingService(start: () -> ComponentName?): Context =
    object : ContextWrapper(application) {
      override fun startForegroundService(service: Intent): ComponentName? = start()
    }

  private fun presentChime(
    context: Context = application,
    chimeDuringOtherAudio: Boolean = true,
    volumeReference: String? = "alarm",
  ) {
    val data = JSONObject()
      .put("chimeSoundFile", SOUND_FILE)
      .put("chimeVolume", VOLUME)
      .put("volumeReference", volumeReference)
      .put("chimeDuringOtherAudio", chimeDuringOtherAudio)
      .put("playingChimeText", "Playing Chime")
      .put("chimeVibrationPattern", JSONArray(listOf(0, 200)))
    val content = NotificationContent.Builder().setTitle("Chime").setBody(data).build()
    val request = NotificationRequest(chimeId, content, ChannelAwareTrigger(CHANNEL_ID))

    ChimePresentationDelegate(context).presentNotification(Notification(request), null)
  }

  private fun assertPlayed(directly: Int, byService: Int) {
    val startedServices = generateSequence { shadowOf(application).nextStartedService }
      .count { it.component?.className == ChimePlaybackService::class.java.name }

    assertEquals("played directly", directly, ChimePlayer.playingCount)
    assertEquals("played by the service", byService, startedServices)
  }

  private fun assertNoSound() {
    assertPlayed(directly = 0, byService = 0)
    assertNull("requested focus", audioManager.lastAudioFocusRequest)
  }

  private fun assertShown() {
    val deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(SHOWN_WITHIN_S)

    while (!isShown() && System.nanoTime() < deadline) {
      Thread.sleep(10)
    }

    assertTrue("shown", isShown())
  }

  private fun isShown(): Boolean = notificationManager.activeNotifications.any { it.tag == chimeId }

  private fun assertPlayedAs(usage: Int) {
    val player = players.single()
    val requestedFocus = audioManager.lastAudioFocusRequest.audioFocusRequest

    assertEquals("usage of the playback", usage, player.audioAttributes.usage)
    assertEquals("usage of the focus", usage, requestedFocus.audioAttributes.usage)
    assertEquals("volume", VOLUME / 100f, player.leftVolume)
  }

  private companion object {
    const val CHIME_DURATION_MS = 1000
    const val SOUND_FILE = "chime.wav"
    const val VOLUME = 50
    const val NOTIFICATION_VOLUME = 5
    const val CHANNEL_ID = "chimes"
    const val SHOWN_WITHIN_S = 5L
  }
}
