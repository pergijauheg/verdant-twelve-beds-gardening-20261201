// render.js — draws the whole game on one canvas: top bar with the
// season calendar, seed pouch + harvest basket on the left, toolbox +
// shop + upgrades on the right, the 12 beds in the middle, and the
// gardener with the watering can at the bottom. All vector art, no images.
import {
  CANVAS_W, CANVAS_H, GARDEN_X, GARDEN_Y, BED_W, BED_H, BED_GAP_X, BED_GAP_Y,
  LEFT_X, LEFT_W, RIGHT_X, RIGHT_W, TOP_H, BOTTOM_Y,
} from './config.js';
import { CROPS, cropById, growthStage } from './crops.js';
import { SEASONS, WEATHERS, dayInSeason, nextSeasonName, seasonAt } from './seasons.js';
import { bedCrop, bedReady, bedStage } from './garden.js';
import { UPGRADES } from './shop.js';

const STAGE_LABEL = ['Seed', 'Sprout', 'Young', 'Grown', 'READY!'];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 'normal'} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Small vector season icon: sprout / sun / leaf / snowflake.
function drawSeasonIcon(ctx, x, y, seasonId, size) {
  ctx.save();
  ctx.translate(x, y);
  if (seasonId === 'spring') {
    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.4);
    ctx.lineTo(0, -size * 0.2);
    ctx.stroke();
    leaf(ctx, 0, -size * 0.25, size * 0.7, -0.7, '#4caf50');
    leaf(ctx, 0, -size * 0.25, size * 0.7, 0.7, '#66bb6a');
  } else if (seasonId === 'summer') {
    circle(ctx, 0, 0, size * 0.32, '#ffbf00');
    ctx.strokeStyle = '#ffbf00';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * size * 0.45, Math.sin(a) * size * 0.45);
      ctx.lineTo(Math.cos(a) * size * 0.62, Math.sin(a) * size * 0.62);
      ctx.stroke();
    }
  } else if (seasonId === 'autumn') {
    leaf(ctx, 0, 0, size, -0.5, '#d97b29');
    leaf(ctx, 0, 0, size * 0.8, 0.6, '#e8a33d');
  } else {
    ctx.strokeStyle = '#5b8fb9';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i += 1) {
      const a = (i / 3) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -size * 0.5, Math.sin(a) * -size * 0.5);
      ctx.lineTo(Math.cos(a) * size * 0.5, Math.sin(a) * size * 0.5);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawWeatherIcon(ctx, x, y, weather, size) {
  if (weather === 'sunny') {
    circle(ctx, x, y, size * 0.3, '#ffbf00');
    return;
  }
  // cloud body
  ctx.fillStyle = weather === 'rainy' ? '#7d9bb5' : '#b8c4cc';
  ctx.beginPath();
  ctx.arc(x - size * 0.25, y, size * 0.28, 0, Math.PI * 2);
  ctx.arc(x + size * 0.25, y, size * 0.28, 0, Math.PI * 2);
  ctx.arc(x, y - size * 0.18, size * 0.3, 0, Math.PI * 2);
  ctx.fill();
  if (weather === 'rainy') {
    ctx.strokeStyle = '#4a90d9';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + i * size * 0.3, y + size * 0.32);
      ctx.lineTo(x + i * size * 0.3 - 2, y + size * 0.55);
      ctx.stroke();
    }
  }
}

