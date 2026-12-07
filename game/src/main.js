// Entry point for The Last Light of Gullwick: boot the canvas, wire the
// pointer, and run the frame loop. Played with keyboard and mouse; M mutes,
// Escape closes an open dialogue.
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { createGame, advanceDialogue, freshPlay } from './state.js';
import { interact, hasWon } from './world.js';
import { drawScene } from './render.js';
import { applyShot } from './shots.js';
import { ensureAudio, playSound } from './audio.js';
import { clickTarget, handlePointerMove } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');

let state = createGame(seed);
if (shot) state = applyShot(state, shot);

canvas.addEventListener('pointermove', (event) => {
  if (state.screen === 'play') handlePointerMove(canvas, state, event);
});

canvas.addEventListener('click', (event) => {
  ensureAudio();
  if (state.screen === 'title') {
    state.screen = 'play';
    state.startedAt = state.now;
    playSound('blip', state.muted);
    return;
  }
  if (state.screen === 'win') {
    state = freshPlay(seed);
    state.startedAt = state.now;
    playSound('blip', state.muted);
    return;
  }
  const target = clickTarget(canvas, state, event);
  if (target.kind === 'dialogue') {
    advanceDialogue(state);
    playSound('blip', state.muted);
    return;
  }
  if (target.kind === 'item') {
    state.selected = state.selected === target.id ? null : target.id;
    playSound('blip', state.muted);
    return;
  }
  if (target.kind === 'hotspot') {
    const result = interact(state, target.id, state.selected);
    playSound(result.sound, state.muted);
    return;
  }
  state.selected = null;
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') state.muted = !state.muted;
  if (event.key === 'Escape' && state.dialogue) state.dialogue = null;
});

// The frame loop: in a ?shot= scene the animation time is frozen, so the
// frame is identical on every run; in play it follows the clock.
function frame(t) {
  if (!shot) state.now = t;
  drawScene(ctx, state);
  if (state.screen === 'play' && hasWon(state)) state.screen = 'win';
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// For play-testing from the console and the screenshot harness.
window.__gullwick = {
  get state() {
    return state;
  },
  canvas,
};
