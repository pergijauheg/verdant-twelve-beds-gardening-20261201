// shop.js — the seed shop and the three tool upgrades.
// Buying a seed costs coins; upgrades are one-time purchases that
// change how the whole garden plays.
import { CROPS } from './crops.js';

export const UPGRADES = [
  {
    id: 'bigCan', name: 'Big Can', cost: 60,
    blurb: 'Water 3 beds at once',
  },
  {
    id: 'trowel', name: 'Golden Trowel', cost: 90,
    blurb: '+1 growth every watered day',
  },
  {
    id: 'sprinkler', name: 'Sprinkler', cost: 120,
    blurb: 'More rainy days',
  },
];

export function buySeed(state, cropId) {
  const crop = CROPS.find((c) => c.id === cropId);
  if (!crop) return 'Unknown seed.';
  if (state.coins < crop.seedCost) return `Need ${crop.seedCost} coins for ${crop.name}.`;
  state.coins -= crop.seedCost;
  state.seeds[crop.id] = (state.seeds[crop.id] || 0) + 1;
  return null;
}

export function buyUpgrade(state, upgradeId) {
  const up = UPGRADES.find((u) => u.id === upgradeId);
  if (!up) return 'Unknown upgrade.';
  if (state.upgrades[up.id]) return `${up.name} is already yours.`;
  if (state.coins < up.cost) return `Need ${up.cost} coins for ${up.name}.`;
  state.coins -= up.cost;
  state.upgrades[up.id] = true;
  return null;
}

export function shopList() {
  return CROPS;
}