// A watering can, drawn at (x, y) pointing right, tilted when pouring.
function drawWateringCan(ctx, x, y, scale, tilt, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);
  ctx.fillStyle = color || '#3f7fbf';
  rr(ctx, -16, -10, 30, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#2f6396';
  ctx.fillRect(-16, -10, 30, 5);
  // spout
  ctx.beginPath();
  ctx.moveTo(12, -4);
  ctx.lineTo(30, -14);
  ctx.lineTo(32, -8);
  ctx.lineTo(14, 2);
  ctx.closePath();
  ctx.fill();
  // rose head
  circle(ctx, 33, -12, 5, '#2f6396');
  // handle
  ctx.strokeStyle = '#2f6396';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-16, 0, 9, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

function drawDroplets(ctx, x, y, t) {
  ctx.fillStyle = '#4a90d9';
  for (let i = 0; i < 5; i += 1) {
    const dy = ((t / 300 + i * 0.22) % 1) * 34;
    const dx = (i - 2) * 7;
    ctx.beginPath();
    ctx.ellipse(x + dx, y + dy, 2.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// One plant at a growth stage, rooted at (x, y) = soil line centre.
function drawPlant(ctx, crop, stage, x, y, t) {
  const s = stage;
  const sway = Math.sin(t / 700 + x) * 0.03;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  if (s === 0) {
    ctx.fillStyle = '#5d3820';
    ctx.beginPath();
    ctx.ellipse(0, -2, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    circle(ctx, -5, -4, 2.5, '#e8d8a8');
    circle(ctx, 3, -5, 2.5, '#e8d8a8');
    circle(ctx, 8, -3, 2.5, '#e8d8a8');
  } else if (s === 1) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -12);
    ctx.stroke();
    leaf(ctx, 0, -12, 14, -0.6, crop.leaf);
    leaf(ctx, 0, -12, 14, 0.6, crop.leaf);
  } else if (s === 2) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -22);
    ctx.stroke();
    leaf(ctx, 0, -14, 20, -0.8, crop.leaf);
    leaf(ctx, 0, -16, 20, 0.1, crop.leaf);
    leaf(ctx, 0, -14, 20, 0.9, crop.leaf);
  } else {
    drawMaturePlant(ctx, crop, s, t);
  }
  ctx.restore();
}

function drawMaturePlant(ctx, crop, stage, t) {
  const tall = crop.shape === 'tall';
  const h = tall ? 52 : 34;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -h);
  ctx.stroke();
  leaf(ctx, 0, -h * 0.5, 26, -0.9, crop.leaf);
  leaf(ctx, 0, -h * 0.6, 26, 0.9, crop.leaf);
  leaf(ctx, 0, -h * 0.8, 22, -0.4, crop.leaf);
  leaf(ctx, 0, -h * 0.8, 22, 0.5, crop.leaf);
  const fruitN = stage === 4 ? 3 : 1;
  for (let i = 0; i < fruitN; i += 1) {
    const fx = (i - 1) * 13;
    const fy = -h - 4 + (i % 2) * 8;
    if (crop.shape === 'leafy') {
      circle(ctx, fx * 0.5, -h * 0.55, stage === 4 ? 15 : 10, crop.fruit);
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(fx * 0.5, -h * 0.55, stage === 4 ? 15 : 10, Math.PI * 0.9, Math.PI * 2.1);
      ctx.stroke();
    } else if (crop.shape === 'tall') {
      ctx.fillStyle = crop.fruit;
      rr(ctx, fx - 5, fy - 2, 10, 20, 5);
      ctx.fill();
      ctx.fillStyle = '#e8b93a';
      ctx.fillRect(fx - 5, fy + 4, 10, 2);
    } else if (crop.shape === 'root') {
      circle(ctx, fx, -6, stage === 4 ? 8 : 5, crop.fruit);
    } else {
      circle(ctx, fx, fy, stage === 4 ? 8 : 5, crop.fruit);
      circle(ctx, fx - 2, fy - 2, 2, 'rgba(255,255,255,0.55)');
    }
  }
  if (stage === 4) {
    // sparkle: ready to pick!
    const tw = 0.5 + 0.5 * Math.sin(t / 180);
    ctx.fillStyle = `rgba(255, 215, 0, ${0.5 + tw * 0.5})`;
    for (const [sx, sy] of [[-26, -h - 14], [26, -h - 20], [0, -h - 30]]) {
      ctx.beginPath();
      ctx.moveTo(sx, sy - 5);
      ctx.lineTo(sx + 2, sy);
      ctx.lineTo(sx, sy + 5);
      ctx.lineTo(sx - 2, sy);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function bedRect(index) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  return {
    x: GARDEN_X + col * (BED_W + BED_GAP_X),
    y: GARDEN_Y + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

export function drawGame(ctx, state, t) {
  const season = seasonAt(state.seasonIndex);
  state.clickables = [];

  // Sky + grass.
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = season.ground;
  ctx.fillRect(0, TOP_H, CANVAS_W, CANVAS_H - TOP_H);

  drawTopBar(ctx, state, season, t);
  drawLeftPanel(ctx, state);
  drawRightPanel(ctx, state);
  drawGarden(ctx, state, t);
  drawBottomBar(ctx, state, t);

  if (state.showHelp) drawHelpOverlay(ctx, state);
  if (state.daySummary) drawDaySummary(ctx, state);
  drawCursorCan(ctx, state, t);
}

function drawTopBar(ctx, state, season, t) {
  ctx.fillStyle = '#2e5d34';
  ctx.fillRect(0, 0, CANVAS_W, TOP_H);
  ctx.fillStyle = '#f7efc9';
  text(ctx, 'TWELVE BEDS, FOUR SEASONS', 16, 24, 24, '#f7efc9', 'bold');
  text(ctx, 'Verdant Acres  ·  a 12-bed gardening game', 16, 50, 13, '#cfe8c0', 'normal');

  // Season calendar — the heart of the top bar.
  const calX = 460;
  const calY = 8;
  const calW = 360;
  const calH = 54;
  ctx.fillStyle = '#fff8e7';
  rr(ctx, calX, calY, calW, calH, 10);
  ctx.fill();
  ctx.strokeStyle = season.accent;
  ctx.lineWidth = 2;
  rr(ctx, calX, calY, calW, calH, 10);
  ctx.stroke();
  drawSeasonIcon(ctx, calX + 26, calY + 27, season.id, 30);
  text(ctx, `${season.name.toUpperCase()}  ·  Day ${dayInSeason(state.day)} of 7`, calX + 50, calY + 18, 16, '#2e3d24', 'bold');
  text(ctx, `Year day ${state.day}  ·  Next: ${nextSeasonName(state.seasonIndex)}`, calX + 50, calY + 40, 12, '#5d6b52', 'normal');
  drawWeatherIcon(ctx, calX + calW - 66, calY + 16, state.weather, 26);
  text(ctx, WEATHERS[state.weather].label, calX + calW - 48, calY + 16, 12, '#2e3d24', 'bold');

  // Coins + score: a drawn gold coin, never an emoji (headless fonts).
  circle(ctx, 848, 22, 9, '#ffd94d');
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(848, 22, 9, 0, Math.PI * 2);
  ctx.stroke();
  text(ctx, 'c', 848, 23, 12, '#7a5c00', 'bold', 'center');
  text(ctx, `${state.coins} coins`, 864, 22, 17, '#ffd94d', 'bold');
  text(ctx, `Score ${state.score}`, 864, 48, 13, '#f7efc9', 'normal');
  // End Day button.
  const bx = 1090;
  const by = 12;
  ctx.fillStyle = '#ffb703';
  rr(ctx, bx, by, 170, 46, 10);
  ctx.fill();
  text(ctx, 'END DAY  (T)', bx + 85, by + 24, 17, '#3a2a00', 'bold', 'center');
  state.clickables.push({ x: bx, y: by, w: 170, h: 46, action: 'endDay' });
}

function drawLeftPanel(ctx, state) {
  const x = LEFT_X;
  const y = 78;
  const w = LEFT_W;
  ctx.fillStyle = '#fff8e7';
  rr(ctx, x, y, w, 300, 10);
  ctx.fill();
  ctx.strokeStyle = '#b09a6a';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, 300, 10);
  ctx.stroke();
  text(ctx, 'SEED POUCH  (1–9)', x + 12, y + 18, 14, '#2e3d24', 'bold');
  CROPS.forEach((crop, i) => {
    const ry = y + 36 + i * 27;
    const count = state.seeds[crop.id] || 0;
    const selected = state.selectedSeed === crop.id;
    if (selected) {
      ctx.fillStyle = '#ffe9a8';
      rr(ctx, x + 6, ry - 12, w - 12, 25, 6);
      ctx.fill();
    }
    circle(ctx, x + 20, ry, 6, crop.fruit);
    text(ctx, crop.name, x + 32, ry, 13, '#2e3d24', selected ? 'bold' : 'normal');
    text(ctx, crop.season === 'spring' ? 'SP' : crop.season === 'summer' ? 'SU' : crop.season === 'autumn' ? 'AU' : 'WI', x + 118, ry, 10, '#7a6a4a', 'normal');
    text(ctx, `x${count}`, x + w - 14, ry, 13, count > 0 ? '#2e3d24' : '#b05555', 'bold', 'right');
    state.clickables.push({ x: x + 6, y: ry - 12, w: w - 12, h: 25, action: 'seed', arg: crop.id });
  });
  text(ctx, 'SP/SU/AU/WI = best season', x + 12, y + 288, 10, '#7a6a4a', 'normal');

  // Harvest basket.
  const by = y + 312;
  ctx.fillStyle = '#fff8e7';
  rr(ctx, x, by, w, 238, 10);
  ctx.fill();
  ctx.strokeStyle = '#b09a6a';
  rr(ctx, x, by, w, 238, 10);
  ctx.stroke();
  text(ctx, 'HARVEST BASKET', x + 12, by + 18, 14, '#2e3d24', 'bold');
  const got = CROPS.filter((c) => (state.harvest[c.id] || 0) > 0);
  if (got.length === 0) {
    text(ctx, 'Nothing picked yet.', x + 12, by + 48, 12, '#7a6a4a', 'normal');
    text(ctx, 'Harvest a READY crop', x + 12, by + 68, 12, '#7a6a4a', 'normal');
    text(ctx, 'to fill the basket.', x + 12, by + 86, 12, '#7a6a4a', 'normal');
  } else {
    const shown = got.slice(0, 7);
    shown.forEach((crop, i) => {
      const ry = by + 44 + i * 22;
      circle(ctx, x + 20, ry, 6, crop.fruit);
      text(ctx, crop.name, x + 32, ry, 13, '#2e3d24', 'normal');
      text(ctx, `x${state.harvest[crop.id]}`, x + w - 14, ry, 13, '#2e3d24', 'bold', 'right');
    });
    if (got.length > 7) text(ctx, `+${got.length - 7} more…`, x + 12, by + 44 + 7 * 22, 12, '#7a6a4a', 'normal');
  }
  const totalLine = by + 44 + Math.min(Math.max(got.length, 3), 7) * 22 + 14;
  ctx.strokeStyle = '#d8c9a0';
  ctx.beginPath();
  ctx.moveTo(x + 12, totalLine - 12);
  ctx.lineTo(x + w - 12, totalLine - 12);
  ctx.stroke();
  text(ctx, `Picked: ${state.totalHarvested}  ·  Earned: ${state.totalEarned} coins`, x + 12, totalLine + 6, 12, '#2e3d24', 'bold');
}

function drawRightPanel(ctx, state) {
  const x = RIGHT_X;
  const y = 78;
  const w = RIGHT_W;
  // Toolbox.
  ctx.fillStyle = '#fff8e7';
  rr(ctx, x, y, w, 150, 10);
  ctx.fill();
  ctx.strokeStyle = '#b09a6a';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, 150, 10);
  ctx.stroke();
  text(ctx, 'TOOLBOX  (Q / W / E)', x + 12, y + 18, 14, '#2e3d24', 'bold');
  const tools = [
    { id: 'plant', label: 'Trowel · Plant', key: 'Q' },
    { id: 'water', label: 'Watering Can', key: 'W' },
    { id: 'harvest', label: 'Basket · Pick', key: 'E' },
  ];
  tools.forEach((tool, i) => {
    const ry = y + 38 + i * 34;
    const active = state.tool === tool.id;
    ctx.fillStyle = active ? '#cde8b0' : '#f1e8cf';
    rr(ctx, x + 8, ry - 14, w - 16, 28, 7);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#4caf50';
      ctx.lineWidth = 2;
      rr(ctx, x + 8, ry - 14, w - 16, 28, 7);
      ctx.stroke();
    }
    if (tool.id === 'water') drawWateringCan(ctx, x + 26, ry, 0.55, active ? -0.5 : 0, '#3f7fbf');
    else if (tool.id === 'plant') {
      ctx.strokeStyle = '#7a4a2b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 20, ry + 6);
      ctx.lineTo(x + 32, ry - 8);
      ctx.stroke();
      ctx.fillStyle = '#9aa0a6';
      ctx.beginPath();
      ctx.moveTo(x + 32, ry - 8);
      ctx.lineTo(x + 38, ry - 2);
      ctx.lineTo(x + 34, ry + 2);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.strokeStyle = '#8a6d3b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x + 26, ry - 2, 8, 0, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 18, ry - 2);
      ctx.lineTo(x + 34, ry - 2);
      ctx.stroke();
    }
    text(ctx, tool.label, x + 44, ry, 13, '#2e3d24', active ? 'bold' : 'normal');
    text(ctx, active ? 'IN HAND' : tool.key, x + w - 12, ry, 11, active ? '#2e7d32' : '#7a6a4a', 'bold', 'right');
    state.clickables.push({ x: x + 8, y: ry - 14, w: w - 16, h: 28, action: 'tool', arg: tool.id });
  });

  // Seed shop.
  const sy = y + 162;
  ctx.fillStyle = '#fff8e7';
  rr(ctx, x, sy, w, 254, 10);
  ctx.fill();
  ctx.strokeStyle = '#b09a6a';
  rr(ctx, x, sy, w, 254, 10);
  ctx.stroke();
  text(ctx, 'SEED SHOP', x + 12, sy + 18, 14, '#2e3d24', 'bold');
  CROPS.forEach((crop, i) => {
    const ry = sy + 38 + i * 24;
    circle(ctx, x + 20, ry, 6, crop.fruit);
    text(ctx, crop.name, x + 32, ry, 12, '#2e3d24', 'normal');
    text(ctx, `${crop.seedCost}c`, x + 118, ry, 12, '#7a6a4a', 'normal');
    ctx.fillStyle = state.coins >= crop.seedCost ? '#4caf50' : '#c9c2ae';
    rr(ctx, x + 138, ry - 11, 52, 22, 6);
    ctx.fill();
    text(ctx, 'BUY', x + 164, ry, 11, '#ffffff', 'bold', 'center');
    state.clickables.push({ x: x + 138, y: ry - 11, w: 52, h: 22, action: 'buySeed', arg: crop.id });
  });

  // Upgrades.
  const uy = sy + 266;
  ctx.fillStyle = '#fff8e7';
  rr(ctx, x, uy, w, 120, 10);
  ctx.fill();
  ctx.strokeStyle = '#b09a6a';
  rr(ctx, x, uy, w, 120, 10);
  ctx.stroke();
  text(ctx, 'UPGRADES', x + 12, uy + 18, 14, '#2e3d24', 'bold');
  UPGRADES.forEach((up, i) => {
    const ry = uy + 40 + i * 30;
    const owned = state.upgrades[up.id];
    text(ctx, up.name, x + 12, ry - 4, 12, '#2e3d24', 'bold');
    text(ctx, up.blurb, x + 12, ry + 10, 10, '#7a6a4a', 'normal');
    ctx.fillStyle = owned ? '#9aa0a6' : state.coins >= up.cost ? '#ff8c1a' : '#c9c2ae';
    rr(ctx, x + 138, ry - 12, 52, 22, 6);
    ctx.fill();
    text(ctx, owned ? 'OWNED' : `${up.cost}c`, x + 164, ry - 1, 10, '#ffffff', 'bold', 'center');
    if (!owned) state.clickables.push({ x: x + 138, y: ry - 12, w: 52, h: 22, action: 'buyUpgrade', arg: up.id });
  });
}

function drawGarden(ctx, state, t) {
  // Garden frame.
  ctx.fillStyle = 'rgba(46, 93, 52, 0.25)';
  rr(ctx, GARDEN_X - 8, GARDEN_Y - 8, 4 * BED_W + 3 * BED_GAP_X + 16, 3 * BED_H + 2 * BED_GAP_Y + 16, 12);
  ctx.fill();
  state.beds.forEach((bed, i) => {
    const r = bedRect(i);
    drawBed(ctx, state, bed, r, i, t);
  });
}

function drawBed(ctx, state, bed, r, i, t) {
  const crop = bedCrop(bed);
  const ready = crop ? bedReady(bed) : false;
  const stage = crop ? bedStage(bed) : -1;
  // Soil: darker when damp, pale + cracked when thirsty.
  ctx.fillStyle = bed.damp ? '#5d3820' : '#8a5a35';
  rr(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.strokeStyle = ready ? '#ffd700' : '#6b4423';
  ctx.lineWidth = ready ? 3 : 2;
  rr(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.stroke();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let f = 1; f <= 3; f += 1) {
    ctx.beginPath();
    ctx.moveTo(r.x + 10, r.y + (r.h / 4) * f);
    ctx.lineTo(r.x + r.w - 10, r.y + (r.h / 4) * f);
    ctx.stroke();
  }
  // Bed number.
  text(ctx, `Bed ${i + 1}`, r.x + 10, r.y + 14, 11, 'rgba(255,255,255,0.75)', 'bold');
  if (bed.watered || bed.damp) {
    // drawn droplet (no emoji — headless fonts may lack colour emoji)
    ctx.fillStyle = '#9fd4ff';
    ctx.beginPath();
    ctx.ellipse(r.x + r.w - 16, r.y + 16, 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!crop) {
    text(ctx, 'empty — click to plant', r.x + r.w / 2, r.y + r.h / 2 + 8, 13, 'rgba(255,255,255,0.65)', 'normal', 'center');
    return;
  }
  // Plant.
  drawPlant(ctx, crop, stage, r.x + r.w / 2, r.y + r.h - 42, t);
  // Crop name + stage.
  text(ctx, crop.name, r.x + r.w / 2, r.y + r.h - 22, 14, '#ffffff', 'bold', 'center');
  const label = ready ? 'READY!' : `${STAGE_LABEL[stage]} · ${crop.days}d`;
  text(ctx, label, r.x + r.w / 2, r.y + r.h - 8, 11, ready ? '#ffd700' : '#ffe9a8', ready ? 'bold' : 'normal', 'center');
  // Growth bar.
  const need = crop.days * 2;
  const frac = Math.min(1, bed.growth / need);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rr(ctx, r.x + 20, r.y + 26, r.w - 40, 7, 3);
  ctx.fill();
  ctx.fillStyle = ready ? '#ffd700' : '#7cc24a';
  if (frac > 0) {
    rr(ctx, r.x + 20, r.y + 26, (r.w - 40) * frac, 7, 3);
    ctx.fill();
  }
  if (!bed.watered && !bed.damp && !ready) {
    text(ctx, 'thirsty!', r.x + r.w - 10, r.y + 66, 11, '#ffb703', 'bold', 'right');
  }
  if (crop.season === (SEASONS[state.seasonIndex % 4] || SEASONS[0]).id) {
    text(ctx, 'in season ★', r.x + 10, r.y + 48, 11, '#ffe9a8', 'bold');
  }
}

function drawBottomBar(ctx, state, t) {
  const y = BOTTOM_Y;
  ctx.fillStyle = '#2e5d34';
  rr(ctx, 8, y, CANVAS_W - 16, 156, 12);
  ctx.fill();
  // Gardener with the watering can, bottom-right of the bar.
  const gx = 1170;
  const gy = y + 84;
  // gardener body
  circle(ctx, gx, gy - 52, 16, '#f2c79b'); // head
  ctx.fillStyle = '#8a5a35';
  ctx.fillRect(gx - 16, gy - 66, 32, 8); // straw hat
  ctx.fillStyle = '#4caf50';
  rr(ctx, gx - 15, gy - 36, 30, 44, 8); // shirt
  ctx.fill();
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(gx - 15, gy + 8, 30, 18); // trousers
  // arm + can, tilting when the water tool is active
  const pouring = state.tool === 'water';
  ctx.save();
  ctx.translate(gx + 16, gy - 22);
  ctx.rotate(pouring ? -0.55 : -0.15);
  drawWateringCan(ctx, 16, 0, 0.9, 0, '#3f7fbf');
  ctx.restore();
  if (pouring) drawDroplets(ctx, gx + 52, gy - 8, t);
  text(ctx, 'Mira the gardener', gx, gy + 40, 12, '#f7efc9', 'bold', 'center');
  text(ctx, state.tool === 'water' ? 'watering can in hand!' : 'holds the watering can', gx, gy + 56, 11, '#cfe8c0', 'normal', 'center');

  // Current selection.
  const sel = cropById(state.selectedSeed);
  text(ctx, 'IN HAND', 28, y + 22, 13, '#ffd94d', 'bold');
  if (state.tool === 'water') {
    drawWateringCan(ctx, 70, y + 52, 1.4, -0.45, '#5b9bd5');
    drawDroplets(ctx, 118, y + 52, t);
    text(ctx, 'Watering Can — click a bed to water it', 150, y + 52, 16, '#ffffff', 'bold');
  } else if (state.tool === 'harvest') {
    text(ctx, 'Basket — click a READY crop to pick it', 28, y + 52, 16, '#ffffff', 'bold');
  } else {
    circle(ctx, 44, y + 52, 9, sel ? sel.fruit : '#ccc');
    text(ctx, `Trowel — planting ${sel ? sel.name : '…'} seeds (keys 1–9 to change seed)`, 62, y + 52, 16, '#ffffff', 'bold');
  }
  // Message line.
  text(ctx, state.message || 'Click a bed to plant · W for the watering can · T to end the day', 28, y + 88, 14, '#cfe8c0', 'normal');
  // Hints.
  text(ctx, 'Keys: 1–9 seeds · Q/W/E tools · Space water · T end day · M mute · H help · R restart', 28, y + 118, 13, '#9dc49a', 'normal');
  text(ctx, 'In-season crops grow faster and sell for 1.5x — save rare seeds for their season!', 28, y + 140, 13, '#ffd94d', 'normal');
}

function drawHelpOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(20, 40, 22, 0.82)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const w = 640;
  const h = 420;
  const x = (CANVAS_W - w) / 2;
  const y = (CANVAS_H - h) / 2;
  ctx.fillStyle = '#fff8e7';
  rr(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#4caf50';
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 16);
  ctx.stroke();
  text(ctx, 'HOW TO PLAY — TWELVE BEDS, FOUR SEASONS', x + w / 2, y + 36, 20, '#2e5d34', 'bold', 'center');
  const lines = [
    '1. Pick a seed in the Seed Pouch (click, or keys 1–9).',
    '2. Click an empty bed with the Trowel to plant it.',
    '3. Switch to the Watering Can (W) and click the bed to water.',
    '4. Press T (or END DAY) — crops grow overnight if watered.',
    '5. Pick READY crops with the Basket (E) to earn coins.',
    '6. Buy more seeds and upgrades in the shop on the right.',
    '',
    'Seasons change every 7 days. In-season crops grow faster',
    'and sell for 1.5x. Rain waters every bed for free!',
    'Watch out: dry beds stall. Water every day.',
    '',
    'Goal: the biggest harvest and the highest score in 28 days.',
  ];
  lines.forEach((line, i) => {
    text(ctx, line, x + 36, y + 74 + i * 26, 15, '#2e3d24', 'normal');
  });
  ctx.fillStyle = '#4caf50';
  rr(ctx, x + w / 2 - 90, y + h - 58, 180, 38, 9);
  ctx.fill();
  text(ctx, 'START GARDENING', x + w / 2, y + h - 39, 16, '#ffffff', 'bold', 'center');
  state.clickables.push({ x: x + w / 2 - 90, y: y + h - 58, w: 180, h: 38, action: 'help' });
}

function drawDaySummary(ctx, state) {
  const w = 680;
  const h = 150;
  const x = (CANVAS_W - w) / 2;
  const y = 96;
  ctx.fillStyle = 'rgba(255, 248, 231, 0.97)';
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#4caf50';
  ctx.lineWidth = 2.5;
  rr(ctx, x, y, w, h, 12);
  ctx.stroke();
  text(ctx, `Morning of Day ${state.day} — ${seasonAt(state.seasonIndex).name}`, x + w / 2, y + 28, 18, '#2e5d34', 'bold', 'center');
  // Wrapped summary line (see wrapSummary below).
  wrapSummary(ctx, state, x, w, y);
  text(ctx, 'Click anywhere to continue', x + w / 2, y + h - 24, 12, '#7a6a4a', 'normal', 'center');
}

// Wrap a long morning summary into two centred lines.
function wrapSummary(ctx, state, x, w, y) {
  const words = (state.daySummary || '').split(' ');
  const lines = [];
  let line = '';
  ctx.font = '14px system-ui, sans-serif';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > w - 48 && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.slice(0, 2).forEach((ln, i) => {
    text(ctx, ln, x + w / 2, y + 62 + i * 24, 14, '#2e3d24', 'normal', 'center');
  });
}

// The watering can follows the mouse over the garden while watering.
function drawCursorCan(ctx, state, t) {
  if (state.tool !== 'water') return;
  const m = state.mouse;
  if (!m || !m.inside) return;
  const inGarden = m.x > GARDEN_X - 8 && m.x < GARDEN_X + 4 * BED_W + 3 * BED_GAP_X + 8
    && m.y > GARDEN_Y - 8 && m.y < GARDEN_Y + 3 * BED_H + 2 * BED_GAP_Y + 8;
  if (!inGarden) return;
  drawWateringCan(ctx, m.x + 14, m.y - 6, 0.8, -0.5, '#5b9bd5');
  drawDroplets(ctx, m.x + 44, m.y + 2, t);
}
