// main.js — boots Twelve Beds, Four Seasons: builds the starting state,
// wires input, runs the animation loop and re-renders every frame.
// Shot mode (?shot=start|play|harvest|end) lays out a deterministic
// garden for screenshots; without it the player starts a fresh Spring.
import { CANVAS_W, CANVAS_H, START_COINS, SEED_START, makeRng } from './config.js';
import { createGarden } from './garden.js';
import { cropById, growthNeeded } from './crops.js';
import { attachInput } from './input.js';
import { drawGame } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

export function freshState() {
  return {
    day: 1,
    seasonIndex: 0,
    weather: 'sunny',
    coins: START_COINS,
    score: 0,
    seeds: { ...SEED_START },
    harvest: {},
    beds: createGarden(),
    tool: 'plant',
    selectedSeed: 'radish',
    upgrades: { bigCan: false, trowel: false, sprinkler: false },
    mouse: { x: CANVAS_W / 2, y: 300, inside: false },
    message: 'Welcome to Verdant Acres! Pick a seed, plant it, water it, harvest it.',
    muted: false,
    showHelp: false,
    daySummary: null,
    totalHarvested: 0,
    totalEarned: 0,
    clickables: [],
    freshState,
  };
}

const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed') || '1');
const rng = makeRng(Number.isFinite(seedParam) ? seedParam : 1);

const state = freshState();
const shot = params.get('shot');
if (shot) {
  applyShot(state, shot);
} else {
  // A fresh game still opens on a lively garden: pre-plant a few beds
  // at mixed stages so the first screen already shows growth.
  const demo = [
    ['radish', 1], ['lettuce', 2], ['tomato', 0], ['strawberry', 3],
    ['corn', 2], ['carrot', 1], ['pumpkin', 0], ['cabbage', 2],
  ];
  demo.forEach(([crop, stage], i) => {
    const bed = state.beds[i];
    bed.crop = crop;
    const need = growthNeeded(cropById(crop));
    bed.growth = stage >= 4 ? need : Math.round((need * stage) / 4);
    bed.watered = stage > 0 && stage < 4;
    bed.damp = bed.watered;
  });
  state.showHelp = true;
}

attachInput(canvas, state, rng);
// Test hook: automated play-tests read the live state through this.
window.__verdant = state;

let lastStatus = '';
function loop(t) {
  drawGame(ctx, state, t);
  const status = `Day ${state.day}, ${state.coins} coins, score ${state.score}. ${state.message}`;
  if (status !== lastStatus) {
    statusEl.textContent = status;
    lastStatus = status;
  }
  window.requestAnimationFrame(loop);
}
window.requestAnimationFrame(loop);
