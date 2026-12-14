// ABYSSAL LINE — interface. One job: every DOM panel the player reads —
// the HUD, the catch log / bestiary, the dawn market shop, and the night
// summary. The canvas paints the world; this file paints the numbers.

import { GEAR, GEAR_LABELS, SPECIES, ZONES, RARITY_STYLE, nightQuota } from './config.js';
import { clockText, phaseName, nightLabel, quotaProgress } from './state.js';

function el(id) { return document.getElementById(id); }

export function buildHud() {
  const hud = document.createElement('div');
  hud.id = 'hud';
  hud.innerHTML = `
    <div class="hud-left">
      <div class="hud-title">ABYSSAL LINE</div>
      <div class="hud-sub" id="hud-night">NIGHT 1 / 5</div>
    </div>
    <div class="hud-mid">
      <div class="hud-clock" id="hud-clock">18:00</div>
      <div class="hud-phase" id="hud-phase">DUSK</div>
      <div class="hud-depth" id="hud-depth">DEPTH 40 m · SHALLOWS</div>
    </div>
    <div class="hud-right">
      <div class="hud-coins" id="hud-coins">🪙 0</div>
      <div class="hud-catch" id="hud-catch">🐟 0 caught</div>
      <div class="hud-quota" id="hud-quota">QUOTA 0 / 120</div>
    </div>
    <div class="hud-bar"><div id="hud-quota-fill"></div></div>
    <div class="hud-zone" id="hud-zone"></div>
    <div class="hud-msg" id="hud-msg"></div>
  `;
  document.getElementById('app').appendChild(hud);
}

export function updateHud(state) {
  el('hud-night').textContent = nightLabel(state);
  el('hud-clock').textContent = clockText(state);
  el('hud-phase').textContent = phaseName(state);
  el('hud-depth').textContent = 'DEPTH ' + state.depth + ' m · ' + ZONES[state.zone].short;
  el('hud-coins').textContent = '🪙 ' + state.coins;
  el('hud-catch').textContent = '🐟 ' + state.stats.caught + ' caught';
  const q = nightQuota(state.night);
  el('hud-quota').textContent = 'QUOTA ' + state.nightCoins + ' / ' + q;
  el('hud-quota-fill').style.width = Math.round(quotaProgress(state) * 100) + '%';
  const zone = ZONES[state.zone];
  el('hud-zone').innerHTML =
    ZONES.map((z, i) => {
      const unlocked = state.night >= z.unlockNight;
      const cls = i === state.zone ? 'zone-on' : unlocked ? 'zone-ok' : 'zone-locked';
      const tag = unlocked ? '' : ' 🔒 N' + z.unlockNight;
      return `<button class="${cls}" data-zone="${i}">${i + 1} · ${z.short}${tag}</button>`;
    }).join('') +
    `<span class="zone-hint">${zone.name} — ${zone.desc}</span>`;
  const msg = el('hud-msg');
  msg.textContent = state.message || '';
  msg.style.opacity = state.message ? '1' : '0';
  document.querySelectorAll('#hud-zone [data-zone]').forEach((b) => {
    b.onclick = () => {
      const z = Number(b.dataset.zone);
      if (state.night >= ZONES[z].unlockNight) {
        state.zone = z;
        state.depth = ZONES[z].minDepth + 40;
        state.cast = null;
      }
    };
  });
}

