// The single game-state object for The Last Light of Gullwick. Nothing here
// touches the DOM: the state is plain data, so the puzzle logic can be tested
// in Node without a browser.
import { HOTSPOTS } from './config.js';

export function createGame(seed = 7) {
  return {
    seed,
    screen: 'title', // 'title' | 'play' | 'win'
    now: 0, // milliseconds of animation time; fixed by ?shot= scenes
    flags: {
      bramTalked: false,
      cupboardOpen: false,
      oilTaken: false,
      lanternFilled: false,
      lanternLit: false,
      catPetted: false,
      chartRead: false,
      doorTried: false,
    },
    // Wren starts with her own box of matches; the oil can joins later.
    inventory: [
      { id: 'matches', name: 'Matches', detail: 'A box of matches', empty: false },
    ],
    selected: null, // id of the inventory item in hand, or null
    dialogue: null, // { speaker, lines: string[], index } while someone speaks
    clicks: 0,
    startedAt: 0,
    wonAt: 0,
    hover: null, // id of the hotspot under the cursor, or null
    muted: false,
  };
}

/** Which beat of the story the player is on: 0 dark lamp, 1 oil in hand, 2 lamp full, 3 lamp lit. */
export function stageOf(state) {
  if (state.flags.lanternLit) return 3;
  if (state.flags.lanternFilled) return 2;
  if (state.flags.oilTaken) return 1;
  return 0;
}

/** How close the Merryweather is to the harbour, 0 to 1, driven by the stages. */
export function shipProgress(state) {
  return [0.12, 0.45, 0.72, 1][stageOf(state)];
}

export function hasItem(state, id) {
  return state.inventory.some((item) => item.id === id);
}

export function addItem(state, item) {
  if (!hasItem(state, item.id)) state.inventory.push(item);
}

export function itemById(state, id) {
  return state.inventory.find((item) => item.id === id) ?? null;
}

export function openDialogue(state, speaker, lines) {
  state.dialogue = { speaker, lines, index: 0 };
}

/** Move the dialogue on one line; returns true while more lines remain. */
export function advanceDialogue(state) {
  if (!state.dialogue) return false;
  state.dialogue.index += 1;
  if (state.dialogue.index >= state.dialogue.lines.length) {
    state.dialogue = null;
    return false;
  }
  return true;
}

/** The hotspot whose circle holds (x, y), or null. */
export function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    const dx = x - spot.x;
    const dy = y - spot.y;
    if (dx * dx + dy * dy <= spot.r * spot.r) return spot;
  }
  return null;
}

/** A fresh game at the same seed, already past the title screen. */
export function freshPlay(seed) {
  const next = createGame(seed);
  next.screen = 'play';
  return next;
}
