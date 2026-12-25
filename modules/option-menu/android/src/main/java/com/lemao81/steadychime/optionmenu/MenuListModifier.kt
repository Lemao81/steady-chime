package com.lemao81.steadychime.optionmenu

import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.IntrinsicMeasurable
import androidx.compose.ui.layout.IntrinsicMeasureScope
import androidx.compose.ui.layout.Measurable
import androidx.compose.ui.layout.MeasureResult
import androidx.compose.ui.layout.MeasureScope
import androidx.compose.ui.node.LayoutModifierNode
import androidx.compose.ui.node.ModifierNodeElement
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.dp

private val MENU_VERTICAL_PADDING = 8.dp

internal data object MenuListElement : ModifierNodeElement<MenuListNode>() {
  override fun create() = MenuListNode()

  override fun update(node: MenuListNode) = Unit
}

internal class MenuListNode : Modifier.Node(), LayoutModifierNode {
  override fun MeasureScope.measure(measurable: Measurable, constraints: Constraints): MeasureResult {
    val padding = (MENU_VERTICAL_PADDING * 2).roundToPx()
    val maxHeight = (constraints.maxHeight - padding).coerceAtLeast(constraints.minHeight)
    val placeable = measurable.measure(constraints.copy(maxHeight = maxHeight))

    return layout(placeable.width, placeable.height) { placeable.place(0, 0) }
  }

  override fun IntrinsicMeasureScope.minIntrinsicWidth(measurable: IntrinsicMeasurable, height: Int) = 0

  override fun IntrinsicMeasureScope.maxIntrinsicWidth(measurable: IntrinsicMeasurable, height: Int) = 0

  override fun IntrinsicMeasureScope.minIntrinsicHeight(measurable: IntrinsicMeasurable, width: Int) = 0

  override fun IntrinsicMeasureScope.maxIntrinsicHeight(measurable: IntrinsicMeasurable, width: Int) = 0
}
