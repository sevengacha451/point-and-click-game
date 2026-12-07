// The screenshot scenes behind ?shot=start|play|light|win. Each one sets a
// fixed game state at a fixed animation time, so the frame is what a real
// playthrough looks like at that beat — and the same seed always gives the
// same frame.
import { addItem, createGame, openDialogue } from './state.js';
import { bramLines } from './world.js';

/**
 * Build the state for one named shot. `now` is frozen, so the sea, the beam
 * and the fog never move between runs of the same shot.
 */
export function applyShot(state, shot) {
  const next = createGame(state.seed);
  switch (shot) {
    case 'start':
      next.screen = 'title';
      next.now = 1200;
      return next;
    case 'play': {
      // Mid-game: the oil is in hand, Bram is mid-sentence, the lantern
      // waits under the cursor — the most complete frame of the game.
      next.screen = 'play';
      next.now = 5200;
      next.startedAt = 0;
      next.flags.bramTalked = true;
      next.flags.cupboardOpen = true;
      next.flags.oilTaken = true;
      addItem(next, { id: 'oil', name: 'Oil can', detail: 'A can of whale oil', empty: false });
      next.hover = 'lantern';
      openDialogue(next, 'Old Bram', bramLines(next));
      return next;
    }
    case 'light': {
      // The lamp is lit and the beam is sweeping: the turn of the game.
      next.screen = 'play';
      next.now = 8000;
      next.startedAt = 0;
      next.flags.bramTalked = true;
      next.flags.cupboardOpen = true;
      next.flags.oilTaken = true;
      next.flags.lanternFilled = true;
      next.flags.lanternLit = true;
      next.wonAt = 7800;
      addItem(next, { id: 'oil', name: 'Oil can', detail: 'An empty oil can', empty: true });
      return next;
    }
    case 'win': {
      next.screen = 'win';
      next.now = 12000;
      next.startedAt = 1000;
      next.wonAt = 10000;
      next.clicks = 14;
      next.flags.bramTalked = true;
      next.flags.cupboardOpen = true;
      next.flags.oilTaken = true;
      next.flags.lanternFilled = true;
      next.flags.lanternLit = true;
      next.flags.catPetted = true;
      addItem(next, { id: 'oil', name: 'Oil can', detail: 'An empty oil can', empty: true });
      return next;
    }
    default:
      next.screen = 'play';
      next.now = 3000;
      return next;
  }
}
