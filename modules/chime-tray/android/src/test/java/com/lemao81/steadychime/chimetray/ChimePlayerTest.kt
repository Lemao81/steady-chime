package com.lemao81.steadychime.chimetray

import android.app.NotificationManager
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotSame
import org.junit.Assert.assertNull
import org.junit.Assert.assertSame
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.shadows.ShadowMediaPlayer

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [35])
class ChimePlayerTest {
  @get:Rule
  val chimeSounds = ChimeSoundRule()

  private val application = RuntimeEnvironment.getApplication()
  private val phoneAudio = application.getSystemService(AudioManager::class.java)
  private val audioManager = shadowOf(phoneAudio)
  private val notificationManager = application.getSystemService(NotificationManager::class.java)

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
    ChimePlayer.play(application, SOUND_FILE, VOLUME, VolumeReference.ALARM)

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
    chimeSounds.waitForEnd()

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
    ChimePlayer.play(application, SOUND_FILE, VOLUME, VolumeReference.ALARM)
    val chimeListener = audioManager.lastAudioFocusRequest.listener

    preview()

    assertNotSame(chimeListener, audioManager.lastAudioFocusRequest.listener)
  }

  @Test
  fun `a preview at the alarm volume plays and requests the focus as an alarm sound`() {
    preview(VolumeReference.ALARM)

    chimeSounds.assertPlayedAs(AudioAttributes.USAGE_ALARM)
  }

  @Test
  fun `a preview at the notification volume plays and requests the focus as a notification sound`() {
    preview(VolumeReference.NOTIFICATION)

    chimeSounds.assertPlayedAs(AudioAttributes.USAGE_NOTIFICATION)
  }

  @Test
  fun `a preview at the notification volume makes no sound while that volume is 0`() {
    phoneAudio.setStreamVolume(AudioManager.STREAM_NOTIFICATION, 0, 0)

    preview(VolumeReference.NOTIFICATION)

    assertNotPreviewed()
  }

  @Test
  fun `a preview at the notification volume makes no sound in Do Not Disturb`() {
    turnOnDoNotDisturb()

    preview(VolumeReference.NOTIFICATION)

    assertNotPreviewed()
  }

  @Test
  fun `a muted preview stops the previous one`() {
    phoneAudio.setStreamVolume(AudioManager.STREAM_NOTIFICATION, 0, 0)
    preview(VolumeReference.ALARM)

    preview(VolumeReference.NOTIFICATION)

    assertEquals(listOf(ShadowMediaPlayer.State.END), playerStates())
  }

  @Test
  fun `a preview at the alarm volume plays in silent mode and Do Not Disturb`() {
    phoneAudio.ringerMode = AudioManager.RINGER_MODE_SILENT
    phoneAudio.setStreamVolume(AudioManager.STREAM_NOTIFICATION, 0, 0)
    turnOnDoNotDisturb()

    preview(VolumeReference.ALARM)

    chimeSounds.assertPlayedAs(AudioAttributes.USAGE_ALARM)
  }

  private fun turnOnDoNotDisturb() {
    shadowOf(notificationManager).setNotificationPolicyAccessGranted(true)
    notificationManager.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_PRIORITY)
  }

  private fun preview(volumeReference: VolumeReference = VolumeReference.ALARM) {
    ChimePlayer.preview(application, SOUND_FILE, VOLUME, volumeReference)
  }

  private fun assertNotPreviewed() {
    assertEquals("playbacks", 0, chimeSounds.players.size)
    assertNull("requested focus", audioManager.lastAudioFocusRequest)
  }

  private fun requestedFocus(): AudioFocusRequest = audioManager.lastAudioFocusRequest.audioFocusRequest

  private fun playerStates(): List<ShadowMediaPlayer.State> = chimeSounds.players.map { it.state }
}
