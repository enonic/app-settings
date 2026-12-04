/**
 * Where an arrow key, `Home` or `End` moves focus in a grid filled in reading order. Left and right
 * follow that order, wrapping to the previous or next row; up and down keep the column. `undefined`
 * where the key is not one of those or would leave the grid; a vertical list is a grid of one column.
 */
export function gridFocusTarget(
  index: number,
  key: string,
  count: number,
  columns: number,
): number | undefined {
  const target = rawTarget(index, key, count, columns);

  return target !== undefined && target >= 0 && target < count && target !== index
    ? target
    : undefined;
}

/** Moves focus among `items` on an arrow key, `Home` or `End` pressed inside one of them. */
export function moveGridFocus(
  event: KeyboardEvent,
  items: readonly HTMLElement[],
  columns: number,
): void {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
    return;
  }

  const index = items.findIndex((item) => item.contains(event.target as Node));
  if (index === -1) {
    return;
  }

  const target = gridFocusTarget(index, event.key, items.length, columns);
  if (target === undefined) {
    return;
  }

  event.preventDefault();
  items[target].focus();
}

//
// * Internal
//

function rawTarget(index: number, key: string, count: number, columns: number): number | undefined {
  switch (key) {
    case 'ArrowUp':
      return index - columns;
    case 'ArrowDown':
      return index + columns;
    case 'ArrowLeft':
      return index - 1;
    case 'ArrowRight':
      return index + 1;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return undefined;
  }
}
