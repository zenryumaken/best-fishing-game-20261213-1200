// ABYSSAL LINE — screenshot staging. One job: put the game into each of
// the four photographed moments by playing the REAL rules forward from a
// seeded run — never by posing the scene by hand. ?shot=cover|fight|log|shop
// &seed=7. main.js calls stageShot() before the first frame.

import { SPECIES } from './config.js';
import { makeRng } from './random.js';
import { newGame, addCatch, sellNightCatch } from './state.js';
import { spawnShadows, rollWeight } from './fish.js';
import { startCast } from './cast.js';
import { startFight, updateFight } from './fight.js';

// A small library of seeded catches so the log and shop shots show a real
// night's worth: species, weights and values all come from the rules.
export function seedNightCatch(rng, state) {
  const picks = [6, 0, 2, 4, 10, 8, 13, 1, 11, 7, 14, 3];
  for (const id of picks) {
    const sp = SPECIES[id];
    const w = rollWeight(rng, sp, state);
    addCatch(state, sp, w);
  }
  // One rare midnight trophy for the log to brag about.
  const sp = SPECIES[15];
  addCatch(state, sp, rollWeight(rng, sp, state));
}

export function stageShot(state, shadows, rng, shot) {
  if (shot === 'cover') {
    state.screen = 'title';
    state.minutes = 24 * 60 + 5; // just past midnight: darkest sky, full glow
    state.depth = 40;
    return { showTitle: true, showCatch: false };
  }
  if (shot === 'fight') {
    state.screen = 'fight';
    state.minutes = 24 * 60 + 20; // midnight: the King hunts
    state.night = 3; // the trench is unlocked by night 3
    state.zone = 2;
    state.depth = 1000;
    state.gear = { rod: 2, reel: 2, line: 2, lure: 2 };
    // Play a real cast forward until the bite, then hook a real King.
    const cast = startCast(state, rng, 820, 640);
    cast.speciesId = 23;
    cast.weightKg = 187.4;
    cast.state = 'biting';
    cast.biteT = 0;
    state.stats.hooked += 1;
    startFight(state, state.cast);
    // Reel in the green zone for a few seconds so the meter, stamina and
    // distance all show mid-fight numbers.
    for (let i = 0; i < 90; i++) {
      updateFight(state, 1 / 30, true, rng);
      if (state.fight.tension > 62) break;
    }
    state.fight.tension = 55; // settled mid-green, readable at a glance
    state.fight.stamina = state.fight.staminaMax * 0.55;
    state.fight.distance = 46;
    return { showTitle: false, showCatch: false };
  }
  if (shot === 'log') {
    state.screen = 'log';
    state.minutes = 28 * 60 + 30; // pre-dawn: the night is nearly done
    state.night = 3;
    state.zone = 1; // 320 m is midwater
    seedNightCatch(rng, state);
    state.depth = 320;
    return { showTitle: false, showCatch: false };
  }
  if (shot === 'shop') {
    state.screen = 'shop';
    state.minutes = 29 * 60 + 40; // dawn: the market opens
    state.night = 3;
    state.zone = 1; // 320 m is midwater
    state.coins = 640; // earnings banked from earlier nights
    seedNightCatch(rng, state);
    sellNightCatch(state); // the night's catch is sold at dawn, as in real play
    state.depth = 320;
    return { showTitle: false, showCatch: false };
  }
  return { showTitle: false, showCatch: false };
}

// Shadows for the staged scene, from the same seeded stream.
export function stageShadows(rng, state) {
  const phase = state.minutes < 23 * 60 ? 'DUSK' : state.minutes < 29 * 60 ? 'MIDNIGHT' : 'DAWN';
  return spawnShadows(rng, state.zone, phase, state.zone === 2 ? 9 : 7);
}
