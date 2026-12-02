// Ember Garden — keyboard + mouse input. Click regions mirror the renderer:
// plots, pond, seed rows (+buy), tool rows, Sell / Next Day buttons, overlays.
import { CROPS, TOOLS, GARDEN } from './config.js';
import { plotAt, useToolAt, refillCan, sellAll, buySeeds, nextDay, startGame } from './world.js';
import { sfx, toggleMute, startMusic } from './audio.js';

const SEED_KEYS = { q: 'tomato', w: 'corn', e: 'carrot', r: 'melon', t: 'berry', y: 'pumpkin' };

export function attachInput(canvas, w) {
  function scalePos(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = scalePos(e);
    w.mouse.x = p.x; w.mouse.y = p.y; w.mouse.inside = true;
    w.hoverPlot = plotAt(w, p.x, p.y);
  });
  canvas.addEventListener('mouseleave', () => { w.mouse.inside = false; w.hoverPlot = -1; });

  canvas.addEventListener('click', (e) => {
    const p = scalePos(e);
    sfx.unlock(); startMusic();
    if (w.mode === 'title') { startGame(w); return; }
    if (w.mode === 'over') { startGame(w); return; }
    if (w.helpOpen) { w.helpOpen = false; return; }
    // pond refill
    if (p.x > 908 && p.x < 1052 && p.y > 626 && p.y < 686) { refillCan(w); return; }
    // seed rows: select (left) or buy 1 (right +button)
    for (let i = 0; i < CROPS.length; i++) {
      const y = 132 + i * 58;
      if (p.x > 16 && p.x < 188 && p.y > y && p.y < y + 52) {
        if (p.x > 148 && p.y > y + 34) buySeeds(w, CROPS[i].id, 1);
        else { w.seedSel = CROPS[i].id; sfx.click(); }
        return;
      }
    }
    // tool rows
    const toolY0 = 132 + CROPS.length * 58 + 44;
    for (let i = 0; i < TOOLS.length; i++) {
      const y = toolY0 + i * 40;
      if (p.x > 16 && p.x < 188 && p.y > y && p.y < y + 34) { w.tool = TOOLS[i].id; sfx.click(); return; }
    }
    // sell / next-day buttons (positions mirror render.js harvest panel)
    const baseY = 132 + CROPS.length * 36;
    if (p.x > 1088 && p.x < 1264 && p.y > baseY + 32 && p.y < baseY + 72) { sellAll(w); return; }
    if (p.x > 1088 && p.x < 1264 && p.y > baseY + 84 && p.y < baseY + 124) { nextDay(w); return; }
    // garden plot
    const i = plotAt(w, p.x, p.y);
    if (i >= 0) useToolAt(w, i);
  });

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (w.mode === 'title' && (k === 'enter' || k === ' ')) { startGame(w); return; }
    if (w.mode === 'over' && k === 'enter') { startGame(w); return; }
    if (k === 'h' || k === 'escape') { w.helpOpen = !w.helpOpen; return; }
    if (w.mode !== 'playing' || w.helpOpen) return;
    if (k >= '1' && k <= '4') { w.tool = TOOLS[Number(k) - 1].id; sfx.click(); return; }
    if (SEED_KEYS[k]) { w.seedSel = SEED_KEYS[k]; sfx.click(); return; }
    if (k === ' ') { e.preventDefault(); sfx.unlock(); useToolAt(w, w.hoverPlot); return; }
    if (k === 'e') { const t = w.tool; w.tool = 'shears'; useToolAt(w, w.hoverPlot); w.tool = t; return; }
    if (k === 's') { sellAll(w); return; }
    if (k === 'b') { buySeeds(w, w.seedSel, 3); return; }
    if (k === 'n') { nextDay(w); return; }
    if (k === 'm') { const m = toggleMute(); toast0(w, m ? 'Sound off.' : 'Sound on.'); }
  });
}

function toast0(w, msg) { w.toasts.push({ msg, t: 0 }); }
