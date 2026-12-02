// Ember Garden — staged scenes for the maker's screenshots. Each scene builds
// a frozen tableau from the game's own world state and lets the normal
// renderer draw it: nothing here draws pixels itself.
import { CROPS } from './config.js';
import { newWorld, seasonOf } from './world.js';

function plant(w, i, crop, growth, water = 0.8, weed = false, pest = false) {
  const p = w.plots[i];
  p.crop = crop; p.growth = growth; p.water = water; p.weed = weed; p.pest = pest;
}

function baseScene(w, seed, dayIndex) {
  w.rng = undefined; // scenes are hand-placed, no RNG needed
  w.mode = 'playing';
  w.frozen = true;
  w.time = 6.5;
  w.dayIndex = dayIndex;
  w.toasts = [];
  w.helpOpen = false;
  w.tool = 'can';
  w.mouse = { x: 700, y: 300, inside: true };
  w.hoverPlot = 9;
}

export function stageShot(w, name) {
  if (name === 'cover') {
    // High summer, every growth stage on show, can in hand over a thirsty bed.
    baseScene(w, 1, 10); // Summer, day 4
    w.coins = 86;
    w.weather = 'sunny'; w.forecast = ['sunny', 'rain', 'cloudy'];
    w.seeds = { tomato: 4, corn: 3, carrot: 5, melon: 2, berry: 1, pumpkin: 2 };
    w.harvest = { tomato: 6, corn: 4, carrot: 3, melon: 1, berry: 0, pumpkin: 0 };
    w.canLevel = 64;
    w.stats = { planted: 14, harvested: 14, earned: 92, sold: 14, watered: 22, tomato: 6 };
    w.quests = w.quests.map((q) => ({ ...q, done: q.id === 'plant6' }));
    plant(w, 0, 'tomato', 0.12);          // sprout
    plant(w, 1, 'tomato', 0.45);          // leafy
    plant(w, 2, 'tomato', 0.78);          // budding
    plant(w, 3, 'tomato', 1, 0.9);        // ripe
    plant(w, 4, 'corn', 0.3);
    plant(w, 5, 'corn', 1, 0.85);         // ripe corn
    plant(w, 6, 'carrot', 0.2);
    plant(w, 7, 'carrot', 0.9);
    plant(w, 8, 'melon', 0.55);
    plant(w, 9, 'melon', 0.35, 0.15);     // thirsty — can hovers here
    plant(w, 10, 'carrot', 1, 0.9);       // ripe
    plant(w, 11, 'tomato', 0.62, 0.7, true); // weedy bed
    plant(w, 12, 'corn', 0.7);
    plant(w, 13, 'melon', 0.15);
    plant(w, 14, 'tomato', 1, 0.9);
    plant(w, 15, 'carrot', 0.5, 0.8, false, true); // pest!
    plant(w, 16, 'corn', 0.9);
    plant(w, 17, 'tomato', 0.25);
    plant(w, 18, 'carrot', 1, 0.9);
    plant(w, 19, 'melon', 0.8);
    plant(w, 20, 'corn', 0.45);
    plant(w, 21, 'tomato', 0.85);
    plant(w, 22, 'carrot', 0.65);
    plant(w, 23, 'melon', 1, 0.9);
    w.toasts = [{ msg: 'Summer — Day 4. The beds are bursting!', t: 0 }];
  } else if (name === 'harvest') {
    // Autumn harvest rush: shears in hand, pumpkins ripe, basket full.
    baseScene(w, 2, 17); // Autumn, day 4
    w.coins = 143;
    w.weather = 'cloudy'; w.forecast = ['cloudy', 'rain', 'sunny'];
    w.tool = 'shears';
    w.seedSel = 'pumpkin';
    w.seeds = { tomato: 2, corn: 1, carrot: 6, melon: 0, berry: 4, pumpkin: 3 };
    w.harvest = { tomato: 8, corn: 6, carrot: 10, melon: 2, berry: 5, pumpkin: 2 };
    w.canLevel = 88;
    w.stats = { planted: 31, harvested: 33, earned: 214, sold: 29, watered: 48, tomato: 9 };
    w.quests = w.quests.map((q) => ({ ...q, done: q.id === 'plant6' || q.id === 'tomato4' }));
    plant(w, 0, 'pumpkin', 1, 0.9);
    plant(w, 1, 'pumpkin', 1, 0.85);
    plant(w, 2, 'pumpkin', 0.7);
    plant(w, 3, 'carrot', 1, 0.9);
    plant(w, 4, 'carrot', 1, 0.9);
    plant(w, 5, 'carrot', 0.4);
    plant(w, 6, 'berry', 0.85);
    plant(w, 7, 'berry', 1, 0.9);
    plant(w, 8, 'berry', 0.6);
    plant(w, 9, 'pumpkin', 1, 0.9);
    plant(w, 10, 'carrot', 0.55);
    plant(w, 11, 'berry', 1, 0.9);
    plant(w, 12, 'pumpkin', 0.5);
    plant(w, 13, 'carrot', 1, 0.9);
    plant(w, 14, 'berry', 0.3);
    plant(w, 15, 'carrot', 0.8);
    plant(w, 16, 'pumpkin', 0.9);
    plant(w, 17, 'berry', 1, 0.9);
    w.mouse = { x: 360, y: 250, inside: true };
    w.hoverPlot = 0;
    w.toasts = [{ msg: 'Harvested 2× Glow Pumpkin!', t: 0 }];
  } else if (name === 'winter') {
    // Winter: Frost Berries under snow, trowel in hand, market basket ready.
    baseScene(w, 3, 24); // Winter, day 4
    w.coins = 210;
    w.weather = 'snow'; w.forecast = ['snow', 'cloudy', 'sunny'];
    w.tool = 'trowel';
    w.seedSel = 'berry';
    w.seeds = { tomato: 0, corn: 0, carrot: 2, melon: 0, berry: 6, pumpkin: 1 };
    w.harvest = { tomato: 4, corn: 2, carrot: 8, melon: 1, berry: 9, pumpkin: 3 };
    w.canLevel = 100;
    w.stats = { planted: 44, harvested: 47, earned: 342, sold: 41, watered: 61, tomato: 12 };
    w.quests = w.quests.map((q) => ({ ...q, done: q.id !== 'harvest20' }));
    plant(w, 0, 'berry', 0.25);
    plant(w, 1, 'berry', 0.6);
    plant(w, 2, 'berry', 1, 0.9);
    plant(w, 3, 'berry', 0.85);
    plant(w, 6, 'berry', 1, 0.9);
    plant(w, 7, 'berry', 0.45);
    plant(w, 8, 'berry', 1, 0.9);
    plant(w, 9, 'berry', 0.7);
    plant(w, 12, 'berry', 1, 0.9);
    plant(w, 13, 'berry', 0.35);
    plant(w, 14, 'berry', 0.9);
    plant(w, 15, 'berry', 1, 0.9);
    plant(w, 18, 'carrot', 1, 0.9);
    plant(w, 19, 'carrot', 0.5);
    plant(w, 20, 'berry', 0.55);
    plant(w, 21, 'berry', 1, 0.9);
    w.mouse = { x: 500, y: 430, inside: true };
    w.hoverPlot = 7;
    w.toasts = [{ msg: 'Winter — Day 4. Frost Berries love the snow!', t: 0 }];
  } else if (name === 'over') {
    // Year-end score screen after a full 28-day year.
    baseScene(w, 4, 27);
    w.mode = 'over';
    w.coins = 268;
    w.stats = { planted: 52, harvested: 56, earned: 418, sold: 48, watered: 74, tomato: 14 };
    w.quests = w.quests.map((q) => ({ ...q, done: true }));
    w.score = 418 + 56 * 10 + 5 * 50 + 268;
    w.stars = 3;
    plant(w, 0, 'berry', 1, 0.9);
    plant(w, 3, 'berry', 1, 0.9);
    plant(w, 6, 'pumpkin', 1, 0.9);
    plant(w, 9, 'tomato', 1, 0.9);
  }
  return w;
}
