package com.lemao81.steadychime.optionmenu

import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.TextStyle
import expo.modules.kotlin.views.ComposeProps
import expo.modules.kotlin.views.FunctionalComposableScope
import expo.modules.kotlin.views.OptimizedComposeProps
import expo.modules.ui.exposedDropdownMenuBoxScope

private const val ROWS_ABOVE_SELECTED = 2

@OptimizedComposeProps
data class OptionMenuProps(
  val expanded: Boolean = false,
  val labels: List<String> = emptyList(),
  val selectedIndex: Int = 0,
) : ComposeProps

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FunctionalComposableScope.OptionMenuContent(
  props: OptionMenuProps,
  onSelect: (Int) -> Unit,
  onDismissRequest: () -> Unit,
) {
  val menuBoxScope = composableScope.exposedDropdownMenuBoxScope
    ?: error("OptionMenu can only be used inside ExposedDropdownMenuBox")

  with(menuBoxScope) {
    ExposedDropdownMenu(expanded = props.expanded, onDismissRequest = onDismissRequest) {
      OptionList(
        labels = props.labels,
        selectedIndex = props.selectedIndex,
        onSelect = onSelect,
        modifier = Modifier.exposedDropdownSize().then(MenuListElement),
      )
    }
  }
}

@Composable
private fun OptionList(
  labels: List<String>,
  selectedIndex: Int,
  onSelect: (Int) -> Unit,
  modifier: Modifier,
) {
  val firstVisibleIndex = (selectedIndex - ROWS_ABOVE_SELECTED).coerceAtLeast(0)

  LazyColumn(
    modifier = modifier,
    state = rememberLazyListState(initialFirstVisibleItemIndex = firstVisibleIndex),
  ) {
    itemsIndexed(labels) { index, label ->
      DropdownMenuItem(
        text = { Text(label, style = TextStyle.Default) },
        onClick = { onSelect(index) },
      )
    }
  }
}
