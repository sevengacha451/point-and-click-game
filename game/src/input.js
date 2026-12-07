// Pointer input for The Last Light of Gullwick: hover detection, the cursor
// that says what answers back, and click dispatch. Coordinates are mapped
// from the page into the 1280x720 canvas.
import { CANVAS_WIDTH, CANVAS_HEIGHT, LAYOUT } from './config.js';
import { hotspotAt } from './state.js';

const SLOT = 56;
const GAP = 16;

/** Canvas coordinates of a pointer event. */
export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

/** The inventory item whose slot holds (x, y), or null. */
export function inventorySlotAt(state, x, y) {
  const { inventoryY } = LAYOUT;
  if (y < inventoryY + 7 || y > inventoryY + 7 + SLOT) return null;
  const total = state.inventory.length * SLOT + (state.inventory.length - 1) * GAP;
  let sx = (CANVAS_WIDTH - total) / 2;
  for (const item of state.inventory) {
    if (x >= sx && x <= sx + SLOT) return item;
    sx += SLOT + GAP;
  }
  return null;
}

/**
 * What the pointer is over right now: { kind: 'hotspot'|'item'|'scene', id }.
 * Used for the hover ring, the label and the cursor.
 */
export function hoverTarget(canvas, state, event) {
  const { x, y } = canvasPoint(canvas, event);
  const spot = hotspotAt(x, y);
  if (spot) return { kind: 'hotspot', id: spot.id };
  const item = inventorySlotAt(state, x, y);
  if (item) return { kind: 'item', id: item.id };
  return { kind: 'scene', id: null };
}

/** Update the hover state and cursor from a pointer move. Returns the target. */
export function handlePointerMove(canvas, state, event) {
  const target = hoverTarget(canvas, state, event);
  state.hover = target.kind === 'hotspot' ? target.id : null;
  canvas.style.cursor = target.kind === 'scene' ? 'default' : 'pointer';
  return target;
}

/**
 * What a click means: 'dialogue' (advance the open lines), 'item' (select an
 * inventory item), 'hotspot' (use or talk), or 'scene' (deselect, nothing).
 */
export function clickTarget(canvas, state, event) {
  if (state.dialogue) return { kind: 'dialogue', id: null };
  const { x, y } = canvasPoint(canvas, event);
  const item = inventorySlotAt(state, x, y);
  if (item) return { kind: 'item', id: item.id };
  const spot = hotspotAt(x, y);
  if (spot) return { kind: 'hotspot', id: spot.id };
  return { kind: 'scene', id: null };
}
