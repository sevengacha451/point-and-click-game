// All canvas drawing for The Last Light of Gullwick: the painted dusk scene,
// the characters, the hotspots, the dialogue box, the inventory strip and the
// title and win screens. Art is drawn with shapes and gradients only — no
// image files, no network.
import { CANVAS_WIDTH, CANVAS_HEIGHT, PALETTE, LAYOUT, HOTSPOTS, SHIP, BEAM_LENGTH } from './config.js';
import { mulberry32, range } from './random.js';
import { shipProgress, stageOf } from './state.js';

// The star field and the fog banks are fixed by the seed, so every run of a
// seed paints the same sky.
const skyCache = new Map();
function skyField(seed) {
  if (!skyCache.has(seed)) {
    const rand = mulberry32(seed * 7919 + 13);
    const stars = [];
    for (let i = 0; i < 110; i += 1) {
      stars.push({ x: range(rand, 0, CANVAS_WIDTH), y: range(rand, 0, 380), r: range(rand, 0.6, 1.9), phase: range(rand, 0, 6.28) });
    }
    const fog = [];
    for (let i = 0; i < 7; i += 1) {
      fog.push({ x: range(rand, 0, CANVAS_WIDTH), y: range(rand, 440, 520), w: range(rand, 180, 340), h: range(rand, 18, 40), speed: range(rand, 4, 11) });
    }
    skyCache.set(seed, { stars, fog });
  }
  return skyCache.get(seed);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(next).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function drawSky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, LAYOUT.horizonY);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.85, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizonGlow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_WIDTH, LAYOUT.horizonY + 2);
  const { stars } = skyField(state.seed);
  for (const s of stars) {
    const twinkle = 0.45 + 0.4 * Math.sin(state.now / 700 + s.phase);
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The moon, high over the water.
  const mg = ctx.createRadialGradient(1120, 110, 8, 1120, 110, 64);
  mg.addColorStop(0, 'rgba(242, 232, 200, 0.9)');
  mg.addColorStop(0.35, 'rgba(242, 232, 200, 0.28)');
  mg.addColorStop(1, 'rgba(242, 232, 200, 0)');
  ctx.fillStyle = mg;
  ctx.fillRect(1040, 30, 160, 160);
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(1120, 110, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180, 170, 140, 0.5)';
  ctx.beginPath();
  ctx.arc(1112, 104, 6, 0, Math.PI * 2);
  ctx.arc(1128, 118, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawSea(ctx, state) {
  const g = ctx.createLinearGradient(0, LAYOUT.horizonY, 0, LAYOUT.seaBottom);
  g.addColorStop(0, PALETTE.seaLight);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, LAYOUT.horizonY, CANVAS_WIDTH, LAYOUT.seaBottom - LAYOUT.horizonY);
  // Shimmer lines drifting on the water.
  ctx.strokeStyle = 'rgba(216, 160, 90, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    const y = LAYOUT.horizonY + 12 + i * 11;
    const drift = ((state.now / 90 + i * 137) % 220) - 110;
    const x = 180 + ((i * 173) % 900) + drift;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 70 + (i % 3) * 26, y);
    ctx.stroke();
  }
  // The Merryweather, sailing in as the story advances.
  const p = shipProgress(state);
  const sx = SHIP.startX + (SHIP.endX - SHIP.startX) * p;
  const sy = SHIP.y + Math.sin(state.now / 900) * 2;
  ctx.fillStyle = '#101018';
  ctx.beginPath();
  ctx.moveTo(sx - 34, sy);
  ctx.lineTo(sx + 34, sy);
  ctx.lineTo(sx + 24, sy + 12);
  ctx.lineTo(sx - 24, sy + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(sx - 2, sy - 34, 4, 34);
  ctx.beginPath();
  ctx.moveTo(sx + 2, sy - 32);
  ctx.lineTo(sx + 26, sy - 6);
  ctx.lineTo(sx + 2, sy - 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffca7a';
  ctx.beginPath();
  ctx.arc(sx, sy - 8, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawHeadland(ctx) {
  ctx.fillStyle = PALETTE.cliff;
  ctx.beginPath();
  ctx.moveTo(930, 720);
  ctx.lineTo(960, 520);
  ctx.lineTo(1010, 470);
  ctx.lineTo(1100, 460);
  ctx.lineTo(1180, 500);
  ctx.lineTo(1280, 540);
  ctx.lineTo(1280, 720);
  ctx.closePath();
  ctx.fill();
  // Rocks at the waterline.
  ctx.fillStyle = '#1a1826';
  ctx.beginPath();
  ctx.ellipse(880, 560, 60, 22, 0, 0, Math.PI * 2);
  ctx.ellipse(1220, 600, 80, 26, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawLighthouse(ctx, state) {
  const lit = state.flags.lanternLit;
  const tx = 1000;
  const tw = 66;
  // Tower with two red bands.
  ctx.fillStyle = PALETTE.tower;
  ctx.fillRect(tx, 180, tw, 320);
  ctx.fillStyle = PALETTE.towerBand;
  ctx.fillRect(tx, 250, tw, 34);
  ctx.fillRect(tx, 360, tw, 34);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fillRect(tx + tw - 12, 180, 12, 320);
  // Gallery and lamp room.
  ctx.fillStyle = '#1c1c26';
  ctx.fillRect(tx - 8, 168, tw + 16, 14);
  ctx.fillStyle = lit ? '#ffd27a' : PALETTE.lampRoom;
  ctx.fillRect(tx + 6, 138, tw - 12, 30);
  ctx.fillStyle = '#1c1c26';
  ctx.fillRect(tx + 2, 132, tw - 4, 6);
  ctx.beginPath();
  ctx.moveTo(tx + 2, 132);
  ctx.lineTo(tx + tw / 2, 108);
  ctx.lineTo(tx + tw - 2, 132);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    ctx.fillStyle = 'rgba(255, 210, 122, 0.85)';
    ctx.beginPath();
    ctx.arc(tx + tw / 2, 153, 10, 0, Math.PI * 2);
    ctx.fill();
    // The beam sweeps slow across the bay.
    const angle = -0.42 + 0.36 * Math.sin(state.now / 2600);
    const bx = tx + tw / 2;
    const by = 153;
    const spread = 0.16;
    const grad = ctx.createLinearGradient(bx, by, bx - BEAM_LENGTH, by);
    grad.addColorStop(0, 'rgba(255, 214, 122, 0.5)');
    grad.addColorStop(1, 'rgba(255, 214, 122, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - BEAM_LENGTH * Math.cos(angle - spread), by + BEAM_LENGTH * Math.sin(angle - spread));
    ctx.lineTo(bx - BEAM_LENGTH * Math.cos(angle + spread), by + BEAM_LENGTH * Math.sin(angle + spread));
    ctx.closePath();
    ctx.fill();
  }
}

function drawCottage(ctx, state) {
  // Walls and roof.
  ctx.fillStyle = PALETTE.cottageWall;
  ctx.fillRect(60, 400, 370, 200);
  ctx.fillStyle = PALETTE.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(40, 404);
  ctx.lineTo(245, 330);
  ctx.lineTo(450, 404);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(60, 400, 370, 10);
  // Warm window.
  ctx.fillStyle = '#2a1c12';
  ctx.fillRect(118, 440, 84, 72);
  ctx.fillStyle = PALETTE.windowGlow;
  ctx.fillRect(124, 446, 72, 60);
  ctx.fillStyle = '#2a1c12';
  ctx.fillRect(156, 446, 6, 60);
  ctx.fillRect(124, 472, 72, 6);
  // Door.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(330, 470, 66, 130);
  ctx.fillStyle = '#2a1c12';
  ctx.fillRect(330, 470, 66, 8);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(388, 540, 4, 0, Math.PI * 2);
  ctx.fill();
  // Porch steps.
  ctx.fillStyle = '#3a2c26';
  ctx.fillRect(300, 600, 190, 16);
  ctx.fillRect(280, 616, 230, 16);
  // The tide chart, nailed to the wall.
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillRect(152, 398, 56, 52);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(152, 398, 56, 52);
  ctx.strokeStyle = '#2e4a6b';
  ctx.beginPath();
  ctx.moveTo(158, 438);
  ctx.lineTo(202, 412);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('TIDE', 164, 414);
  // The oil cupboard beside the door.
  ctx.fillStyle = state.flags.cupboardOpen ? '#5a3d2c' : PALETTE.wood;
  ctx.fillRect(416, 470, 62, 96);
  ctx.strokeStyle = '#2a1c12';
  ctx.lineWidth = 2;
  ctx.strokeRect(416, 470, 62, 96);
  ctx.beginPath();
  ctx.moveTo(447, 470);
  ctx.lineTo(447, 566);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(440, 518, 3.5, 0, Math.PI * 2);
  ctx.arc(454, 518, 3.5, 0, Math.PI * 2);
  ctx.fill();
  if (!state.flags.cupboardOpen) {
    ctx.fillStyle = 'rgba(255, 210, 122, 0.12)';
    ctx.fillRect(416, 470, 62, 96);
  }
}

function drawLantern(ctx, state) {
  // The post on the path.
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(644, 380, 8, 240);
  ctx.beginPath();
  ctx.moveTo(644, 380);
  ctx.lineTo(672, 380);
  ctx.lineTo(672, 392);
  ctx.lineTo(644, 392);
  ctx.closePath();
  ctx.fill();
  // The brass lantern, hanging from the arm.
  const lx = 648;
  const ly = 468;
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(668, 392);
  ctx.lineTo(668, 428);
  ctx.stroke();
  const lit = state.flags.lanternLit;
  const filled = state.flags.lanternFilled;
  if (lit) {
    const g = ctx.createRadialGradient(lx, ly, 4, lx, ly, 90);
    g.addColorStop(0, 'rgba(255, 210, 122, 0.75)');
    g.addColorStop(1, 'rgba(255, 210, 122, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(lx - 90, ly - 90, 180, 180);
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(lx - 16, ly - 24, 32, 48);
  ctx.fillStyle = lit ? '#ffe9a8' : filled ? '#8a6a3a' : '#3a2e1e';
  ctx.fillRect(lx - 11, ly - 16, 22, 32);
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(lx - 16, ly - 28, 32, 6);
  ctx.fillRect(lx - 16, ly + 22, 32, 5);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(lx, ly - 28, 5, Math.PI, 0);
  ctx.fill();
}

function drawBram(ctx, state) {
  const x = 372;
  const y = 516;
  // Stool.
  ctx.fillStyle = '#3a2c22';
  ctx.fillRect(x - 22, y + 34, 44, 10);
  ctx.fillRect(x - 18, y + 44, 6, 26);
  ctx.fillRect(x + 12, y + 44, 6, 26);
  // Coat, seated bulk.
  ctx.fillStyle = '#5a4632';
  ctx.beginPath();
  ctx.moveTo(x - 30, y + 36);
  ctx.quadraticCurveTo(x - 34, y - 18, x, y - 22);
  ctx.quadraticCurveTo(x + 34, y - 18, x + 30, y + 36);
  ctx.closePath();
  ctx.fill();
  // Grey beard.
  ctx.fillStyle = '#cfc8bd';
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 8);
  ctx.lineTo(x + 12, y - 8);
  ctx.lineTo(x, y + 18);
  ctx.closePath();
  ctx.fill();
  // Head and cap.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x, y - 22, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3a2a';
  ctx.beginPath();
  ctx.arc(x, y - 28, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 16, y - 30, 32, 5);
  // Pipe with a curl of smoke.
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 12, y - 12);
  ctx.lineTo(x + 26, y - 6);
  ctx.stroke();
  const puff = 3 + Math.sin(state.now / 500) * 1.5;
  ctx.strokeStyle = 'rgba(220, 220, 230, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 26, y - 8);
  ctx.quadraticCurveTo(x + 30, y - 18, x + 26 + puff, y - 26);
  ctx.stroke();
}

function drawWren(ctx, state) {
  const x = 560;
  const y = 600;
  const bob = Math.sin(state.now / 600) * 1.5;
  // Boots and legs.
  ctx.fillStyle = '#2a2018';
  ctx.fillRect(x - 12, y - 22, 9, 22);
  ctx.fillRect(x + 3, y - 22, 9, 22);
  // Teal coat.
  ctx.fillStyle = PALETTE.teal;
  ctx.beginPath();
  ctx.moveTo(x - 18, y - 20);
  ctx.quadraticCurveTo(x - 20, y - 58, x, y - 62);
  ctx.quadraticCurveTo(x + 20, y - 58, x + 18, y - 20);
  ctx.closePath();
  ctx.fill();
  // Red scarf, fluttering.
  ctx.fillStyle = PALETTE.scarf;
  ctx.fillRect(x - 12, y - 62, 26, 8);
  ctx.beginPath();
  ctx.moveTo(x + 10, y - 58);
  ctx.quadraticCurveTo(x + 26 + bob, y - 52, x + 24, y - 44);
  ctx.quadraticCurveTo(x + 14, y - 48, x + 10, y - 52);
  ctx.closePath();
  ctx.fill();
  // Head and cap.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x, y - 74, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e4a3a';
  ctx.beginPath();
  ctx.arc(x, y - 78, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 2, y - 80, 20, 5);
  // The lamp-lighter's satchel.
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(x - 26, y - 44, 12, 16);
}

function drawCat(ctx, state) {
  const x = 296;
  const y = 628;
  const breathe = Math.sin(state.now / 800) * 1.5;
  ctx.fillStyle = '#3a3a44';
  // Curled body.
  ctx.beginPath();
  ctx.ellipse(x, y, 24, 13 + breathe * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head with ears.
  ctx.beginPath();
  ctx.arc(x + 20, y - 8, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 12, y - 14);
  ctx.lineTo(x + 15, y - 22);
  ctx.lineTo(x + 19, y - 14);
  ctx.moveTo(x + 22, y - 15);
  ctx.lineTo(x + 26, y - 22);
  ctx.lineTo(x + 29, y - 14);
  ctx.fill();
  // Tail curled around.
  ctx.strokeStyle = '#3a3a44';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x - 14, y + 4, 12, 0.3, 2.4);
  ctx.stroke();
  // Amber eyes.
  ctx.fillStyle = '#e8a83a';
  ctx.beginPath();
  ctx.arc(x + 17, y - 9, 1.8, 0, Math.PI * 2);
  ctx.arc(x + 23, y - 9, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawFog(ctx, state) {
  const { fog } = skyField(state.seed);
  for (const f of fog) {
    const x = ((f.x + state.now / 1000 * f.speed) % (CANVAS_WIDTH + 400)) - 200;
    const g = ctx.createRadialGradient(x, f.y, 4, x, f.y, f.w / 2);
    g.addColorStop(0, 'rgba(200, 205, 225, 0.05)');
    g.addColorStop(1, 'rgba(200, 205, 225, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, f.y, f.w / 2, f.h, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function sparkle(ctx, x, y, r, now, phase) {
  const s = r * (0.7 + 0.3 * Math.sin(now / 500 + phase));
  ctx.strokeStyle = 'rgba(255, 220, 140, 0.9)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - s, y);
  ctx.lineTo(x + s, y);
  ctx.moveTo(x, y - s);
  ctx.lineTo(x, y + s);
  ctx.stroke();
}

function drawHotspots(ctx, state) {
  for (const spot of HOTSPOTS) {
    const isHover = state.hover === spot.id;
    sparkle(ctx, spot.x, spot.y - spot.r - 6, 7, state.now, spot.x);
    if (isHover) {
      ctx.strokeStyle = 'rgba(255, 220, 140, 0.95)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, spot.r + 4, 0, Math.PI * 2);
      ctx.stroke();
      // The cursor's label: verb and name, so it says what answers back.
      ctx.font = 'bold 15px Georgia, serif';
      const text = `${spot.verb} · ${spot.label}`;
      const w = ctx.measureText(text).width + 20;
      const lx = Math.min(Math.max(spot.x - w / 2, 8), CANVAS_WIDTH - w - 8);
      const ly = Math.max(spot.y - spot.r - 44, 8);
      ctx.fillStyle = 'rgba(20, 16, 28, 0.88)';
      roundRect(ctx, lx, ly, w, 28, 8);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.fillText(text, lx + 10, ly + 19);
    }
  }
}

function drawDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  const box = LAYOUT.dialogue;
  ctx.fillStyle = 'rgba(20, 16, 28, 0.72)';
  roundRect(ctx, box.x - 6, box.y - 6, box.w + 12, box.h + 12, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.parchment;
  roundRect(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 2;
  roundRect(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.stroke();
  ctx.fillStyle = '#8a2f2e';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(d.speaker.toUpperCase(), box.x + 20, box.y + 28);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, d.lines[d.index], box.w - 40);
  lines.forEach((line, i) => ctx.fillText(line, box.x + 20, box.y + 56 + i * 24));
  if (d.lines.length > 1) {
    ctx.fillStyle = '#8a7a5a';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(d.index + 1 < d.lines.length ? 'click to continue ▸' : 'click to close ✕', box.x + box.w - 150, box.y + box.h - 12);
  }
}

function drawOilCan(ctx, x, y, empty) {
  ctx.fillStyle = '#3a3a44';
  ctx.fillRect(x + 4, y + 14, 26, 22);
  ctx.fillStyle = empty ? '#6a6a72' : '#c9973f';
  ctx.fillRect(x + 8, y + 18, 18, 14);
  ctx.strokeStyle = '#2a2a30';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 20);
  ctx.lineTo(x + 42, y + 8);
  ctx.lineTo(x + 46, y + 12);
  ctx.lineTo(x + 32, y + 26);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 10, y + 14, 7, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#2a2a30';
  ctx.fillRect(x + 26, y + 6, 6, 8);
}

function drawMatchbox(ctx, x, y) {
  ctx.fillStyle = '#a63a2e';
  ctx.fillRect(x + 4, y + 16, 34, 18);
  ctx.fillStyle = '#f2e6c8';
  ctx.fillRect(x + 4, y + 16, 34, 6);
  ctx.fillStyle = '#2e2620';
  ctx.fillRect(x + 10, y + 4, 3, 12);
  ctx.fillRect(x + 18, y + 2, 3, 14);
  ctx.fillRect(x + 26, y + 5, 3, 11);
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.arc(x + 11, y + 3, 2, 0, Math.PI * 2);
  ctx.arc(x + 19, y + 1, 2, 0, Math.PI * 2);
  ctx.arc(x + 27, y + 4, 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawInventory(ctx, state) {
  const { inventoryY, inventoryHeight } = LAYOUT;
  ctx.fillStyle = 'rgba(16, 12, 26, 0.92)';
  ctx.fillRect(0, inventoryY, CANVAS_WIDTH, inventoryHeight);
  ctx.fillStyle = 'rgba(255, 220, 140, 0.25)';
  ctx.fillRect(0, inventoryY, CANVAS_WIDTH, 2);
  ctx.fillStyle = '#c9b896';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('INVENTORY', 24, inventoryY + 26);
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = '#8a7f6a';
  ctx.fillText('Click an item, then click where it belongs.', 24, inventoryY + 48);
  const slotSize = 56;
  const gap = 16;
  const total = state.inventory.length * slotSize + (state.inventory.length - 1) * gap;
  let sx = (CANVAS_WIDTH - total) / 2;
  for (const item of state.inventory) {
    const selected = state.selected === item.id;
    ctx.fillStyle = selected ? 'rgba(255, 210, 122, 0.28)' : 'rgba(255, 255, 255, 0.07)';
    roundRect(ctx, sx, inventoryY + 7, slotSize, slotSize, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd27a' : 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    roundRect(ctx, sx, inventoryY + 7, slotSize, slotSize, 8);
    ctx.stroke();
    if (item.id === 'oil') drawOilCan(ctx, sx + 5, inventoryY + 12, item.empty);
    else drawMatchbox(ctx, sx + 5, inventoryY + 14);
    ctx.fillStyle = '#e8dcc0';
    ctx.font = '12px Georgia, serif';
    const label = item.empty ? `${item.name} (empty)` : item.name;
    const lw = ctx.measureText(label).width;
    ctx.fillText(label, sx + slotSize / 2 - lw / 2, inventoryY + inventoryHeight - 8);
    sx += slotSize + gap;
  }
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(10, 10, 30, 0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2e6c8';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('THE LAST LIGHT', CANVAS_WIDTH / 2, 240);
  ctx.fillText('OF GULLWICK', CANVAS_WIDTH / 2, 302);
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('A point-and-click tale of one lamp, one ship, and one dark night.', CANVAS_WIDTH / 2, 348);
  const pulse = 0.6 + 0.4 * Math.sin(state.now / 450);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('— Click to begin —', CANVAS_WIDTH / 2, 420);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#c9b896';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Click what glints. Talk to Old Bram. Mind the wick.', CANVAS_WIDTH / 2, 470);
  ctx.textAlign = 'left';
}

function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(10, 10, 30, 0.45)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('THE MERRYWEATHER', CANVAS_WIDTH / 2, 250);
  ctx.fillText('TURNS FOR HOME', CANVAS_WIDTH / 2, 300);
  ctx.fillStyle = '#f2e6c8';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('The light is lit. Gullwick keeps its lamp — and its ship.', CANVAS_WIDTH / 2, 346);
  const seconds = Math.max(1, Math.round((state.wonAt - state.startedAt) / 1000));
  ctx.font = '17px Georgia, serif';
  ctx.fillText(`Lit in ${seconds} seconds · ${state.clicks} clicks`, CANVAS_WIDTH / 2, 392);
  const pulse = 0.6 + 0.4 * Math.sin(state.now / 450);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('— Click to play again —', CANVAS_WIDTH / 2, 452);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

/** Paint one frame of the game. */
export function drawScene(ctx, state) {
  drawSky(ctx, state);
  drawSea(ctx, state);
  drawHeadland(ctx);
  drawLighthouse(ctx, state);
  drawCottage(ctx, state);
  drawLantern(ctx, state);
  drawBram(ctx, state);
  drawWren(ctx, state);
  drawCat(ctx, state);
  drawFog(ctx, state);
  if (state.screen === 'play') {
    drawHotspots(ctx, state);
    drawDialogue(ctx, state);
    drawInventory(ctx, state);
  } else if (state.screen === 'title') {
    drawTitle(ctx, state);
  } else if (state.screen === 'win') {
    drawInventory(ctx, state);
    drawWin(ctx, state);
  }
}
