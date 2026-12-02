// Ember Garden — world state and rules. A 28-day year: 4 seasons x 7 days.
// 24 plots, 6 original crops, water / weeds / pests, market, quests, stars.
import {
  CROPS, SEASONS, DAYS_PER_SEASON, WEATHERS, WEATHER_TABLE, GARDEN,
  START_COINS, CAN_MAX, CAN_PER_WATER, cropById, seasonAt, seasonName,
} from './config.js';
import { makeRng, pick, chance } from './random.js';
import { sfx } from './audio.js';

export const QUEST_DEFS = [
  { id: 'plant6',  text: 'Plant 6 crops',          reward: 20, kind: 'planted',  target: 6 },
  { id: 'tomato4', text: 'Harvest 4 Tomatoes', reward: 30, kind: 'tomato', target: 4 },
  { id: 'earn120', text: 'Earn 120 coins', reward: 40, kind: 'earned',  target: 120 },
  { id: 'seasons3', text: 'Harvest in 3 seasons', reward: 50, kind: 'seasons', target: 3 },
  { id: 'harvest20', text: 'Harvest 20 crops', reward: 60, kind: 'harvested', target: 20 },
];

export function newWorld(seed = 20261201) {
  const rng = makeRng(seed);
  const plots = [];
  for (let i = 0; i < GARDEN.cols * GARDEN.rows; i++) {
    plots.push({ crop: null, growth: 0, water: 0.4, weed: false, pest: false });
  }
  const w = {
    rng, seed,
    mode: 'title', // title | playing | over
    frozen: false,
    dayIndex: 0, // 0..27
    coins: START_COINS,
    seeds: { tomato: 3, corn: 2, carrot: 3, melon: 1, berry: 0, pumpkin: 0 },
    harvest: { tomato: 0, corn: 0, carrot: 0, melon: 0, berry: 0, pumpkin: 0 },
    plots,
    tool: 'can',
    seedSel: 'tomato',
    canLevel: CAN_MAX,
    weather: 'sunny',
    forecast: ['sunny', 'rain', 'cloudy'],
    stats: { planted: 0, harvested: 0, earned: 0, sold: 0, watered: 0, tomato: 0 },
    harvestSeasons: new Set(),
    quests: QUEST_DEFS.map((q) => ({ ...q, done: false })),
    toasts: [],
    time: 0,
    mouse: { x: 640, y: 360, inside: false },
    hoverPlot: -1,
    flashPlot: -1,
    flashT: 0,
    score: 0,
    stars: 0,
    helpOpen: false,
    shopMsg: '',
  };
  rollForecast(w);
  return w;
}

export function seasonOf(w) { return seasonAt(w.dayIndex); }
export function dayNum(w) { return (w.dayIndex % DAYS_PER_SEASON) + 1; }

function rollForecast(w) {
  const s = seasonOf(w).id;
  const f = [];
  for (let i = 0; i < 3; i++) f.push(pick(w.rng, WEATHER_TABLE[s]));
  w.forecast = f;
  w.weather = f[0];
}

export function plotXY(i) {
  const col = i % GARDEN.cols;
  const row = Math.floor(i / GARDEN.cols);
  return { x: GARDEN.x + col * (GARDEN.pw + GARDEN.gap), y: GARDEN.y + row * (GARDEN.ph + GARDEN.gap) };
}

export function plotAt(w, mx, my) {
  for (let i = 0; i < w.plots.length; i++) {
    const p = plotXY(i);
    if (mx >= p.x && mx < p.x + GARDEN.pw && my >= p.y && my < p.y + GARDEN.ph) return i;
  }
  return -1;
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  if (plot.growth >= 1) return 3;
  return Math.min(2, Math.floor(plot.growth * 3));
}

export function toast(w, msg) {
  w.toasts.push({ msg, t: 0 });
  if (w.toasts.length > 3) w.toasts.shift();
}

function checkQuests(w) {
  const vals = {
    planted: w.stats.planted,
    tomato: w.stats.tomato,
    earned: w.stats.earned,
    seasons: w.harvestSeasons.size,
    harvested: w.stats.harvested,
  };
  for (const q of w.quests) {
    if (!q.done && vals[q.kind] >= q.target) {
      q.done = true;
      w.coins += q.reward;
      toast(w, `Quest done: ${q.text}  +${q.reward} coins!`);
      sfx.quest();
    }
  }
}

export function plantAt(w, i) {
  const p = w.plots[i];
  if (!p) return false;
  if (p.weed) { p.weed = false; toast(w, 'Weeds cleared — the bed can breathe again.'); sfx.weed(); return true; }
  if (p.crop) return false;
  if (w.seeds[w.seedSel] <= 0) { toast(w, `No ${cropById(w.seedSel).name} seeds left — buy more!`); sfx.error(); return false; }
  const crop = cropById(w.seedSel);
  if (!crop.seasons.includes(seasonOf(w).id)) {
    toast(w, `${crop.name} will not grow in ${seasonOf(w).name} — it sulks.`);
    sfx.error();
    return false;
  }
  w.seeds[w.seedSel]--;
  p.crop = w.seedSel; p.growth = 0; p.water = 0.5; p.pest = false;
  w.stats.planted++;
  w.flashPlot = i; w.flashT = 0.5;
  toast(w, `Planted ${crop.name}. Water it!`);
  sfx.plant();
  checkQuests(w);
  return true;
}

