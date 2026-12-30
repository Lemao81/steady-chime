package com.lemao81.steadychime.chimetray

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.IBinder
import android.util.Log
import expo.modules.notifications.notifications.presentation.builders.ExpoNotificationBuilder

class ChimePlaybackService : Service() {
  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    enterForeground(intent?.getStringExtra(NOTIFICATION_TEXT_EXTRA))

    ChimePlayer.play(
      this,
      intent?.getStringExtra(SOUND_FILE_EXTRA).orEmpty(),
      intent?.getIntExtra(VOLUME_EXTRA, 0) ?: 0,
      VolumeReference.from(intent?.getStringExtra(VOLUME_REFERENCE_EXTRA)),
    ) { stopSelf(startId) }

    return START_NOT_STICKY
  }

  private fun enterForeground(notificationText: String?) {
    val notification = Notification.Builder(this, CHANNEL_ID)
      .setSmallIcon(smallIcon())
      .setContentTitle(notificationText)
      .build()

    try {
      startForeground(NOTIFICATION_ID, notification)
    } catch (e: Exception) {
      Log.w(TAG, "Android refused the foreground, other audio is not lowered", e)
    }
  }

  private fun smallIcon(): Int {
    val metaData = packageManager.getApplicationInfo(packageName, PackageManager.GET_META_DATA).metaData
    val notificationIcon = metaData?.getInt(ExpoNotificationBuilder.META_DATA_DEFAULT_ICON_KEY) ?: 0

    return if (notificationIcon != 0) notificationIcon else applicationInfo.icon
  }

  companion object {
    private const val TAG = "ChimeTray"
    private const val CHANNEL_ID = "chime-playback"
    private const val NOTIFICATION_ID = 1
    private const val SOUND_FILE_EXTRA = "soundFile"
    private const val VOLUME_EXTRA = "volume"
    private const val VOLUME_REFERENCE_EXTRA = "volumeReference"
    private const val NOTIFICATION_TEXT_EXTRA = "notificationText"

    fun start(
      context: Context,
      soundFile: String,
      volume: Int,
      volumeReference: VolumeReference,
      notificationText: String,
    ): Boolean =
      try {
        context.getSystemService(NotificationManager::class.java).createNotificationChannel(
          NotificationChannel(CHANNEL_ID, notificationText, NotificationManager.IMPORTANCE_LOW),
        )
        val service = context.startForegroundService(
          Intent(context, ChimePlaybackService::class.java)
            .putExtra(SOUND_FILE_EXTRA, soundFile)
            .putExtra(VOLUME_EXTRA, volume)
            .putExtra(VOLUME_REFERENCE_EXTRA, volumeReference.value)
            .putExtra(NOTIFICATION_TEXT_EXTRA, notificationText),
        )
        service != null
      } catch (e: Exception) {
        Log.w(TAG, "Android refused the service, other audio is not lowered", e)
        false
      }
  }
}
