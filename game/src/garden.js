// garden.js — the 12 beds: planting, watering, overnight growth,
// harvest. Soil moisture carries between days: a bed watered today
// stays damp, a bed left dry stalls its crop.
import { BEDS_COUNT } from './config.js';
import { cropById, growthNeeded, growthStage, isReady, sellPrice } from './crops.js';
import { rollWeather, seasonId } from './seasons.js';

export function createGarden() {
  const beds = [];
  for (let i = 0; i < BEDS_COUNT; i += 1) {
    beds.push({ crop: null, growth: 0, watered: false, damp: false });
  }
  return beds;
}

export function bedCrop(bed) {
  return bed.crop ? cropById(bed.crop) : null;
}

export function bedStage(bed) {
  const crop = bedCrop(bed);
  return crop ? growthStage(crop, bed.growth) : -1;
}

export function bedReady(bed) {
  const crop = bedCrop(bed);
  return crop ? isReady(crop, bed.growth) : false;
}

// Plant one seed. Returns an error string, or null on success.
export function plantBed(state, index) {
  const bed = state.beds[index];
  if (!bed || bed.crop) return 'That bed is already planted.';
  const crop = cropById(state.selectedSeed);
  if (!crop) return 'Pick a seed first.';
  if ((state.seeds[crop.id] || 0) <= 0) return `No ${crop.name} seeds — buy some in the shop.`;
  state.seeds[crop.id] -= 1;
  bed.crop = crop.id;
  bed.growth = 0;
  bed.watered = false;
  bed.damp = false;
  return null;
}

// Water one bed. The Big Can waters the bed and its neighbours.
export function waterBed(state, index) {
  const bed = state.beds[index];
  if (!bed) return 'No bed there.';
  if (!bed.crop) return 'Nothing planted here — plant a seed first.';
  const targets = [index];
  if (state.upgrades.bigCan) {
    if (index % 4 > 0) targets.push(index - 1);
    if (index % 4 < 3) targets.push(index + 1);
  }
  for (const t of targets) {
    state.beds[t].watered = true;
    state.beds[t].damp = true;
  }
  return null;
}

// Harvest a ready crop: coins at once, basket count up, score up.
export function harvestBed(state, index) {
  const bed = state.beds[index];
  if (!bed || !bed.crop) return 'Nothing to harvest here.';
  if (!bedReady(bed)) return 'Not ripe yet — give it another day or two.';
  const crop = bedCrop(bed);
  const pay = sellPrice(crop, seasonId(state.seasonIndex));
  state.coins += pay;
  state.totalEarned += pay;
  state.totalHarvested += 1;
  state.score += pay * 10 + 5;
  state.harvest[crop.id] = (state.harvest[crop.id] || 0) + 1;
  bed.crop = null;
  bed.growth = 0;
  bed.watered = false;
  bed.damp = false;
  return { crop, pay };
}

// One night passes: weather rolls, crops grow, the season may turn.
// Returns a one-line summary for the morning report.
export function advanceDay(state, rng) {
  const weather = rollWeather(rng, state.upgrades.sprinkler);
  state.weather = weather;
  const season = seasonId(state.seasonIndex);
  let grew = 0;
  let ready = 0;
  let thirsty = 0;
  for (const bed of state.beds) {
    if (!bed.crop) {
      bed.damp = false;
      continue;
    }
    const crop = bedCrop(bed);
    const watered = bed.watered || weather === 'rainy' || bed.damp;
    if (watered) {
      let gain = 2;
      if (crop.season === season) gain += 1; // in-season bonus
      if (state.upgrades.trowel) gain += 1; // Golden Trowel
      bed.growth += gain;
      grew += 1;
    } else {
      thirsty += 1;
    }
    bed.watered = false;
    bed.damp = weather === 'rainy';
    if (isReady(crop, bed.growth)) ready += 1;
  }
  state.day += 1;
  if ((state.day - 1) % 7 === 0) {
    state.seasonIndex += 1; // a new season begins
  }
  const parts = [];
  if (grew > 0) parts.push(`${grew} crop${grew > 1 ? 's' : ''} grew`);
  if (ready > 0) parts.push(`${ready} ready to pick`);
  if (thirsty > 0) parts.push(`${thirsty} thirsty — water them!`);
  if (weather === 'rainy') parts.push('rain watered everything');
  return parts.length > 0 ? parts.join(' · ') : 'A quiet night in the garden.';
}

export function countReady(state) {
  return state.beds.filter((b) => bedReady(b)).length;
}

export function countPlanted(state) {
  return state.beds.filter((b) => b.crop).length;
}
