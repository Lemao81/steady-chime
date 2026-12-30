package com.lemao81.steadychime.chimetray

import android.content.Context
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ChimeTrayModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ChimeTray")

    AsyncFunction("playChimeSound") { soundFile: String, volume: Int, volumeReference: String ->
      ChimePlayer.preview(context, soundFile, volume, VolumeReference.from(volumeReference))
    }
  }

  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()
}