// Tension meter shown during a fight: big, high contrast, green zone clear.
export function showFightPanel(state, show) {
  let panel = el('fight-panel');
  if (!panel) {
    panel = document.createElement('div');
    panel.id = 'fight-panel';
    panel.innerHTML = `
      <div class="fight-name" id="fight-name">FISH</div>
      <div class="fight-weight" id="fight-weight"></div>
      <div class="fight-meter"><div class="fight-green"></div><div class="fight-red"></div><div id="fight-needle"></div></div>
      <div class="fight-labels"><span>SLACK</span><span class="ok">GREEN = REEL</span><span>SNAP!</span></div>
      <div class="fight-status" id="fight-status">HOLD mouse / SPACE to reel — release on surges!</div>
      <div class="fight-stamina"><div id="fight-stamina-fill"></div></div>
      <div class="fight-dist" id="fight-dist"></div>
    `;
    document.getElementById('app').appendChild(panel);
  }
  panel.style.display = show ? 'block' : 'none';
  if (show && state.fight) {
    const sp = SPECIES[state.fight.speciesId];
    el('fight-name').textContent = '🎣 ' + sp.name.toUpperCase();
    el('fight-name').style.color = sp.glow;
    el('fight-weight').textContent = state.fight.weightKg.toFixed(2) + ' kg · ' + (RARITY_STYLE[sp.rarity].label) + ' · ' + sp.valuePerKg + ' coins/kg';
  }
}

export function updateFightPanel(state) {
  const f = state.fight;
  if (!f) return;
  const needle = el('fight-needle');
  if (needle) needle.style.left = 'calc(' + f.tension + '% - 4px)';
  const fill = el('fight-stamina-fill');
  if (fill) fill.style.width = Math.round((f.stamina / f.staminaMax) * 100) + '%';
  const dist = el('fight-dist');
  if (dist) dist.textContent = 'LINE OUT ' + Math.max(0, Math.round(f.distance)) + '%  ·  ' + (f.surging ? '⚠ SURGE! RELEASE!' : 'reel steady…');
  const status = el('fight-status');
  if (status) {
    if (f.tension >= 88) status.textContent = '⚠ TOO MUCH TENSION — RELEASE NOW!';
    else if (f.tension <= 12) status.textContent = '⚠ LINE SLACK — FISH SLIPPING AWAY!';
    else if (f.surging) status.textContent = '⚠ SURGE! LET GO!';
    else status.textContent = 'HOLD to reel — keep the needle in the GREEN';
  }
}

// Catch log + bestiary overlay.
export function showLogPanel(state, show) {
  let panel = el('log-panel');
  if (!panel) {
    panel = document.createElement('div');
    panel.id = 'log-panel';
    panel.innerHTML = `<div class="panel-head">📋 CATCH LOG &amp; BESTIARY</div><div id="log-body"></div><button id="log-close" class="panel-btn">BACK TO FISHING (L)</button>`;
    document.getElementById('app').appendChild(panel);
    el('log-close').onclick = () => { state.screen = 'fishing'; showLogPanel(state, false); };
  }
  panel.style.display = show ? 'block' : 'none';
  if (!show) return;
  const rows = state.catches.slice().reverse().map((c) => {
    const sp = SPECIES[c.speciesId];
    return `<tr><td style="color:${sp.glow}">●</td><td>${c.name}</td><td>${c.weightKg.toFixed(2)} kg</td><td>${c.value} 🪙</td><td>${RARITY_STYLE[c.rarity].label}</td></tr>`;
  }).join('') || '<tr><td colspan="5">No catch tonight yet — cast a line!</td></tr>';
  const best = SPECIES.map((s) => {
    const got = state.bestiary.has(s.id);
    return `<span class="best-${got ? 'got' : 'miss'}" title="${s.name}">${got ? '●' : '○'} ${s.name}</span>`;
  }).join(' ');
  el('log-body').innerHTML = `
    <div class="log-total">TONIGHT'S CATCH IS WORTH <b>${state.nightCoins} 🪙</b> · QUOTA ${nightQuota(state.night)} 🪙 · ${state.stats.caught} FISH</div>
    <div class="log-table-wrap"><table class="log-table"><tr><th></th><th>SPECIES</th><th>WEIGHT</th><th>VALUE</th><th>RARITY</th></tr>${rows}</table></div>
    <div class="log-best">BESTIARY ${state.bestiary.size} / ${SPECIES.length}</div>
    <div class="log-species">${best}</div>`;
}

