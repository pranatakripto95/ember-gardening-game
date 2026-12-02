// Ember Garden — renderer. Every pixel is drawn in code on one canvas:
// sky, beds, plants at 4 growth stages, the gardener holding her watering
// can, season calendar, seed + harvest inventories, quests and overlays.
import { VIEW_W, VIEW_H, SEASONS, CROPS, TOOLS, WEATHERS, GARDEN, CAN_MAX, cropById, seasonAt, dayInSeason } from './config.js';
import { plotXY, stageOf, seasonOf, dayNum } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function panel(ctx, x, y, w, h, fill = 'rgba(255,252,240,0.94)') {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,20,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
}
function text(ctx, s, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}
function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function leaf(ctx, x, y, len, ang, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// --- the watering can, drawn at any position/scale (cursor + Mira's hands) ---
export function drawCan(ctx, x, y, s, tilt = -0.35) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
  ctx.fillStyle = '#5b8dd9'; // body
  rr(ctx, -16, -12, 30, 26, 6); ctx.fill();
  ctx.strokeStyle = '#2f5da8'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#7fb2ff'; // spout
  ctx.beginPath(); ctx.moveTo(12, -6); ctx.lineTo(30, -16); ctx.lineTo(34, -10); ctx.lineTo(14, 2); ctx.closePath(); ctx.fill();
  circle(ctx, 33, -14, 5, '#9cc4ff'); // rose head
  ctx.strokeStyle = '#2f5da8'; ctx.lineWidth = 3; // handle
  ctx.beginPath(); ctx.arc(-16, 1, 10, Math.PI * 0.6, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = '#9cc4ff'; rr(ctx, -12, -16, 14, 5, 2); ctx.fill(); // lid
  ctx.restore();
}

function droplets(ctx, x, y, t) {
  ctx.fillStyle = 'rgba(120,180,255,0.9)';
  for (let i = 0; i < 4; i++) {
    const dy = ((t * 60 + i * 18) % 48);
    const dx = Math.sin(i * 2.1) * 8;
    ctx.beginPath(); ctx.arc(x + dx, y + dy, 3, 0, Math.PI * 2); ctx.fill();
  }
}

function drawPlant(ctx, plot, px, py, pw, ph, t) {
  const cx = px + pw / 2;
  const base = py + ph - 14;
  const crop = cropById(plot.crop);
  const st = stageOf(plot);
  const sway = Math.sin(t * 1.6 + px * 0.05) * 2;
  // soil mound
  ctx.fillStyle = plot.water > 0.5 ? '#5a3a22' : '#7a5230';
  ctx.beginPath(); ctx.ellipse(cx, base + 6, pw * 0.32, 8, 0, 0, Math.PI * 2); ctx.fill();
  if (st === 0) {
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - 16); ctx.stroke();
    leaf(ctx, cx - 3, base - 12, 12, -0.9, crop.leaf);
    leaf(ctx, cx + 3, base - 12, 12, 0.9, crop.leaf);
  } else if (st === 1) {
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx + sway, base - 26); ctx.stroke();
    leaf(ctx, cx + sway, base - 18, 26, -0.8, crop.leaf);
    leaf(ctx, cx + sway, base - 18, 26, 0.8, crop.leaf);
    leaf(ctx, cx + sway, base - 26, 24, -0.2, crop.leaf);
    leaf(ctx, cx + sway, base - 26, 24, 0.3, crop.leaf);
  } else {
    const tall = crop.fruit === 'tall';
    const h = tall ? 52 : 34;
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = tall ? 5 : 4;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx + sway, base - h); ctx.stroke();
    leaf(ctx, cx + sway, base - 16, 30, -0.9, crop.leaf);
    leaf(ctx, cx + sway, base - 16, 30, 0.9, crop.leaf);
    leaf(ctx, cx + sway, base - h + 8, 26, -0.4, crop.leaf);
    leaf(ctx, cx + sway, base - h + 8, 26, 0.5, crop.leaf);
    if (st === 2) {
      circle(ctx, cx + sway - 8, base - h - 2, 5, '#fff3c4');
      circle(ctx, cx + sway + 8, base - h - 6, 5, '#fff3c4');
      circle(ctx, cx + sway, base - h - 10, 5, '#ffe08a');
    } else {
      // ripe fruit
      if (crop.fruit === 'big') {
        circle(ctx, cx + sway, base - 16, 17, crop.color);
        circle(ctx, cx + sway - 5, base - 21, 5, 'rgba(255,255,255,0.45)');
        ctx.strokeStyle = '#2f6b2f'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx + sway, base - 32); ctx.quadraticCurveTo(cx + sway + 6, base - 40, cx + sway + 12, base - 36); ctx.stroke();
      } else if (crop.fruit === 'tall') {
        ctx.fillStyle = crop.color;
        rr(ctx, cx + sway - 7, base - 52, 14, 30, 7); ctx.fill();
        ctx.strokeStyle = '#e8a100'; ctx.lineWidth = 1.5;
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(cx + sway - 7, base - 44 + i * 8); ctx.lineTo(cx + sway + 7, base - 44 + i * 8); ctx.stroke(); }
      } else if (crop.fruit === 'root') {
        circle(ctx, cx + sway - 10, base - 8, 6, crop.color);
        circle(ctx, cx + sway + 10, base - 8, 6, crop.color);
        circle(ctx, cx + sway, base - 4, 7, crop.color);
      } else if (crop.fruit === 'bush') {
        for (const [dx, dy] of [[-12, -14], [10, -18], [0, -26], [-2, -8]]) circle(ctx, cx + sway + dx, base + dy, 6, crop.color);
      } else {
        for (const [dx, dy] of [[-11, -12], [11, -16], [0, -24]]) {
          circle(ctx, cx + sway + dx, base + dy, 8, crop.color);
          circle(ctx, cx + sway + dx - 2, base + dy - 2, 2.5, 'rgba(255,255,255,0.5)');
        }
      }
      // ripe sparkle
      const tw = 0.5 + 0.5 * Math.sin(t * 3 + px);
      ctx.fillStyle = `rgba(255,255,180,${0.4 + 0.5 * tw})`;
      ctx.font = '14px system-ui'; ctx.textAlign = 'center';
      ctx.fillText('✦', cx + pw * 0.32, base - h - 8);
    }
  }
  if (plot.weed) {
    ctx.strokeStyle = '#2f6b2f'; ctx.lineWidth = 2.5;
    for (const dx of [-26, -18, 24, 30]) {
      ctx.beginPath(); ctx.moveTo(cx + dx, base + 4);
      ctx.quadraticCurveTo(cx + dx + 4, base - 12, cx + dx + 8, base - 18); ctx.stroke();
    }
  }
  if (plot.pest) {
    const bx = cx - 24, by = base - 4;
    ctx.fillStyle = '#3a2a1a';
    ctx.beginPath(); ctx.ellipse(bx, by, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(bx + i * 4, by + 4); ctx.lineTo(bx + i * 5, by + 10); ctx.stroke(); }
    circle(ctx, bx + 8, by - 4, 5, '#e2452e');
    text(ctx, '!', bx + 8, by - 1, 11, '#fff', 'bold', 'center');
  }
  if (plot.crop && plot.water < 0.25 && plot.growth < 1) {
    ctx.fillStyle = '#7fb2ff';
    ctx.beginPath(); ctx.moveTo(cx + pw * 0.36, base - 26); ctx.quadraticCurveTo(cx + pw * 0.36 + 6, base - 16, cx + pw * 0.36, base - 12);
    ctx.quadraticCurveTo(cx + pw * 0.36 - 6, base - 16, cx + pw * 0.36, base - 26); ctx.fill();
  }
  if (plot.crop && plot.growth < 1) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(ctx, px + 10, py + ph - 8, pw - 20, 4, 2); ctx.fill();
    ctx.fillStyle = '#7ec850'; rr(ctx, px + 10, py + ph - 8, (pw - 20) * plot.growth, 4, 2); ctx.fill();
  }
}

