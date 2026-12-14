// ABYSSAL LINE — casting. One job: turn a click on the water into a cast
// (aim + power + depth), and run the waiting-for-a-bite phase until the
// bobber dips and the hook window opens.

import { WATER_TOP, GEAR } from './config.js';
import { chooseBiteSpecies, biteDelaySeconds, rollWeight } from './fish.js';

// Start a cast at canvas point (x, y). Power comes from how far down the
// water the player clicked; depth is clamped by the rod.
export function startCast(state, rng, x, y) {
  const rod = GEAR.rod[state.gear.rod];
  const aimDepth = Math.round(((y - WATER_TOP) / (720 - WATER_TOP)) * 1000);
  const depth = Math.max(10, Math.min(rod.maxDepth, aimDepth));
  const species = chooseBiteSpecies(rng, state, depth);
  const weightKg = rollWeight(rng, species, state);
  state.cast = {
    x: Math.max(120, Math.min(1160, x)),
    y: WATER_TOP + 26,
    depth,
    speciesId: species.id,
    weightKg,
    state: 'sinking', // sinking -> waiting -> biting -> hooked | missed
    sinkT: 0,
    waitT: 0,
    biteAt: biteDelaySeconds(rng, state, depth),
    biteWindow: 0,
    biteT: 0,
  };
  state.stats.casts += 1;
  return state.cast;
}

// Advance the cast. Returns 'bite' the moment the bobber dips (hook window
// opens), 'missed' if the player waited out the window, or null.
export function updateCast(state, dt) {
  const cast = state.cast;
  if (!cast) return null;
  if (cast.state === 'sinking') {
    cast.sinkT += dt;
    if (cast.sinkT > 0.7) cast.state = 'waiting';
    return null;
  }
  if (cast.state === 'waiting') {
    cast.waitT += dt;
    if (cast.waitT >= cast.biteAt) {
      cast.state = 'biting';
      cast.biteT = 0;
      return 'bite';
    }
    return null;
  }
  if (cast.state === 'biting') {
    cast.biteT += dt;
    if (cast.biteT > 1.6) {
      cast.state = 'missed';
      state.cast = null;
      return 'missed';
    }
    return null;
  }
  return null;
}

// The player hooks (click / Space) while the bobber is dipping.
export function tryHook(state) {
  const cast = state.cast;
  if (!cast || cast.state !== 'biting') return null;
  cast.state = 'hooked';
  state.stats.hooked += 1;
  return cast;
}

export function cancelCast(state) {
  state.cast = null;
}
