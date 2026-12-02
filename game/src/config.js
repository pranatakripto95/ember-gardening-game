// Ember Garden — config: all tuning in one place. Original crops, seasons,
// tools and economy. No external data; everything below is authored here.
export const VIEW_W = 1280;
export const VIEW_H = 720;

export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ec850', sky: ['#bfe8ff', '#e8f7d8'], ground: '#8fce62', day: 'Day' },
  { id: 'summer', name: 'Summer', color: '#f2b705', sky: ['#8fd4ff', '#fff3c4'], ground: '#a8c94a', day: 'Day' },
  { id: 'autumn', name: 'Autumn', color: '#e07b39', sky: ['#ffd9a8', '#ffeecf'], ground: '#c98f4e', day: 'Day' },
  { id: 'winter', name: 'Winter', color: '#7fb2ff', sky: ['#dfe9f5', '#f4f8ff'], ground: '#dfe9d8', day: 'Day' },
];
export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = 4;

export const CROPS = [
  { id: 'tomato',  name: 'Ember Tomato', color: '#e2452e', leaf: '#3f9e4d', days: 3, price: 6,  seed: 3, yield: 2, seasons: ['spring', 'summer'], fruit: 'round' },
  { id: 'corn',    name: 'Sun Corn',     color: '#f2b705', leaf: '#4d8a3a', days: 4, price: 9,  seed: 4, yield: 2, seasons: ['summer'],          fruit: 'tall' },
  { id: 'carrot',  name: 'Star Carrot',  color: '#ff7f2a', leaf: '#57a34a', days: 3, price: 5,  seed: 2, yield: 2, seasons: ['spring', 'autumn'], fruit: 'root' },
  { id: 'melon',   name: 'Moon Melon',   color: '#7ec850', leaf: '#3a7d44', days: 5, price: 14, seed: 6, yield: 1, seasons: ['summer'],          fruit: 'big' },
  { id: 'berry',   name: 'Frost Berry',  color: '#7fb2ff', leaf: '#2f6b4f', days: 4, price: 12, seed: 5, yield: 3, seasons: ['autumn', 'winter'], fruit: 'bush' },
  { id: 'pumpkin', name: 'Glow Pumpkin', color: '#ff8c1a', leaf: '#4d8a3a', days: 6, price: 18, seed: 8, yield: 1, seasons: ['autumn'],          fruit: 'big' },
];

export const TOOLS = [
  { id: 'trowel', name: 'Trowel',  key: '1', hint: 'Plant seeds · clear weeds' },
  { id: 'can',    name: 'Watering Can', key: '2', hint: 'Water a plot (Space)' },
  { id: 'shears', name: 'Shears',  key: '3', hint: 'Harvest ripe crops (E)' },
  { id: 'spray',  name: 'Bug Spray', key: '4', hint: 'Chase pests away' },
];

export const WEATHERS = {
  sunny:  { name: 'Sunny',  icon: '☀', water: 0,    dry: 0.30 },
  cloudy: { name: 'Cloudy', icon: '☁', water: 0,    dry: 0.20 },
  rain:   { name: 'Rain',   icon: '☂', water: 1,    dry: 0 },
  heat:   { name: 'Heatwave', icon: '♨', water: 0,  dry: 0.55 },
  snow:   { name: 'Snow',   icon: '❄', water: 0.8,  dry: 0 },
};

export const WEATHER_TABLE = {
  spring: [['sunny', 0.4], ['rain', 0.4], ['cloudy', 0.2]],
  summer: [['sunny', 0.55], ['heat', 0.2], ['rain', 0.15], ['cloudy', 0.1]],
  autumn: [['cloudy', 0.4], ['rain', 0.3], ['sunny', 0.3]],
  winter: [['snow', 0.4], ['cloudy', 0.3], ['sunny', 0.3]],
};

export const GARDEN = { x: 216, y: 108, cols: 6, rows: 4, pw: 132, ph: 116, gap: 8 };
export const START_COINS = 40;
export const CAN_MAX = 100;
export const CAN_PER_WATER = 12;

export function cropById(id) { return CROPS.find((c) => c.id === id); }
export function seasonAt(dayIndex) { return SEASONS[Math.floor(dayIndex / DAYS_PER_SEASON) % SEASON_COUNT]; }
export function dayInSeason(dayIndex) { return (dayIndex % DAYS_PER_SEASON) + 1; }
export function seasonName(dayIndex) { return seasonAt(dayIndex).name; }
