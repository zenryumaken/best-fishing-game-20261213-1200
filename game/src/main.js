// ABYSSAL LINE — bootstrap and game loop. One job: own the screens, the
// clock and the frame; every rule lives in the module it belongs to.
// Screens: title -> fishing -> fight -> (catch) -> fishing ... -> dawn
// -> shop -> next night. Log (L) overlays fishing at any time.

import { CANVAS_W, CANVAS_H, ZONES, SPECIES, GEAR } from './config.js';
import { makeRng } from './random.js';
import { newGame, phaseName, addCatch, sellNightCatch, advanceNight, advanceTime, nightIsOver, setMessage } from './state.js';
import { spawnShadows, updateShadow, speciesById } from './fish.js';
import { startCast, updateCast, tryHook } from './cast.js';
import { startFight, updateFight } from './fight.js';
import { drawScene } from './render.js';
import { buildHud, updateHud, showFightPanel, updateFightPanel, showLogPanel, showShopPanel, showEndPanel } from './ui.js';
import { ensureAudio, playSplash, playBite, playCatch, playSnap, playCoin, playKing } from './audio.js';
import { bindInput, isInWater } from './input.js';
import { stageShot, stageShadows } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');

const rng = makeRng(seed);
const state = newGame(seed);
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

let shadows = spawnShadows(rng, 0, 'DUSK', 7);
let time = 0; // seconds since load, for animation only
let holding = false;
let catchBannerUntil = 0;
let shotOpts = { showTitle: false, showCatch: false };

// Exposed for the playtest harness and the shop's "next night" button.
window.__abyssal = {
  state,
  sellAndAdvance() {
    playCoin();
    showShopPanel(state, false);
    advanceNight(state);
    if (state.campaignWon) {
      showEndPanel(state, true, true);
      updateHud(state);
      return state.night;
    }
    shadows = spawnShadows(rng, state.zone, phaseName(state), 7);
    updateHud(state);
    return state.night;
  },
};

buildHud();
showFightPanel(state, false);

// ---- screenshot staging: play the real rules forward, never pose ----
if (shot) {
  shotOpts = stageShot(state, shadows, rng, shot);
  shadows = stageShadows(rng, state);
  if (shot === 'fight') showFightPanel(state, true);
  if (shot === 'log') showLogPanel(state, true);
  if (shot === 'shop') showShopPanel(state, true);
  updateHud(state);
  if (state.fight) updateFightPanel(state);
  drawScene(ctx, state, shadows, 1.2, shotOpts);
  // Freeze the staged frame: no loop, no clock drift, same pixels every run.
} else {
  requestAnimationFrame(frame);
}

function startNightFishing() {
  state.screen = 'fishing';
  state.minutes = 18 * 60;
  shadows = spawnShadows(rng, state.zone, 'DUSK', 7);
  setMessage(state, 'Night ' + state.night + ': cast a line — click the water!', time);
}

function endNightToMarket() {
  state.screen = 'nightend';
  showFightPanel(state, false);
  showLogPanel(state, false);
  // The night's catch is sold at dawn, so the market opens with the coins
  // in hand and gear can be bought right away.
  sellNightCatch(state);
  playCoin();
  showEndPanel(state, true, false);
}

function onPress(x, y) {
  ensureAudio();
  if (state.screen === 'title') {
    startNightFishing();
    return;
  }
  if (state.screen === 'nightend' || state.screen === 'shop' || state.screen === 'log' || state.screen === 'campaignend') return;
  if (state.screen === 'fight') return; // holding is the fight input
  if (state.screen !== 'fishing') return;
  if (!isInWater(y)) return;
  if (state.cast && state.cast.state === 'biting') { onHook(); return; }
  if (state.cast) return; // one line in the water at a time
  startCast(state, rng, x, y);
  playSplash();
  setMessage(state, 'Line down at ' + state.cast.depth + ' m… watch the bobber', time);
}

function onHook() {
  if (state.screen !== 'fishing') return;
  const cast = tryHook(state);
  if (cast) {
    const species = speciesById(cast.speciesId);
    if (species.id === 23) playKing();
    else playBite();
    startFight(state, cast);
    showFightPanel(state, true);
    setMessage(state, 'HOOKED: ' + species.name + '! Hold to reel!', time);
  }
}

bindInput(canvas, {
  onPress,
  onHook,
  onHoldStart() { holding = true; },
  onHoldEnd() { holding = false; },
  onToggleLog() {
    if (state.screen === 'fishing') { state.screen = 'log'; showLogPanel(state, true); }
    else if (state.screen === 'log') { state.screen = 'fishing'; showLogPanel(state, false); }
  },
  onStart() { if (state.screen === 'title') startNightFishing(); },
  onZoneKey(z) {
    if (state.screen !== 'fishing') return;
    if (state.night >= ZONES[z].unlockNight) {
      state.zone = z;
      state.depth = ZONES[z].minDepth + 40;
      state.cast = null;
      shadows = spawnShadows(rng, z, phaseName(state), 7);
    }
  },
  onDepthChange(d) {
    if (state.screen !== 'fishing') return;
    const rod = GEAR.rod[state.gear.rod];
    state.depth = Math.max(10, Math.min(rod.maxDepth, state.depth + d));
  },
  onMute() { /* audio toggle lives in audio.js; M is reserved for later */ },
});

let last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  time += dt;

  // Simulated clock: about 1 game-hour per 40 real seconds of play, plus
  // the minutes each cast, bite and catch costs — a night lasts ~6 minutes.
  if (state.screen === 'fishing' || state.screen === 'fight') {
    state.minutes += dt * 1.6;
  }

  for (const s of shadows) updateShadow(s, dt, time);

  if (state.screen === 'fishing' && state.cast) {
    const ev = updateCast(state, dt);
    if (ev === 'bite') playBite();
    if (ev === 'missed') {
      setMessage(state, 'Too slow — the fish stole the bait. Cast again!', time);
      advanceTime(state, 6);
    }
  }

  if (state.screen === 'fight' && state.fight) {
    const result = updateFight(state, dt, holding, rng);
    updateFightPanel(state);
    if (result === 'caught') {
      const species = speciesById(state.fight.speciesId);
      const entry = addCatch(state, species, state.fight.weightKg);
      playCatch();
      state.cast = null;
      state.fight = null;
      state.screen = 'fishing';
      showFightPanel(state, false);
      catchBannerUntil = time + 3.2;
      setMessage(state, 'CAUGHT ' + entry.name + ' — ' + entry.weightKg.toFixed(2) + ' kg, +' + entry.value + ' coins!', time);
      advanceTime(state, 14);
    } else if (result === 'snapped') {
      playSnap();
      state.cast = null;
      state.fight = null;
      state.screen = 'fishing';
      showFightPanel(state, false);
      setMessage(state, 'LINE SNAPPED! The fish is gone. Stronger line helps.', time);
      advanceTime(state, 10);
    } else if (result === 'escaped') {
      state.cast = null;
      state.fight = null;
      state.screen = 'fishing';
      showFightPanel(state, false);
      setMessage(state, 'It slipped away — keep the line tight!', time);
      advanceTime(state, 10);
    }
  }

  if (nightIsOver(state) && (state.screen === 'fishing' || state.screen === 'fight')) {
    state.cast = null;
    state.fight = null;
    endNightToMarket();
  }

  updateHud(state);
  drawScene(ctx, state, shadows, time, {
    showTitle: state.screen === 'title',
    showCatch: time < catchBannerUntil,
  });
}
