// crops.js — the 9 crops of Verdant Acres, each with its own look,
// grow time, price and favourite season. All art is drawn from these
// colour + shape facts, so every stage stays recognisable.
export const CROPS = [
  {
    id: 'radish', name: 'Radish', days: 2, price: 6, seedCost: 2,
    season: 'spring', leaf: '#3f9e4d', fruit: '#e14b6a', shape: 'round',
    blurb: 'Fast & cheap',
  },
  {
    id: 'lettuce', name: 'Lettuce', days: 2, price: 5, seedCost: 2,
    season: 'spring', leaf: '#7cc24a', fruit: '#a8d94e', shape: 'leafy',
    blurb: 'Fast & leafy',
  },
  {
    id: 'strawberry', name: 'Strawberry', days: 3, price: 12, seedCost: 4,
    season: 'spring', leaf: '#2f8f3e', fruit: '#ff4d6d', shape: 'berry',
    blurb: 'Sweet spring',
  },
  {
    id: 'tomato', name: 'Tomato', days: 4, price: 14, seedCost: 5,
    season: 'summer', leaf: '#2e7d32', fruit: '#ef3b2d', shape: 'round',
    blurb: 'Summer star',
  },
  {
    id: 'corn', name: 'Corn', days: 4, price: 16, seedCost: 5,
    season: 'summer', leaf: '#4c9a2a', fruit: '#ffd23f', shape: 'tall',
    blurb: 'Tall & golden',
  },
  {
    id: 'carrot', name: 'Carrot', days: 3, price: 10, seedCost: 3,
    season: 'autumn', leaf: '#3d8b40', fruit: '#ff7f2a', shape: 'root',
    blurb: 'Autumn crunch',
  },
  {
    id: 'pumpkin', name: 'Pumpkin', days: 6, price: 26, seedCost: 8,
    season: 'autumn', leaf: '#2e7d32', fruit: '#ff8c1a', shape: 'round',
    blurb: 'Slow, big pay',
  },
  {
    id: 'cabbage', name: 'Cabbage', days: 5, price: 20, seedCost: 6,
    season: 'winter', leaf: '#5da24a', fruit: '#cfe8a8', shape: 'leafy',
    blurb: 'Frost hardy',
  },
  {
    id: 'frostberry', name: 'Frostberry', days: 5, price: 24, seedCost: 7,
    season: 'winter', leaf: '#3a7d8c', fruit: '#7fd4ff', shape: 'berry',
    blurb: 'Winter jewel',
  },
];

export const CROP_MAP = Object.fromEntries(CROPS.map((c) => [c.id, c]));

export function cropById(id) {
  return CROP_MAP[id] || null;
}

// Growth points a crop needs before it is ready to pick.
// Watered days add 2, in-season days add 1 more, the Golden Trowel adds 1.
export function growthNeeded(crop) {
  return crop.days * 2;
}

// Stage 0 seed, 1 sprout, 2 young, 3 grown, 4 ready to harvest.
export function growthStage(crop, growth) {
  const need = growthNeeded(crop);
  if (growth >= need) return 4;
  const stage = Math.floor((growth / need) * 4);
  return stage < 0 ? 0 : stage > 3 ? 3 : stage;
}

export function isReady(crop, growth) {
  return growth >= growthNeeded(crop);
}

// In-season crops sell for 1.5x — the reason to save seeds for their season.
export function sellPrice(crop, seasonId) {
  return crop.season === seasonId ? Math.round(crop.price * 1.5) : crop.price;
}
