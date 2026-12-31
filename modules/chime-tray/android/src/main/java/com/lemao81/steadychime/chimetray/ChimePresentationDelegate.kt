package com.lemao81.steadychime.chimetray

import android.content.Context
import android.media.AudioManager
import org.json.JSONObject
import expo.modules.notifications.notifications.model.Notification
import expo.modules.notifications.notifications.model.NotificationBehaviorRecord
import expo.modules.notifications.service.delegates.ExpoPresentationDelegate

class ChimePresentationDelegate(context: Context) : ExpoPresentationDelegate(context) {
  override fun presentNotification(notification: Notification, behavior: NotificationBehaviorRecord?) {
    val data = notification.notificationRequest.content.body
    val channelId = notification.notificationRequest.trigger.getNotificationChannel()

    if (
      ChimeRepeatGuard.isRepeat(context, notification) ||
      skippedInVibrateMode(data) ||
      skippedDuringOtherAudio(data, channelId)
    ) {
      return
    }

    super.presentNotification(notification, behavior)

    if (behavior?.shouldPlaySound == false || data == null) {
      return
    }

    when (ChimeOutput.forPhoneState(context, channelId)) {
      ChimeOutput.NONE -> Unit
      ChimeOutput.VIBRATION -> ChimeVibrator.vibrate(context, vibrationPattern(data))
      ChimeOutput.SOUND -> playSound(data)
    }
  }

  private fun skippedInVibrateMode(data: JSONObject?): Boolean {
    val vibrateInVibrateMode = data?.optBoolean(VIBRATE_IN_VIBRATE_MODE_KEY, true) ?: true
    val ringerMode = context.getSystemService(AudioManager::class.java).ringerMode

    return !vibrateInVibrateMode && ringerMode == AudioManager.RINGER_MODE_VIBRATE
  }

  private fun skippedDuringOtherAudio(data: JSONObject?, channelId: String?): Boolean {
    val chimeDuringOtherAudio = data?.optBoolean(CHIME_DURING_OTHER_AUDIO_KEY, true) ?: true
    val ringerMode = context.getSystemService(AudioManager::class.java).ringerMode

    return !chimeDuringOtherAudio &&
      ringerMode == AudioManager.RINGER_MODE_NORMAL &&
      !ChimeOutput.silencedByDoNotDisturb(context, channelId) &&
      !volumeReference(data).isMutedByDoNotDisturb(context) &&
      OtherAudio.isPlaying(context)
  }

  private fun playSound(data: JSONObject) {
    val volumeReference = volumeReference(data)

    if (volumeReference.isMuted(context)) {
      return
    }

    val soundFile = data.optString(CHIME_SOUND_FILE_KEY)
    val volume = data.optInt(CHIME_VOLUME_KEY)
    val focus = ChimeFocus.request(context, volumeReference)
    val playedByService = focus == null &&
      OtherAudio.isPlaying(context) &&
      ChimePlaybackService.start(
        context,
        soundFile,
        volume,
        volumeReference,
        data.optString(PLAYING_CHIME_TEXT_KEY),
      )

    if (!playedByService) {
      ChimePlayer.play(context, soundFile, volume, volumeReference, focus)
    }
  }

  private fun volumeReference(data: JSONObject?): VolumeReference =
    VolumeReference.from(data?.optString(VOLUME_REFERENCE_KEY))

  private fun vibrationPattern(data: JSONObject): LongArray {
    val pattern = data.optJSONArray(CHIME_VIBRATION_PATTERN_KEY) ?: return LongArray(0)

    return LongArray(pattern.length()) { pattern.optLong(it) }
  }

  override suspend fun createNotification(
    notification: Notification,
    notificationBehavior: NotificationBehaviorRecord?,
  ): android.app.Notification {
    val built = super.createNotification(notification, notificationBehavior)
    val data = notification.notificationRequest.content.body
    val timeoutAfterMs = data?.optLong(TIMEOUT_AFTER_MS_KEY) ?: 0

    if (timeoutAfterMs <= 0) {
      return built
    }

    return android.app.Notification.Builder.recoverBuilder(context, built)
      .setTimeoutAfter(timeoutAfterMs)
      .build()
  }

  private companion object {
    const val TIMEOUT_AFTER_MS_KEY = "timeoutAfterMs"
    const val CHIME_SOUND_FILE_KEY = "chimeSoundFile"
    const val CHIME_VOLUME_KEY = "chimeVolume"
    const val VOLUME_REFERENCE_KEY = "volumeReference"
    const val CHIME_VIBRATION_PATTERN_KEY = "chimeVibrationPattern"
    const val VIBRATE_IN_VIBRATE_MODE_KEY = "vibrateInVibrateMode"
    const val CHIME_DURING_OTHER_AUDIO_KEY = "chimeDuringOtherAudio"
    const val PLAYING_CHIME_TEXT_KEY = "playingChimeText"
  }
}