export function waterAt(w, i) {
  const p = w.plots[i];
  if (!p || !p.crop) return false;
  if (w.canLevel < CAN_PER_WATER) { toast(w, 'Can is empty! Click the pond to refill.'); sfx.error(); return false; }
  if (p.water >= 0.99) { toast(w, 'That soil is already soaked.'); return false; }
  p.water = Math.min(1, p.water + 0.6);
  w.canLevel -= CAN_PER_WATER;
  w.stats.watered++;
  w.flashPlot = i; w.flashT = 0.4;
  sfx.water();
  return true;
}

export function harvestAt(w, i) {
  const p = w.plots[i];
  if (!p || !p.crop || p.growth < 1) return false;
  const crop = cropById(p.crop);
  const n = crop.yield;
  w.harvest[p.crop] += n;
  w.stats.harvested += n;
  if (p.crop === 'tomato') w.stats.tomato += n;
  w.harvestSeasons.add(seasonOf(w).id);
  p.crop = null; p.growth = 0; p.water = 0.4;
  w.flashPlot = i; w.flashT = 0.5;
  toast(w, `Harvested ${n}× ${crop.name}!`);
  sfx.harvest();
  checkQuests(w);
  return true;
}

export function sprayAt(w, i) {
  const p = w.plots[i];
  if (!p || !p.pest) return false;
  p.pest = false;
  toast(w, 'Pest chased off — the leaves are safe.');
  sfx.pest();
  return true;
}

export function useToolAt(w, i) {
  if (w.mode !== 'playing' || i < 0) return;
  if (w.tool === 'trowel') plantAt(w, i);
  else if (w.tool === 'can') waterAt(w, i);
  else if (w.tool === 'shears') harvestAt(w, i);
  else if (w.tool === 'spray') sprayAt(w, i);
}

export function refillCan(w) {
  if (w.canLevel >= CAN_MAX) { toast(w, 'The can is already full.'); return; }
  w.canLevel = CAN_MAX;
  toast(w, 'Can refilled at the pond.');
  sfx.water();
}

export function sellAll(w) {
  let total = 0; let count = 0;
  for (const c of CROPS) {
    const n = w.harvest[c.id];
    if (n > 0) { total += n * c.price; count += n; w.harvest[c.id] = 0; }
  }
  if (count === 0) { toast(w, 'Nothing to sell — harvest something ripe first!'); sfx.error(); return 0; }
  w.coins += total;
  w.stats.earned += total;
  w.stats.sold += count;
  toast(w, `Sold ${count} produce for ${total} coins!`);
  sfx.coin();
  checkQuests(w);
  return total;
}

export function buySeeds(w, id, n = 1) {
  const crop = cropById(id);
  const cost = crop.seed * n;
  if (w.coins < cost) { toast(w, `Need ${cost} coins for ${n}× ${crop.name} seeds.`); sfx.error(); return false; }
  w.coins -= cost;
  w.seeds[id] += n;
  w.seedSel = id;
  toast(w, `Bought ${n}× ${crop.name} seeds for ${cost} coins.`);
  sfx.coin();
  return true;
}

function growDay(w) {
  const wth = WEATHERS[w.weather];
  const seasonChanged = dayNum(w) === DAYS_PER_SEASON;
  for (const p of w.plots) {
    if (!p.crop) { if (chance(w.rng, 0.05)) p.weed = true; continue; }
    if (wth.water > 0) p.water = Math.max(p.water, wth.water);
    if (p.pest) { p.growth = Math.max(0, p.growth - 0.18); }
    else if (p.weed) { /* weeds choke growth */ }
    else if (p.water >= 0.25) {
      const crop = cropById(p.crop);
      p.growth = Math.min(1, p.growth + 1 / crop.days);
    }
    p.water = Math.max(0, p.water - wth.dry);
    if (!p.pest && chance(w.rng, 0.07)) p.pest = true;
    if (!p.weed && chance(w.rng, 0.08)) p.weed = true;
  }
  return seasonChanged;
}

export function nextDay(w) {
  if (w.mode !== 'playing') return;
  const seasonChanged = growDay(w);
  w.dayIndex++;
  w.canLevel = CAN_MAX;
  if (w.dayIndex >= DAYS_PER_SEASON * 4) { endYear(w); return; }
  if (seasonChanged) {
    toast(w, `${seasonName(w.dayIndex)} has arrived! New crops like it here.`);
    sfx.season();
  } else {
    toast(w, `${seasonName(w.dayIndex)} — day ${dayNum(w)}. ${WEATHERS[w.weather].name} today.`);
  }
  rollForecast(w);
}

function endYear(w) {
  w.mode = 'over';
  w.score = w.stats.earned + w.stats.harvested * 10 + w.quests.filter((q) => q.done).length * 50 + w.coins;
  w.stars = w.score >= 600 ? 3 : w.score >= 350 ? 2 : 1;
  sfx.quest();
}

export function startGame(w) {
  const fresh = newWorld(w.seed);
  Object.assign(w, fresh);
  w.mode = 'playing';
  sfx.unlock();
  toast(w, 'Welcome to Ember Garden! Plant, water, harvest, sell.');
}

export function update(w, dt) {
  w.time += dt;
  if (w.flashT > 0) w.flashT -= dt;
  for (const t of w.toasts) t.t += dt;
  w.toasts = w.toasts.filter((t) => t.t < 4);
}
