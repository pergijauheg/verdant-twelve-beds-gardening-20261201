// seasons.js — the 4-season calendar and the daily weather.
// A season lasts 7 days; the year then rolls into the next season.
// Weather: sunny days need watering, rainy days water every bed free.
export const SEASONS = [
  { id: 'spring', name: 'Spring', icon: '🌱', sky: '#bfe8c9', ground: '#7c9a52', accent: '#4caf50' },
  { id: 'summer', name: 'Summer', icon: '☀️', sky: '#ffe9a8', ground: '#8aa84f', accent: '#f2a007' },
  { id: 'autumn', name: 'Autumn', icon: '🍂', sky: '#ffd9a0', ground: '#9a7b46', accent: '#d97b29' },
  { id: 'winter', name: 'Winter', icon: '❄️', sky: '#d6e9f5', ground: '#8fa3ad', accent: '#5b8fb9' },
];

export const WEATHERS = {
  sunny: { icon: '☀️', label: 'Sunny', rain: false },
  cloudy: { icon: '☁️', label: 'Cloudy', rain: false },
  rainy: { icon: '🌧️', label: 'Rainy — free watering!', rain: true },
};

export function seasonAt(seasonIndex) {
  return SEASONS[((seasonIndex % 4) + 4) % 4];
}

export function seasonName(seasonIndex) {
  return seasonAt(seasonIndex).name;
}

export function seasonId(seasonIndex) {
  return seasonAt(seasonIndex).id;
}

export function nextSeasonName(seasonIndex) {
  return seasonAt(seasonIndex + 1).name;
}

// Roll the next day's weather. Rain is rarer; the Sprinkler upgrade
// (see shop.js) raises the rain chance for the whole garden.
export function rollWeather(rng, sprinkler) {
  const roll = rng();
  const rainChance = sprinkler ? 0.38 : 0.25;
  if (roll < rainChance) return 'rainy';
  if (roll < rainChance + 0.18) return 'cloudy';
  return 'sunny';
}

// Day number inside the current season, 1..7.
export function dayInSeason(day) {
  return ((day - 1) % 7) + 1;
}