// Dawn market: sell the night, buy gear, start the next night.
export function showShopPanel(state, show) {
  let panel = el('shop-panel');
  if (!panel) {
    panel = document.createElement('div');
    panel.id = 'shop-panel';
    panel.innerHTML = `<div class="panel-head">🌅 DAWN MARKET — sell the night, buy gear</div><div id="shop-body"></div>`;
    document.getElementById('app').appendChild(panel);
  }
  panel.style.display = show ? 'block' : 'none';
  if (!show) return;
  const sold = state.lastSold || 0;
  const soldCount = state.lastSoldCount || 0;
  const gearRows = Object.keys(GEAR).map((key) => {
    const track = GEAR[key];
    const lvl = state.gear[key];
    const next = track[lvl + 1];
    const cur = track[lvl];
    const btn = next
      ? `<button class="buy-btn" data-gear="${key}" ${state.coins < next.price ? 'disabled' : ''}>BUY ${next.name} — ${next.price} 🪙</button>`
      : '<span class="maxed">★ MAXED OUT</span>';
    return `<div class="gear-row"><b>${GEAR_LABELS[key]}</b><span>${cur.name} — ${cur.desc}</span>${next ? `<span class="gear-next">→ ${next.name}: ${next.desc}</span>` : ''}${btn}</div>`;
  }).join('');
  el('shop-body').innerHTML = `
    <div class="shop-sold">TONIGHT'S CATCH: <b>${soldCount} fish</b> sold for <b>${sold} 🪙</b> at dawn.</div>
    <div class="shop-coins">YOUR COINS: <b>${state.coins} 🪙</b> &nbsp;·&nbsp; QUOTA WAS ${nightQuota(state.night)} 🪙 — ${sold >= nightQuota(state.night) ? '<b class="ok">✓ QUOTA MET</b>' : '<b class="bad">✗ QUOTA MISSED</b>'}</div>
    <div class="shop-gear">${gearRows}</div>
    <button id="shop-next" class="panel-btn big">START NIGHT ${Math.min(state.night + 1, 5)} →</button>
    <div class="shop-note">Gear changes the cast: rod = depth, reel = fight speed, line = snap safety, lure = bite rate &amp; the King.</div>`;
  document.querySelectorAll('#shop-body [data-gear]').forEach((b) => {
    b.onclick = () => {
      const key = b.dataset.gear;
      const next = GEAR[key][state.gear[key] + 1];
      if (next && state.coins >= next.price) {
        state.coins -= next.price;
        state.gear[key] += 1;
        showShopPanel(state, true);
      }
    };
  });
  el('shop-next').onclick = () => {
    if (window.__abyssal) window.__abyssal.sellAndAdvance();
  };
}

// Night-end / campaign-end overlay.
export function showEndPanel(state, show, wonCampaign) {
  let panel = el('end-panel');
  if (!panel) {
    panel = document.createElement('div');
    panel.id = 'end-panel';
    panel.innerHTML = `<div class="panel-head" id="end-head"></div><div id="end-body"></div><button id="end-next" class="panel-btn big"></button>`;
    document.getElementById('app').appendChild(panel);
  }
  panel.style.display = show ? 'block' : 'none';
  if (!show) return;
  el('end-head').textContent = wonCampaign ? '🏆 THE TRENCH IS YOURS — CAMPAIGN COMPLETE' : '🌅 DAWN BREAKS OVER THE TRENCH';
  el('end-body').innerHTML = wonCampaign
    ? `<div class="end-big">5 nights fished · ${state.stats.caught} fish · ${state.soldTotal} 🪙 earned · bestiary ${state.bestiary.size}/${SPECIES.length}${state.kingCaught ? '<br>👑 THE ABYSSAL KING WAS CAUGHT!' : '<br>The ABYSSAL KING still swims at 1,000 m…'}</div>`
    : `<div class="end-big">Night ${state.night} done · ${state.stats.caught} fish total · ${state.soldTotal} 🪙 earned so far</div>`;
  const btn = el('end-next');
  btn.textContent = wonCampaign ? 'FISH AGAIN (NEW CAMPAIGN)' : 'OPEN THE DAWN MARKET →';
  btn.onclick = () => {
    if (wonCampaign) window.location.reload();
    else { state.screen = 'shop'; showEndPanel(state, false, false); showShopPanel(state, true); }
  };
}
