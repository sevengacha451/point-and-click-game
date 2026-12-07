// Constants for The Last Light of Gullwick: canvas, palette, layout, hotspots.
// One painted scene: the lighthouse keeper's cottage porch at dusk, the dark
// lighthouse on the headland, and the Merryweather out on the water.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const PALETTE = {
  skyTop: '#141b33',
  skyMid: '#2e2a4e',
  skyLow: '#7a4a34',
  horizonGlow: '#e8905a',
  seaDeep: '#16283e',
  seaLight: '#274b63',
  moon: '#f2e8c8',
  star: '#dfe6ff',
  cliff: '#232033',
  cottageWall: '#6b4a3a',
  cottageRoof: '#33241f',
  windowGlow: '#ffca7a',
  tower: '#e8e0d0',
  towerBand: '#a63a2e',
  lampRoom: '#23232e',
  beam: 'rgba(255, 214, 122, 0.5)',
  wood: '#4a3428',
  brass: '#c9973f',
  parchment: '#f2e6c8',
  ink: '#2e2620',
  teal: '#2e7f7a',
  scarf: '#c23b2e',
};

export const LAYOUT = {
  horizonY: 430,
  seaBottom: 530,
  // The inventory strip along the bottom of the screen.
  inventoryY: 650,
  inventoryHeight: 70,
  // The dialogue box sits at the top of the scene, so the speaker, the
  // hotspots and the characters stay visible while someone talks.
  dialogue: { x: 240, y: 24, w: 760, h: 148 },
};

// Hotspots: id, label, verb, centre and radius. Three or more must read as
// usable at a glance: the lantern, the cupboard and Old Bram carry the game.
export const HOTSPOTS = [
  { id: 'lantern', label: 'Brass lantern', verb: 'Light', x: 648, y: 468, r: 48 },
  { id: 'cupboard', label: 'Oil cupboard', verb: 'Open', x: 452, y: 502, r: 44 },
  { id: 'bram', label: 'Old Bram', verb: 'Talk', x: 372, y: 516, r: 50 },
  { id: 'door', label: 'Lighthouse door', verb: 'Open', x: 1012, y: 542, r: 42 },
  { id: 'cat', label: 'Mackerel the cat', verb: 'Pet', x: 296, y: 628, r: 30 },
  { id: 'chart', label: 'Tide chart', verb: 'Read', x: 178, y: 424, r: 36 },
];

// The Merryweather sails in across the open water, left of the headland, as
// the lamp's story advances — never behind the lighthouse tower.
export const SHIP = { startX: 940, endX: 700, y: 470 };
export const BEAM_LENGTH = 620;
