// Ember Garden — entry point: fixed 1280x720 canvas, requestAnimationFrame
// loop, staged screenshot scenes via ?shot=cover|harvest|winter|over.
import { VIEW_W, VIEW_H } from './config.js';
import { newWorld, update } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const world = newWorld(20261201);
attachInput(canvas, world);

// Staged screenshot scenes: ?shot=cover|harvest|winter|over renders one
// frozen tableau from the game's own state, for the maker's screenshots.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  stageShot(world, shot);
  document.title = `Ember Garden — ${shot}`;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!world.frozen) update(world, dt);
  render(ctx, world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
