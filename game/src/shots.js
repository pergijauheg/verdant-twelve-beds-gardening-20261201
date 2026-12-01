// shots.js — deterministic garden scenes for the screenshots.
// ?shot=start | play | harvest | end, with ?seed= for stability.
// Each scene plants the 12 beds at mixed growth stages so the cover
// shows several stages, the watering can, both inventories and the
// season calendar all at once. The scenes are real game states —
// the player can keep playing from any of them.
import { CROPS } from './crops.js';
import { growthNeeded } from './crops.js';

function setBed(state, index, cropId, stage) {
  const crop = CROPS.find((c) => c.id === cropId);
  const bed = state.beds[index];
  bed.crop = cropId;
  const need = growthNeeded(crop);
  // stage 0..4 -> growth points; stage 4 is fully ready.
  bed.growth = stage >= 4 ? need : Math.round((need * stage) / 4);
  bed.watered = stage < 4 && stage > 0;
  bed.damp = bed.watered;
}

// Twelve beds at a spread of stages: seed, sprout, young, grown, ready.
const MIXED = [
  ['radish', 1], ['lettuce', 2], ['tomato', 0], ['strawberry', 3],
  ['corn', 2], ['carrot', 4], ['pumpkin', 1], ['cabbage', 3],
  ['frostberry', 0], ['radish', 4], ['tomato', 3], ['lettuce', 1],
];

export function applyShot(state, shot) {
  // Start from a clean garden, then lay out the scene.
  for (const bed of state.beds) {
    bed.crop = null;
    bed.growth = 0;
    bed.watered = false;
    bed.damp = false;
  }
  state.showHelp = false;
  state.daySummary = null;
  state.tool = 'water';
  state.mouse = { x: 640, y: 300, inside: true };

  if (shot === 'play') {
    state.day = 11;
    state.seasonIndex = 1; // Summer
    state.weather = 'sunny';
    state.coins = 86;
    state.score = 420;
    state.totalHarvested = 5;
    state.totalEarned = 58;
    state.harvest = { radish: 2, lettuce: 2, strawberry: 1 };
    state.seeds = { radish: 3, lettuce: 2, tomato: 4, carrot: 2, strawberry: 1, corn: 2, pumpkin: 1, cabbage: 1, frostberry: 0 };
    MIXED.forEach(([crop, stage], i) => setBed(state, i, crop, stage));
    state.message = 'Watering the tomatoes — Summer sun is strong, keep beds damp!';
    state.mouse = { x: 560, y: 300, inside: true };
  } else if (shot === 'harvest') {
    state.day = 18;
    state.seasonIndex = 2; // Autumn
    state.weather = 'cloudy';
    state.coins = 214;
    state.score = 1980;
    state.totalHarvested = 14;
    state.totalEarned = 196;
    state.harvest = { radish: 3, lettuce: 2, tomato: 3, carrot: 3, pumpkin: 2, strawberry: 1 };
    state.seeds = { radish: 2, lettuce: 2, tomato: 1, carrot: 3, strawberry: 0, corn: 1, pumpkin: 2, cabbage: 2, frostberry: 1 };
    const ripe = [
      ['pumpkin', 4], ['carrot', 4], ['tomato', 4], ['corn', 3],
      ['cabbage', 4], ['radish', 2], ['lettuce', 4], ['strawberry', 3],
      ['frostberry', 1], ['pumpkin', 3], ['carrot', 4], ['corn', 4],
    ];
    ripe.forEach(([crop, stage], i) => setBed(state, i, crop, stage));
    state.tool = 'harvest';
    state.message = 'Autumn harvest! Six beds are READY — pick them with the Basket (E).';
  } else if (shot === 'end') {
    state.day = 28;
    state.seasonIndex = 3; // Winter
    state.weather = 'rainy';
    state.coins = 342;
    state.score = 3240;
    state.totalHarvested = 23;
    state.totalEarned = 318;
    state.harvest = { radish: 4, lettuce: 3, tomato: 4, carrot: 4, corn: 2, pumpkin: 3, cabbage: 2, frostberry: 1 };
    state.seeds = { radish: 1, lettuce: 1, tomato: 1, carrot: 2, strawberry: 1, corn: 1, pumpkin: 1, cabbage: 2, frostberry: 2 };
    const finale = [
      ['frostberry', 4], ['cabbage', 3], ['carrot', 2], ['pumpkin', 4],
      ['tomato', 1], ['corn', 4], ['radish', 3], ['lettuce', 2],
      ['strawberry', 4], ['frostberry', 2], ['cabbage', 4], ['carrot', 4],
    ];
    finale.forEach(([crop, stage], i) => setBed(state, i, crop, stage));
    state.daySummary = 'Winter harvest complete! 23 crops picked · 318 coins earned · Score 3240 — press R to play again.';
    state.message = '28 days are up — what a garden!';
  } else {
    // start (default): Spring, day 1, mixed young garden + title help.
    state.day = 1;
    state.seasonIndex = 0; // Spring
    state.weather = 'sunny';
    state.coins = 40;
    state.score = 0;
    state.totalHarvested = 0;
    state.totalEarned = 0;
    state.harvest = {};
    state.seeds = { radish: 4, lettuce: 3, tomato: 2, carrot: 2, strawberry: 1, corn: 1, pumpkin: 0, cabbage: 0, frostberry: 0 };
    MIXED.forEach(([crop, stage], i) => setBed(state, i, crop, stage));
    state.message = 'Welcome to Verdant Acres! Pick a seed, plant it, water it, harvest it. Press H for help.';
  }
  return state;
}
