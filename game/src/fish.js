// ABYSSAL LINE — fish in the water. One job: decide which shadows glide
// under the platform, how they move, and which species answers a cast.
// Shadows are what the player reads: size, depth and glow hint at the catch.

import { SPECIES, ZONES, speciesForZone, GEAR } from './config.js';
import { range, pick, weightedPick, chance } from './random.js';

const RARITY_WEIGHT = { common: 10, uncommon: 5, rare: 2.2, legendary: 0.7, mythic: 0.15 };

// A shadow: a fish silhouette swimming in the water, not yet hooked.
export function spawnShadow(rng, zoneId, phase, index) {
  const pool = speciesForZone(zoneId, phase);
  const species = pool.length ? pick(rng, pool) : SPECIES[0];
  const depthFrac = range(rng, 0.15, 0.95);
  return {
    speciesId: species.id,
    x: range(rng, 60, 1220),
    y: 240 + depthFrac * 440,
    vx: (rng() < 0.5 ? -1 : 1) * range(rng, 12, 42),
    depth: Math.round(ZONES[zoneId].minDepth + depthFrac * (ZONES[zoneId].maxDepth - ZONES[zoneId].minDepth)),
    size: range(rng, 0.7, 1.15),
    wobble: range(rng, 0, Math.PI * 2),
    seedOffset: index * 1.7,
  };
}

export function spawnShadows(rng, zoneId, phase, count) {
  const shadows = [];
  for (let i = 0; i < count; i++) shadows.push(spawnShadow(rng, zoneId, phase, i));
  return shadows;
}

export function updateShadow(shadow, dt, time) {
  shadow.x += shadow.vx * dt;
  shadow.wobble += dt * 2;
  if (shadow.x < -80) { shadow.x = 1360; }
  if (shadow.x > 1360) { shadow.x = -80; }
  return shadow;
}

// Which species bites the hook. Depth, phase, lure and the King rule all
// matter: the King only answers at 1000 m, at midnight, with a good lure.
export function chooseBiteSpecies(rng, state, depth) {
  const phase = state.minutes < 23 * 60 ? 'DUSK' : state.minutes < 29 * 60 ? 'MIDNIGHT' : 'DAWN';
  const zone = ZONES[state.zone];
  // The King: max depth, midnight, and the player must own the King Lure
  // or the Trench Rod — otherwise he never rises.
  if (depth >= 1000 && phase === 'MIDNIGHT' && (state.gear.lure >= 2 || state.gear.rod >= 2)) {
    if (chance(rng, 0.35)) return SPECIES[23];
  }
  const pool = SPECIES.filter((s) => {
    if (s.zone !== state.zone) return false;
    if (!s.phase.includes(phase)) return false;
    if (depth < s.minDepth - 60 || depth > s.maxDepth + 120) return false;
    if (s.id === 23) return false; // the King is handled above
    return true;
  });
  const candidates = pool.length ? pool : speciesForZone(state.zone, phase);
  const entries = candidates.map((s) => [s, RARITY_WEIGHT[s.rarity] || 1]);
  return weightedPick(rng, entries);
}

// Seconds until the bite, after the cast lands. Better lures bite faster;
// deeper water takes longer to reach.
export function biteDelaySeconds(rng, state, depth) {
  const lure = GEAR.lure[state.gear.lure];
  const base = range(rng, 2.2, 5.0);
  const depthSlow = depth / 1000 * 2.0;
  const lureFast = lure.biteBonus * 1.1;
  return Math.max(1.2, base + depthSlow - lureFast);
}

// Roll the weight of a hooked fish (heavier with better gear, slightly).
export function rollWeight(rng, species, state) {
  const [lo, hi] = species.weightKg;
  const skill = state.gear.rod * 0.08 + state.gear.reel * 0.05;
  const t = Math.pow(rng(), 1.1 - skill);
  return lo + t * (hi - lo);
}

export function speciesById(id) {
  return SPECIES[id];
}
