// The world of Gullwick: what each hotspot does, what Old Bram says at each
// beat of the story, and the puzzle itself. The puzzle is solved from the
// story, in order — oil first, then a match — never by combining everything
// with everything. Bram remembers what the player has done: his lines change
// with the stage.
import { HOTSPOTS } from './config.js';
import { addItem, hasItem, itemById, openDialogue, stageOf } from './state.js';

export function hotspotById(id) {
  return HOTSPOTS.find((spot) => spot.id === id) ?? null;
}

/** What Old Bram says, by story stage. */
export function bramLines(state) {
  switch (stageOf(state)) {
    case 0:
      return [
        "The lamp's gone dark, Wren. The Merryweather's due before the tide turns — without the light she'll find the rocks, not the harbour.",
        "The lamp needs whale oil, and the cupboard by the door holds a can. Strike true when she's full, and mind the wick.",
      ];
    case 1:
      return [
        "Good — you've got the oil. Pour it slow into the lamp, mind you don't spill a drop.",
        "Then a match, steady hands. She'll catch first time if the wick's trimmed right.",
      ];
    case 2:
      return ["She's full. Now strike a match — steady hands, Wren. The Merryweather's counting on that light."];
    default:
      return [
        "There she burns! Look at her go — the Merryweather will see us home tonight.",
        "You did it, lamp-lighter. Gullwick keeps its light because of you.",
      ];
  }
}

function talkToBram(state) {
  state.flags.bramTalked = true;
  openDialogue(state, 'Old Bram', bramLines(state));
  return { sound: 'blip' };
}

function openCupboard(state) {
  state.flags.cupboardOpen = true;
  if (!state.flags.oilTaken) {
    state.flags.oilTaken = true;
    addItem(state, { id: 'oil', name: 'Oil can', detail: 'A can of whale oil', empty: false });
    openDialogue(state, 'Wren', [
      'Inside the cupboard: a can of whale oil, still heavy. You take it — the lamp won\'t fill itself.',
      '(Oil can added to your inventory.)',
    ]);
    return { sound: 'chime' };
  }
  openDialogue(state, 'Wren', ["The cupboard's empty now but for dust and a dead moth."]);
  return { sound: 'blip' };
}

function useLantern(state) {
  if (state.flags.lanternLit) {
    openDialogue(state, 'Wren', ['The lamp burns steady, and the beam turns slow across the bay.']);
    return { sound: 'blip' };
  }
  if (!state.flags.lanternFilled) {
    if (hasItem(state, 'oil')) {
      state.flags.lanternFilled = true;
      const can = itemById(state, 'oil');
      if (can) {
        can.empty = true;
        can.detail = 'An empty oil can';
      }
      openDialogue(state, 'Wren', ['You pour the oil in, slow and steady. The wick drinks it up, dark and shining.']);
      return { sound: 'pour' };
    }
    openDialogue(state, 'Wren', ["The lamp is dry as Bram's throat. It needs oil — he said there's a can in the cupboard."]);
    return { sound: 'blip' };
  }
  // Full lamp, match in hand: the light wakes, and the ship answers.
  state.flags.lanternLit = true;
  state.wonAt = state.now;
  openDialogue(state, 'Wren', ['The match flares — the wick catches, and the great lamp wakes. Light pours out over the water!']);
  return { sound: 'horn' };
}

function petCat(state) {
  state.flags.catPetted = true;
  if (state.flags.lanternLit) {
    openDialogue(state, 'Mackerel', ['Mackerel curls by the lamp\u2019s warm glow, purring at the light.']);
  } else {
    openDialogue(state, 'Mackerel', [
      'Mackerel winds around your ankles, purring like a tiny engine.',
      'She looks up at the dark lighthouse and mews, as if to say: hurry.',
    ]);
  }
  return { sound: 'blip' };
}

function readChart(state) {
  state.flags.chartRead = true;
  openDialogue(state, 'Wren', [
    'The tide chart: MERRYWEATHER — DUE AT HIGH WATER. The inked line is nearly at the top.',
    "The ship will be off the rocks soon. There's time — but not much of it.",
  ]);
  return { sound: 'blip' };
}

function tryDoor(state) {
  state.flags.doorTried = true;
  openDialogue(state, 'Wren', [
    "Locked. Bram keeps the key, and the lamp is tended from the porch — 'No sense climbing in the dark,' he says.",
  ]);
  return { sound: 'blip' };
}

/**
 * What a click on a hotspot does. `selected` is the id of the inventory item
 * in hand, or null. An item in hand is offered to the hotspot first; a plain
 * click runs the hotspot's own action. Returns the sound to play.
 */
export function interact(state, hotspotId, selected) {
  state.clicks += 1;
  // The oil can belongs in the lamp: offering it anywhere else gets a shrug.
  if (selected === 'oil' && hotspotId !== 'lantern') {
    openDialogue(state, 'Wren', ['The oil can won\'t help here. The lamp is what needs it.']);
    return { sound: 'blip' };
  }
  // Matches belong to the lamp too, once it is full.
  if (selected === 'matches' && hotspotId !== 'lantern') {
    openDialogue(state, 'Wren', ['Best keep the matches for the lamp. One spark is all it takes.']);
    return { sound: 'blip' };
  }
  switch (hotspotId) {
    case 'bram': return talkToBram(state);
    case 'cupboard': return openCupboard(state);
    case 'lantern': return useLantern(state);
    case 'cat': return petCat(state);
    case 'chart': return readChart(state);
    case 'door': return tryDoor(state);
    default: return { sound: 'blip' };
  }
}

/** The lamp is lit and its moment has passed: the game is won. */
export function hasWon(state) {
  return state.flags.lanternLit && state.now - state.wonAt > 1500;
}
