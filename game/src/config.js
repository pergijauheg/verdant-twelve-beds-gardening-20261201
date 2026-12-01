// config.js — fixed numbers for Twelve Beds, Four Seasons.
// One place for every tunable: canvas size, garden grid, seasons, money.
export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// Garden grid: 12 beds, 4 columns x 3 rows.
export const BEDS_COLS = 4;
export const BEDS_ROWS = 3;
export const BEDS_COUNT = BEDS_COLS * BEDS_ROWS;
export const GARDEN_X = 216;
export const GARDEN_Y = 78;
export const BED_W = 200;
export const BED_H = 168;
export const BED_GAP_X = 12;
export const BED_GAP_Y = 12;

// Panels.
export const LEFT_X = 8;
export const LEFT_W = 200;
export const RIGHT_X = 1072;
export const RIGHT_W = 200;
export const TOP_H = 70;
export const BOTTOM_Y = 636;

// Days in one season; the year cycles Spring -> Summer -> Autumn -> Winter.
export const DAYS_PER_SEASON = 7;
export const START_COINS = 40;
export const SEED_START = {
  radish: 4,
  lettuce: 3,
  tomato: 2,
  carrot: 2,
  strawberry: 1,
  corn: 1,
  pumpkin: 0,
  cabbage: 0,
  frostberry: 0,
};

// Tools the player can hold. The watering can is the hero tool.
export const TOOLS = ['plant', 'water', 'harvest'];
export const TOOL_LABEL = {
  plant: 'Trowel — Plant',
  water: 'Watering Can',
  harvest: 'Basket — Harvest',
};
export const TOOL_KEY = { plant: 'Q', water: 'W', harvest: 'E' };

// Small deterministic random generator (mulberry32) so ?shot= scenes are stable.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Clamp a number into a range.
export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}
