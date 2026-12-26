const MENU_ITEM_HEIGHT = 48;
const MENU_PADDING = 16;
// Popover pushes a menu that comes closer to the screen edge than this, over its anchor.
const SCREEN_MARGIN = 16;

export const getMenuPlacement = (
  anchor: Pick<DOMRect, 'top' | 'bottom'>,
  screenHeight: number,
  itemCount: number
) => {
  const below = screenHeight - anchor.bottom - SCREEN_MARGIN;
  const above = anchor.top - SCREEN_MARGIN;
  const isAbove = itemCount * MENU_ITEM_HEIGHT + MENU_PADDING > below && above > below;

  return { isAbove, maxHeight: Math.floor(isAbove ? above : below) };
};
