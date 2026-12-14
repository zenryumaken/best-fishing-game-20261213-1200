// ABYSSAL LINE — game state. One job: hold the night, the coins, the
// inventory, the catch log and the 5-night campaign, and the pure helpers
// that read or change them. No drawing, no input here.

import { NIGHT, TOTAL_NIGHTS, nightQuota, SPECIES } from './config.js';

export function newGame(seed) {
  return {
    seed,
    screen: 'title', // title | fishing | fight | log | shop | nightend | campaignend
    night: 1,
    minutes: NIGHT.startMinutes, // simulated clock, 18:00 at dusk
    coins: 0,
    nightCoins: 0, // value of tonight's catch, sold at dawn
    catches: [], // {speciesId, name, weightKg, value, zone, night}
    bestiary: new Set(), // species ids ever caught
    gear: { rod: 0, reel: 0, line: 0, lure: 0 },
    zone: 0,
    depth: 40, // metres, where the line is set
    cast: null, // live cast: {x, y, state, biteAt, hookedSpeciesId, ...}
    fight: null, // live fight state (see fight.js)
    message: '',
    messageUntil: 0,
    stats: { casts: 0, hooked: 0, caught: 0, snapped: 0, escaped: 0 },
    soldTotal: 0,
    campaignWon: false,
    lastCatch: null,
    kingCaught: false,
  };
}

export function phaseName(state) {
  const m = state.minutes;
  if (m < 23 * 60) return 'DUSK';
  if (m < 29 * 60) return 'MIDNIGHT';
  return 'DAWN';
}

export function clockText(state) {
  const m = Math.floor(state.minutes) % (24 * 60);
  const h = Math.floor(m / 60);
  const mm = Math.floor(m % 60);
  return String(h).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
}

export function quota(state) {
  return nightQuota(state.night);
}

export function quotaProgress(state) {
  return Math.min(1, state.nightCoins / quota(state));
}

export function nightLabel(state) {
  return 'NIGHT ' + state.night + ' / ' + TOTAL_NIGHTS;
}

export function addCatch(state, species, weightKg) {
  const value = Math.max(1, Math.round(weightKg * species.valuePerKg));
  const entry = {
    speciesId: species.id,
    name: species.name,
    weightKg: Math.round(weightKg * 100) / 100,
    value,
    zone: species.zone,
    rarity: species.rarity,
    night: state.night,
  };
  state.catches.push(entry);
  state.nightCoins += value;
  state.bestiary.add(species.id);
  state.lastCatch = entry;
  state.stats.caught += 1;
  if (species.id === 23) state.kingCaught = true;
  return entry;
}

export function sellNightCatch(state) {
  const total = state.nightCoins;
  state.coins += total;
  state.soldTotal += total;
  state.lastSold = total;
  state.lastSoldCount = state.catches.length;
  state.nightCoins = 0;
  state.catches = [];
  return total;
}

export function advanceNight(state) {
  state.night += 1;
  state.minutes = NIGHT.startMinutes;
  state.cast = null;
  state.fight = null;
  if (state.night > TOTAL_NIGHTS) {
    state.campaignWon = true;
    state.screen = 'campaignend';
  } else {
    // Deeper zones unlock with the campaign; keep the deepest unlocked zone.
    if (state.night >= 2 && state.zone < 1) state.zone = 1;
    if (state.night >= 3 && state.zone < 2) state.zone = 2;
    state.screen = 'fishing';
  }
}

export function advanceTime(state, minutes) {
  state.minutes += minutes;
  if (state.minutes >= NIGHT.endMinutes) {
    state.minutes = NIGHT.endMinutes;
    return true; // dawn: night is over
  }
  return false;
}

export function nightIsOver(state) {
  return state.minutes >= NIGHT.endMinutes;
}

export function bestiaryCount(state) {
  return state.bestiary.size;
}

export function totalSpecies() {
  return SPECIES.length;
}

export function setMessage(state, text, nowSeconds) {
  state.message = text;
  state.messageUntil = nowSeconds + 3.5;
}
