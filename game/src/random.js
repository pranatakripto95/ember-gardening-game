// Ember Garden — small seeded RNG so staged screenshots are reproducible.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function rng() {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}
export function range(rng, a, b) { return a + rng() * (b - a); }
export function pick(rng, table) {
  let r = rng();
  for (const [v, w] of table) { if ((r -= w) <= 0) return v; }
  return table[table.length - 1][0];
}
export function chance(rng, p) { return rng() < p; }