// --- Mira, the gardener, standing on the path with her watering can ---
function drawMira(ctx, x, y, t) {
  const bob = Math.sin(t * 2) * 1.5;
  ctx.save(); ctx.translate(x, y + bob);
  // legs / boots
  ctx.fillStyle = '#5a3a22';
  rr(ctx, -10, -18, 8, 18, 3); ctx.fill();
  rr(ctx, 3, -18, 8, 18, 3); ctx.fill();
  // dress / apron
  ctx.fillStyle = '#3f9e4d';
  ctx.beginPath(); ctx.moveTo(-13, -18); ctx.lineTo(13, -18); ctx.lineTo(17, 6); ctx.lineTo(-17, 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3c4'; rr(ctx, -9, -14, 18, 16, 3); ctx.fill();
  // arms holding the can forward
  ctx.strokeStyle = '#f2c89b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-8, -34); ctx.lineTo(14, -22); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -34); ctx.lineTo(16, -20); ctx.stroke();
  // head + straw hat
  circle(ctx, 0, -44, 11, '#f2c89b');
  ctx.fillStyle = '#e8c33c';
  ctx.beginPath(); ctx.ellipse(0, -50, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -52, 10, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#e2452e'; rr(ctx, -10, -52, 20, 3, 1); ctx.fill();
  // her watering can, in hand
  drawCan(ctx, 24, -20, 0.85, -0.15);
  ctx.restore();
  text(ctx, 'Mira', x, y + 22, 12, '#5a3a22', 'bold', 'center');
}

function drawSky(ctx, w, t) {
  const s = seasonOf(w);
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, s.sky[0]); g.addColorStop(1, s.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // sun / moon
  const sx = 1180, sy = 34;
  if (w.weather === 'rain' || w.weather === 'snow' || w.weather === 'cloudy') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.ellipse(sx, sy, 34, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(sx - 18, sy + 6, 24, 14, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    circle(ctx, sx, sy, 22, '#ffd94d');
    circle(ctx, sx, sy, 16, '#ffe98a');
  }
  // drifting clouds
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 3; i++) {
    const cx = ((t * 8 + i * 430) % (VIEW_W + 200)) - 100;
    const cy = 30 + i * 22;
    ctx.beginPath(); ctx.ellipse(cx, cy, 44, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 26, cy + 5, 30, 10, 0, 0, Math.PI * 2); ctx.fill();
  }
  // hills
  ctx.fillStyle = s.ground;
  ctx.beginPath(); ctx.moveTo(0, 110); ctx.quadraticCurveTo(320, 70, 640, 104);
  ctx.quadraticCurveTo(960, 132, VIEW_W, 96); ctx.lineTo(VIEW_W, VIEW_H); ctx.lineTo(0, VIEW_H); ctx.closePath(); ctx.fill();
  // rain / snow particles
  if (w.weather === 'rain') {
    ctx.strokeStyle = 'rgba(120,160,255,0.7)'; ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const rx = (i * 97 + t * 300) % VIEW_W;
      const ry = (i * 53 + t * 520) % VIEW_H;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 12); ctx.stroke();
    }
  } else if (w.weather === 'snow') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 40; i++) {
      const rx = (i * 89 + t * 30) % VIEW_W;
      const ry = (i * 61 + t * 60) % VIEW_H;
      circle(ctx, rx, ry, 2.5, 'rgba(255,255,255,0.9)');
    }
  }
  // butterflies in warm weather
  if (w.weather === 'sunny' || w.weather === 'heat') {
    for (let i = 0; i < 2; i++) {
      const bx = 300 + i * 500 + Math.sin(t * 0.9 + i * 3) * 40;
      const by = 130 + Math.cos(t * 1.3 + i) * 14;
      const flap = Math.sin(t * 10 + i) * 0.5;
      ctx.fillStyle = i ? '#ff9ecf' : '#ffd94d';
      ctx.save(); ctx.translate(bx, by); ctx.rotate(flap * 0.3);
      ctx.beginPath(); ctx.ellipse(-4, 0, 5, 3, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(4, 0, 5, 3, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
}

function drawTopBar(ctx, w) {
  panel(ctx, 8, 6, VIEW_W - 16, 46, 'rgba(255,252,240,0.94)');
  text(ctx, '🌱 EMBER GARDEN', 22, 36, 22, '#3a6b2f');
  const s = seasonOf(w);
  circle(ctx, 300, 29, 13, s.color);
  text(ctx, s.name.slice(0, 2).toUpperCase(), 300, 33, 11, '#fff', 'bold', 'center');
  text(ctx, `${s.name} · Day ${dayNum(w)} of ${7}`, 320, 36, 18, '#5a3a22');
  const wth = WEATHERS[w.weather];
  text(ctx, `${wth.icon} ${wth.name}`, 520, 36, 18, '#3a5a7a');
  text(ctx, `Next: ${w.forecast.slice(1).map((f) => WEATHERS[f].icon).join(' ')}`, 640, 36, 16, '#7a6a55');
  circle(ctx, 790, 29, 13, '#f2b705');
  text(ctx, '◉', 790, 34, 13, '#a86f00', 'bold', 'center');
  text(ctx, `${w.coins} coins`, 808, 36, 18, '#7a5a00');
  text(ctx, `Score ${w.stats.earned + w.stats.harvested * 10 + w.quests.filter((q) => q.done).length * 50}`, 950, 36, 16, '#5a3a22');
  text(ctx, `★ ${w.quests.filter((q) => q.done).length}/5 quests`, 1100, 36, 16, '#8a6d1a');
}

function drawCalendar(ctx, w) {
  panel(ctx, 8, 58, VIEW_W - 16, 34, 'rgba(255,252,240,0.9)');
  text(ctx, 'CALENDAR', 20, 80, 12, '#7a6a55');
  const x0 = 110, cw = 41, ch = 22, y = 64;
  for (let d = 0; d < 28; d++) {
    const x = x0 + d * cw;
    const s = SEASONS[Math.floor(d / 7)];
    ctx.fillStyle = s.color;
    ctx.globalAlpha = d === w.dayIndex ? 1 : 0.35;
    rr(ctx, x, y, cw - 3, ch, 5); ctx.fill();
    ctx.globalAlpha = 1;
    if (d === w.dayIndex) {
      ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2.5;
      rr(ctx, x - 1, y - 1, cw - 1, ch + 2, 6); ctx.stroke();
    }
    text(ctx, String(d % 7 + 1), x + (cw - 3) / 2, y + 16, 11, d === w.dayIndex ? '#fff' : '#3a2a1a', 'bold', 'center');
  }
}

function drawSeedPanel(ctx, w) {
  panel(ctx, 8, 98, 188, 614);
  text(ctx, '🌰 SEED INVENTORY', 20, 122, 13, '#3a6b2f');
  let y = 132;
  for (const c of CROPS) {
    const sel = w.seedSel === c.id;
    const inSeason = c.seasons.includes(seasonOf(w).id);
    ctx.fillStyle = sel ? 'rgba(126,200,80,0.3)' : 'rgba(0,0,0,0.04)';
    rr(ctx, 16, y, 172, 52, 8); ctx.fill();
    if (sel) { ctx.strokeStyle = '#3f9e4d'; ctx.lineWidth = 2; rr(ctx, 16, y, 172, 52, 8); ctx.stroke(); }
    circle(ctx, 34, y + 26, 11, c.color);
    text(ctx, c.name, 52, y + 20, 12, '#3a2a1a');
    text(ctx, `${c.days}d · ${c.price}c · ${inSeason ? '✓ in season' : '✗ off season'}`, 52, y + 38, 11, inSeason ? '#3f9e4d' : '#b0552a');
    text(ctx, `×${w.seeds[c.id]}`, 168, y + 30, 16, '#3a2a1a', 'bold', 'right');
    // buy button
    ctx.fillStyle = '#f2b705'; rr(ctx, 148, y + 34, 32, 15, 4); ctx.fill();
    text(ctx, `+1 ${c.seed}c`, 164, y + 45, 9, '#5a3a00', 'bold', 'center');
    y += 58;
  }
  text(ctx, 'Click a seed to select · B buys 3', 20, y + 8, 11, '#7a6a55');
  // tools
  text(ctx, '🧰 TOOLS — in hand:', 20, y + 34, 13, '#3a6b2f');
  let ty = y + 44;
  for (const t of TOOLS) {
    const sel = w.tool === t.id;
    ctx.fillStyle = sel ? 'rgba(91,141,217,0.3)' : 'rgba(0,0,0,0.04)';
    rr(ctx, 16, ty, 172, 34, 8); ctx.fill();
    if (sel) { ctx.strokeStyle = '#2f5da8'; ctx.lineWidth = 2; rr(ctx, 16, ty, 172, 34, 8); ctx.stroke(); }
    text(ctx, `[${t.key}] ${t.name}${sel ? '  ◀ in hand' : ''}`, 26, ty + 22, 13, '#3a2a1a');
    ty += 40;
  }
  text(ctx, 'Keys: 1–4 tools · Q–Y seeds', 20, ty + 6, 11, '#7a6a55');
  text(ctx, 'Space use · N next day · H help', 20, ty + 22, 11, '#7a6a55');
}

function drawHarvestPanel(ctx, w) {
  panel(ctx, 1080, 98, 192, 614);
  text(ctx, '🧺 HARVEST', 1092, 122, 13, '#3a6b2f');
  let y = 132;
  let total = 0;
  for (const c of CROPS) {
    const n = w.harvest[c.id];
    total += n * c.price;
    ctx.fillStyle = 'rgba(0,0,0,0.04)'; rr(ctx, 1088, y, 176, 30, 7); ctx.fill();
    circle(ctx, 1104, y + 15, 8, c.color);
    text(ctx, c.name, 1118, y + 19, 12, '#3a2a1a');
    text(ctx, `×${n}  ·  ${c.price}c`, 1252, y + 19, 12, '#7a5a00', 'bold', 'right');
    y += 36;
  }
  text(ctx, `Basket value: ${total} coins`, 1092, y + 20, 13, '#7a5a00');
  // Sell button
  ctx.fillStyle = '#e2452e'; rr(ctx, 1088, y + 32, 176, 40, 9); ctx.fill();
  text(ctx, 'SELL ALL  (S)', 1176, y + 58, 16, '#fff', 'bold', 'center');
  // Next day button
  ctx.fillStyle = '#3f9e4d'; rr(ctx, 1088, y + 84, 176, 40, 9); ctx.fill();
  text(ctx, 'NEXT DAY  (N) →', 1176, y + 110, 16, '#fff', 'bold', 'center');
  // Quests
  const qy = y + 140;
  text(ctx, '📜 QUESTS', 1092, qy + 16, 13, '#3a6b2f');
  let qyy = qy + 26;
  for (const q of w.quests) {
    text(ctx, q.done ? '☑' : '☐', 1092, qyy + 12, 13, q.done ? '#3f9e4d' : '#7a6a55');
    text(ctx, q.text, 1112, qyy + 12, 11, q.done ? '#9a8a70' : '#3a2a1a');
    text(ctx, `+${q.reward}c`, 1252, qyy + 12, 11, '#8a6d1a', 'bold', 'right');
    qyy += 22;
  }
  text(ctx, 'M mute · H help', 1092, 700, 11, '#7a6a55');
}

function drawGarden(ctx, w) {
  // garden ground
  panel(ctx, 204, 98, 868, 614, 'rgba(255,252,240,0.55)');
  // beds
  for (let i = 0; i < w.plots.length; i++) {
    const p = plotXY(i);
    const plot = w.plots[i];
    ctx.fillStyle = plot.water > 0.5 ? '#6b4426' : '#8a5a33';
    rr(ctx, p.x, p.y, GARDEN.pw, GARDEN.ph, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(60,35,10,0.5)'; ctx.lineWidth = 2; rr(ctx, p.x, p.y, GARDEN.pw, GARDEN.ph, 10); ctx.stroke();
    // furrows
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 2;
    for (let f = 1; f <= 3; f++) {
      ctx.beginPath(); ctx.moveTo(p.x + 8, p.y + (f * GARDEN.ph) / 4); ctx.lineTo(p.x + GARDEN.pw - 8, p.y + (f * GARDEN.ph) / 4); ctx.stroke();
    }
    if (plot.crop) drawPlant(ctx, plot, p.x, p.y, GARDEN.pw, GARDEN.ph, w.time);
    if (w.hoverPlot === i) {
      ctx.strokeStyle = w.tool === 'can' ? '#5b8dd9' : '#fff';
      ctx.lineWidth = 3; rr(ctx, p.x - 2, p.y - 2, GARDEN.pw + 4, GARDEN.ph + 4, 12); ctx.stroke();
    }
    if (w.flashPlot === i && w.flashT > 0) {
      ctx.fillStyle = `rgba(255,255,180,${w.flashT})`;
      rr(ctx, p.x, p.y, GARDEN.pw, GARDEN.ph, 10); ctx.fill();
    }
  }
  // path strip: pond + Mira + hints
  ctx.fillStyle = '#d9c49a'; rr(ctx, 216, 612, 844, 92, 10); ctx.fill();
  // pond (click to refill the can)
  ctx.fillStyle = '#7fb2ff'; ctx.beginPath(); ctx.ellipse(980, 656, 72, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a8ccff'; ctx.beginPath(); ctx.ellipse(962, 648, 30, 10, 0, 0, Math.PI * 2); ctx.fill();
  text(ctx, '💧 Pond — click to refill', 980, 700, 11, '#2f5da8', 'bold', 'center');
  drawMira(ctx, 268, 668, w.time);
  // tool in hand + can level
  const tool = TOOLS.find((t) => t.id === w.tool);
  text(ctx, `In hand: ${tool.name}`, 330, 640, 16, '#3a2a1a');
  text(ctx, tool.hint, 330, 660, 12, '#7a6a55');
  text(ctx, `Can: ${w.canLevel}/${CAN_MAX}`, 330, 682, 13, '#2f5da8');
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; rr(ctx, 430, 672, 160, 12, 6); ctx.fill();
  ctx.fillStyle = '#5b8dd9'; rr(ctx, 430, 672, 160 * (w.canLevel / CAN_MAX), 12, 6); ctx.fill();
  // toasts
  let ty = 620;
  for (const t of w.toasts.slice(-3)) {
    ctx.fillStyle = 'rgba(40,30,15,0.85)';
    const tw = ctx.measureText(t.msg).width + 24;
    rr(ctx, 640 - tw / 2, ty - 16, tw, 24, 8); ctx.fill();
    text(ctx, t.msg, 640, ty + 1, 13, '#fff', 'bold', 'center');
    ty -= 28;
  }
  // watering-can cursor over the garden
  if (w.tool === 'can' && w.mouse.inside && w.hoverPlot >= 0) {
    drawCan(ctx, w.mouse.x + 14, w.mouse.y - 6, 1.0);
    droplets(ctx, w.mouse.x + 34, w.mouse.y + 4, w.time);
  } else if (w.tool === 'shears' && w.mouse.inside && w.hoverPlot >= 0) {
    text(ctx, '✂', w.mouse.x, w.mouse.y, 22, '#3a2a1a', 'bold', 'center');
  }
}

function drawTitle(ctx, w) {
  ctx.fillStyle = 'rgba(30,50,25,0.55)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 340, 130, 600, 440);
  text(ctx, '🌱 EMBER GARDEN', 640, 200, 44, '#3a6b2f', 'bold', 'center');
  text(ctx, 'A four-season garden, grown by you', 640, 232, 18, '#7a6a55', 'bold', 'center');
  text(ctx, 'Plant seeds in season, water them, chase the pests,', 640, 280, 16, '#3a2a1a', 'normal', 'center');
  text(ctx, 'harvest at the perfect moment and sell at the market.', 640, 304, 16, '#3a2a1a', 'normal', 'center');
  text(ctx, 'Rain waters for free — heatwaves dry the soil fast.', 640, 328, 16, '#3a2a1a', 'normal', 'center');
  text(ctx, 'Finish all 4 seasons (28 days) for your star rating!', 640, 352, 16, '#3a2a1a', 'normal', 'center');
  text(ctx, 'Mouse: click plots & panels   ·   1–4 tools   ·   Q–Y seeds', 640, 398, 14, '#5a3a22', 'bold', 'center');
  text(ctx, 'Space water · E harvest · S sell · N next day · H help', 640, 422, 14, '#5a3a22', 'bold', 'center');
  ctx.fillStyle = '#3f9e4d'; rr(ctx, 490, 450, 300, 52, 12); ctx.fill();
  text(ctx, '▶  START GARDENING', 640, 484, 20, '#fff', 'bold', 'center');
  text(ctx, 'Original game — art, sound & music made in code', 640, 540, 12, '#9a8a70', 'normal', 'center');
}

function drawOver(ctx, w) {
  ctx.fillStyle = 'rgba(30,50,25,0.6)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 340, 110, 600, 490);
  text(ctx, '🎉 THE YEAR IS DONE!', 640, 170, 34, '#3a6b2f', 'bold', 'center');
  text(ctx, '★'.repeat(w.stars) + '☆'.repeat(3 - w.stars), 640, 220, 44, '#f2b705', 'bold', 'center');
  text(ctx, `Final score: ${w.score}`, 640, 262, 24, '#3a2a1a', 'bold', 'center');
  text(ctx, `Coins in purse: ${w.coins}`, 640, 300, 16, '#3a2a1a', 'normal', 'center');
  text(ctx, `Crops harvested: ${w.stats.harvested}   ·   Coins earned selling: ${w.stats.earned}`, 640, 328, 16, '#3a2a1a', 'normal', 'center');
  text(ctx, `Seeds planted: ${w.stats.planted}   ·   Plots watered: ${w.stats.watered}`, 640, 356, 16, '#3a2a1a', 'normal', 'center');
  text(ctx, `Quests finished: ${w.quests.filter((q) => q.done).length} / 5`, 640, 384, 16, '#3a2a1a', 'normal', 'center');
  const best = w.stars === 3 ? 'Master Gardener! The valley eats well this winter.' : w.stars === 2 ? 'Fine harvest! A season or two more and the valley feasts.' : 'A humble first year — the soil remembers every seed.';
  text(ctx, best, 640, 420, 15, '#5a3a22', 'bold', 'center');
  ctx.fillStyle = '#3f9e4d'; rr(ctx, 490, 450, 300, 52, 12); ctx.fill();
  text(ctx, '↻  PLAY AGAIN (Enter)', 640, 484, 18, '#fff', 'bold', 'center');
  text(ctx, 'Thanks for playing Ember Garden!', 640, 540, 12, '#9a8a70', 'normal', 'center');
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(30,50,25,0.6)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 380, 130, 520, 430);
  text(ctx, 'HOW TO PLAY', 640, 180, 26, '#3a6b2f', 'bold', 'center');
  const lines = [
    ['1 Trowel', 'plant the selected seed (in-season only)'],
    ['2 Watering Can', 'water a plot — dry soil stops growth'],
    ['3 Shears', 'harvest ripe crops (sparkling fruit)'],
    ['4 Bug Spray', 'chase pests off your plants'],
    ['Q W E R T Y', 'pick a seed: Tomato Corn Carrot Melon Berry Pumpkin'],
    ['Space / Click', 'use the tool in hand on a plot'],
    ['S', 'sell the whole harvest basket'],
    ['B', 'buy 3 seeds of the selected crop'],
    ['N', 'end the day — plants grow, weather rolls in'],
    ['Rain', 'waters every plot for free. Heat dries them out.'],
    ['Pond', 'click it to refill your watering can'],
    ['Goal', '28 days, 4 seasons — best score wins the stars!'],
  ];
  let y = 214;
  for (const [k, v] of lines) {
    text(ctx, k, 410, y, 14, '#3a6b2f');
    text(ctx, v, 580, y, 13, '#3a2a1a', 'normal');
    y += 28;
  }
  text(ctx, 'Press H or Esc to close', 640, 530, 14, '#7a6a55', 'bold', 'center');
}

export function render(ctx, w) {
  drawSky(ctx, w, w.time);
  drawTopBar(ctx, w);
  drawCalendar(ctx, w);
  drawSeedPanel(ctx, w);
  drawGarden(ctx, w);
  drawHarvestPanel(ctx, w);
  if (w.helpOpen) drawHelp(ctx);
  if (w.mode === 'title') drawTitle(ctx, w);
  if (w.mode === 'over') drawOver(ctx, w);
}
