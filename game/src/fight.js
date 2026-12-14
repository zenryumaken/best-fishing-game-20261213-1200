// ABYSSAL LINE — the tension fight. One job: the pure rules of reeling a
// hooked fish in. No drawing, no input: given "is the player holding?" and
// a time step, it returns what happened. This is what shots.js replays and
// what the playtest drives.

import { FIGHT, GEAR } from './config.js';

export function startFight(state, cast) {
  const weight = cast.weightKg;
  const stamina = FIGHT.baseStamina + weight * 0.55 + (cast.speciesId === 23 ? 14 : 0);
  state.fight = {
    speciesId: cast.speciesId,
    weightKg: weight,
    tension: 45,
    distance: 100, // percent of line still out
    stamina,
    staminaMax: stamina,
    surgeT: 0,
    surging: false,
    surgeStrength: 0,
    redT: 0, // seconds spent over the red line
    slackT: 0, // seconds spent under the slack line
    elapsed: 0,
    result: null, // 'caught' | 'snapped' | 'escaped'
  };
  state.screen = 'fight';
  return state.fight;
}

// One step of the fight. holding = mouse down / Space held.
// Returns 'caught' | 'snapped' | 'escaped' | null.
export function updateFight(state, dt, holding, rng) {
  const f = state.fight;
  if (!f || f.result) return f.result;
  f.elapsed += dt;

  // Surges: the fish fights back in bursts. Bigger fish surge harder.
  f.surgeT -= dt;
  if (f.surgeT <= 0) {
    f.surging = true;
    f.surgeStrength = 14 + f.weightKg * 0.9 + (f.speciesId === 23 ? 10 : 0);
    f.surgeT = 1.6 + rng() * 2.2;
    f.surgeLen = 0.9 + rng() * 0.9;
  }
  if (f.surging) {
    f.surgeLen -= dt;
    if (f.surgeLen <= 0) f.surging = false;
  }

  const reel = GEAR.reel[state.gear.reel];
  const line = GEAR.line[state.gear.line];
  const surgePush = f.surging ? f.surgeStrength : 0;

  if (holding) {
    f.tension += (FIGHT.reelRate * reel.reelPower + surgePush * 0.4) * dt;
    // Good reeling (in the green) wears the fish down.
    if (f.tension >= FIGHT.greenLow && f.tension <= FIGHT.greenHigh) {
      f.stamina -= dt * (0.9 + reel.reelPower * 0.35);
      f.distance -= dt * (7 + reel.reelPower * 3);
    }
  } else {
    f.tension -= FIGHT.relaxRate * dt;
    if (f.surging) f.tension += surgePush * 0.55 * dt;
  }
  // Line strength widens the safe band: stronger line forgives red tension.
  const redLine = FIGHT.redLine + (line.strength - 1) * 6;
  f.tension = Math.max(0, Math.min(100, f.tension));

  if (f.tension >= redLine) f.redT += dt; else f.redT = 0;
  if (f.tension <= FIGHT.slackLine) f.slackT += dt; else f.slackT = 0;

  if (f.redT >= FIGHT.snapSeconds) {
    f.result = 'snapped';
    state.stats.snapped += 1;
    return 'snapped';
  }
  if (f.slackT >= FIGHT.escapeSeconds) {
    f.result = 'escaped';
    state.stats.escaped += 1;
    return 'escaped';
  }
  if (f.stamina <= 0 || f.distance <= 0) {
    f.result = 'caught';
    return 'caught';
  }
  return null;
}

export function fightZone(tension) {
  if (tension < FIGHT.greenLow) return 'slack';
  if (tension <= FIGHT.greenHigh) return 'green';
  if (tension < FIGHT.redLine) return 'high';
  return 'red';
}
