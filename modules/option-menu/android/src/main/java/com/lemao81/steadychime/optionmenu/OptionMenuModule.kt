package com.lemao81.steadychime.optionmenu

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.ui.ExpoUIView
import expo.modules.ui.GenericEventPayload1

class OptionMenuModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("OptionMenu")

    ExpoUIView<OptionMenuProps>("OptionMenuView") {
      val onOptionSelect by Event<GenericEventPayload1<Int>>()
      val onDismissRequest by Event<Unit>()

      Content { props ->
        OptionMenuContent(
          props,
          onSelect = { onOptionSelect(GenericEventPayload1(it)) },
          onDismissRequest = { onDismissRequest(Unit) },
        )
      }
    }
  }
}
