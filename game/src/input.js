// input.js — mouse + keyboard for the garden. Clicks hit the panels
// (tools, seeds, shop, upgrades, END DAY) or a bed; keys do the same
// without the mouse. All coordinates are canvas coordinates.
import { BEDS_COLS, BEDS_ROWS, BED_W, BED_H, BED_GAP_X, BED_GAP_Y, GARDEN_X, GARDEN_Y } from './config.js';
import { CROPS } from './crops.js';
import { plantBed, waterBed, harvestBed, advanceDay } from './garden.js';
import { buySeed, buyUpgrade } from './shop.js';
import { playPlant, playWater, playHarvest, playCoin, playError, startMusic } from './audio.js';

function bedAt(x, y) {
  const gx = x - GARDEN_X;
  const gy = y - GARDEN_Y;
  if (gx < 0 || gy < 0) return -1;
  const col = Math.floor(gx / (BED_W + BED_GAP_X));
  const row = Math.floor(gy / (BED_H + BED_GAP_Y));
  if (col >= BEDS_COLS || row >= BEDS_ROWS) return -1;
  const inX = gx - col * (BED_W + BED_GAP_X);
  const inY = gy - row * (BED_H + BED_GAP_Y);
  if (inX > BED_W || inY > BED_H) return -1;
  return row * BEDS_COLS + col;
}

function say(state, msg) {
  state.message = msg;
}

function useToolOnBed(state, index) {
  if (state.tool === 'plant') {
    const err = plantBed(state, index);
    if (err) {
      say(state, err);
      playError(state.muted);
    } else {
      say(state, `Planted ${state.selectedSeed} in Bed ${index + 1} — water it!`);
      playPlant(state.muted);
    }
  } else if (state.tool === 'water') {
    const err = waterBed(state, index);
    if (err) {
      say(state, err);
      playError(state.muted);
    } else {
      say(state, `Watered Bed ${index + 1}. Nice and damp now.`);
      playWater(state.muted);
    }
  } else if (state.tool === 'harvest') {
    const res = harvestBed(state, index);
    if (typeof res === 'string') {
      say(state, res);
      playError(state.muted);
    } else {
      say(state, `Picked ${res.crop.name} for ${res.pay} coins!`);
      playHarvest(state.muted);
      playCoin(state.muted);
    }
  }
}

export function attachInput(canvas, state, rng) {
  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    state.mouse = { x: p.x, y: p.y, inside: true };
  });
  canvas.addEventListener('mouseleave', () => {
    if (state.mouse) state.mouse.inside = false;
  });

  canvas.addEventListener('click', (event) => {
    startMusic(state.muted);
    const p = toCanvas(event);
    // A morning report is showing: any click dismisses it.
    if (state.daySummary) {
      state.daySummary = null;
      return;
    }
    // Help overlay: any click closes it (the button is in clickables too).
    if (state.showHelp) {
      state.showHelp = false;
      return;
    }
    // Panels first.
    for (const c of state.clickables || []) {
      if (p.x >= c.x && p.x <= c.x + c.w && p.y >= c.y && p.y <= c.y + c.h) {
        handleAction(state, c, rng);
        return;
      }
    }
    // Then the beds.
    const bed = bedAt(p.x, p.y);
    if (bed >= 0) useToolOnBed(state, bed);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    startMusic(state.muted);
    if (state.daySummary) {
      state.daySummary = null;
      return;
    }
    if (state.showHelp) {
      state.showHelp = false;
      return;
    }
    if (key >= '1' && key <= '9') {
      const crop = CROPS[Number(key) - 1];
      if (crop) {
        state.selectedSeed = crop.id;
        state.tool = 'plant';
        say(state, `Holding ${crop.name} seeds — click an empty bed.`);
      }
      return;
    }
    if (key === 'q') { state.tool = 'plant'; say(state, 'Trowel in hand — plant a seed.'); }
    else if (key === 'w') { state.tool = 'water'; say(state, 'Watering can in hand — click a bed to water.'); }
    else if (key === 'e') { state.tool = 'harvest'; say(state, 'Basket in hand — click a READY crop.'); }
    else if (key === ' ') {
      event.preventDefault();
      if (state.mouse && state.mouse.inside) {
        const bed = bedAt(state.mouse.x, state.mouse.y);
        if (bed >= 0) {
          state.tool = 'water';
          useToolOnBed(state, bed);
        }
      }
    } else if (key === 't') endDay(state, rng);
    else if (key === 'm') {
      state.muted = !state.muted;
      say(state, state.muted ? 'Sound off.' : 'Sound on.');
    } else if (key === 'h') state.showHelp = true;
    else if (key === 'r') resetGame(state);
  });
}

function handleAction(state, c, rng) {
  if (c.action === 'tool') {
    state.tool = c.arg;
    say(state, c.arg === 'water' ? 'Watering can in hand — click a bed to water.' : c.arg === 'plant' ? 'Trowel in hand — plant a seed.' : 'Basket in hand — click a READY crop.');
  } else if (c.action === 'seed') {
    state.selectedSeed = c.arg;
    state.tool = 'plant';
    say(state, `Holding ${c.arg} seeds — click an empty bed.`);
  } else if (c.action === 'buySeed') {
    const err = buySeed(state, c.arg);
    if (err) { say(state, err); playError(state.muted); }
    else { say(state, `Bought 1 ${c.arg} seed.`); playCoin(state.muted); }
  } else if (c.action === 'buyUpgrade') {
    const err = buyUpgrade(state, c.arg);
    if (err) { say(state, err); playError(state.muted); }
    else { say(state, 'Upgrade bought!'); playCoin(state.muted); }
  } else if (c.action === 'endDay') endDay(state, rng);
  else if (c.action === 'help') state.showHelp = false;
}

export function endDay(state, rng) {
  const summary = advanceDay(state, rng);
  state.daySummary = summary;
  state.message = `Day ${state.day - 1} done — ${summary}`;
  if (state.day > 28) {
    state.daySummary = `${summary} — 28 days are up! Final score: ${state.score}. Press R to play again.`;
  }
}

export function resetGame(state) {
  const fresh = state.freshState();
  Object.keys(fresh).forEach((k) => { state[k] = fresh[k]; });
}
