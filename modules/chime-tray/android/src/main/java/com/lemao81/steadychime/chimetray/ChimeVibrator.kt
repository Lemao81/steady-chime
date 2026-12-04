package com.lemao81.steadychime.chimetray

import android.content.Context
import android.media.AudioAttributes
import android.os.Build
import android.os.VibrationAttributes
import android.os.VibrationEffect
import android.os.Vibrator

object ChimeVibrator {
  fun vibrate(context: Context, pattern: LongArray) {
    val vibrator = context.getSystemService(Vibrator::class.java)

    if (pattern.isEmpty() || vibrator?.hasVibrator() != true) {
      return
    }

    val effect = VibrationEffect.createWaveform(pattern, -1)

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      vibrator.vibrate(effect, VibrationAttributes.createForUsage(VibrationAttributes.USAGE_NOTIFICATION))
    } else {
      @Suppress("DEPRECATION")
      vibrator.vibrate(
        effect,
        AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).build(),
      )
    }
  }
}
