// ABYSSAL LINE — canvas rendering. One job: draw the trench at night —
// sky, moon, platform, water, glowing fish shadows, the line and the catch.
// The interface (HUD, log, shop) is DOM in ui.js; this file only paints
// the world, so the water stays clean.

import { CANVAS_W, CANVAS_H, WATER_TOP, PLATFORM_X, ZONES, RARITY_STYLE, phaseOf } from './config.js';
import { speciesById } from './fish.js';

function lerp(a, b, t) { return a + (b - a) * t; }

// A fish silhouette: body, tail, fin, glowing eye and belly dots.
// length is the full silhouette length in px; facing is 1 or -1.
export function drawFishShape(ctx, species, x, y, length, facing, glowAlpha) {
  const h = length * 0.34;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.shadowColor = species.glow;
  ctx.shadowBlur = 18 * glowAlpha;
  ctx.fillStyle = species.color;
  ctx.globalAlpha = 0.92;
  // tail
  ctx.beginPath();
  ctx.moveTo(-length * 0.42, 0);
  ctx.lineTo(-length * 0.62, -h * 0.7);
  ctx.lineTo(-length * 0.62, h * 0.7);
  ctx.closePath();
  ctx.fill();
  // body
  ctx.beginPath();
  ctx.ellipse(0, 0, length * 0.46, h * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(-length * 0.1, -h * 0.42);
  ctx.lineTo(length * 0.12, -h * 0.95);
  ctx.lineTo(length * 0.28, -h * 0.4);
  ctx.closePath();
  ctx.fill();
  // glowing belly dots
  ctx.shadowBlur = 10 * glowAlpha;
  ctx.fillStyle = species.glow;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(-length * 0.2 + i * length * 0.18, h * 0.18, Math.max(2, length * 0.03), 0, Math.PI * 2);
    ctx.fill();
  }
  // eye
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(length * 0.32, -h * 0.12, Math.max(2.5, length * 0.045), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSky(ctx, phase, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_TOP);
  if (phase === 'DUSK') {
    grad.addColorStop(0, '#1b1440'); grad.addColorStop(0.6, '#3a1f5e'); grad.addColorStop(1, '#7a3b5e');
  } else if (phase === 'MIDNIGHT') {
    grad.addColorStop(0, '#01020a'); grad.addColorStop(0.7, '#050a24'); grad.addColorStop(1, '#0a1238');
  } else {
    grad.addColorStop(0, '#0a1030'); grad.addColorStop(0.6, '#274b6e'); grad.addColorStop(1, '#e08a5a');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, WATER_TOP);
  // stars
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 90; i++) {
    const sx = (i * 137.5) % CANVAS_W;
    const sy = (i * 71.3) % (WATER_TOP - 40);
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 0.7 + i));
    ctx.globalAlpha = tw * (phase === 'MIDNIGHT' ? 0.9 : 0.45);
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // the huge moon
  const mx = 1050, my = 92;
  const moonGrad = ctx.createRadialGradient(mx, my, 10, mx, my, 90);
  moonGrad.addColorStop(0, 'rgba(255,244,214,0.95)');
  moonGrad.addColorStop(0.5, 'rgba(255,236,190,0.55)');
  moonGrad.addColorStop(1, 'rgba(255,236,190,0)');
  ctx.fillStyle = moonGrad;
  ctx.beginPath(); ctx.arc(mx, my, 90, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(mx, my, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(210,190,150,0.7)';
  ctx.beginPath(); ctx.arc(mx - 16, my - 10, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(mx + 14, my + 14, 6, 0, Math.PI * 2); ctx.fill();
  // moonlight path on the water surface
  ctx.fillStyle = 'rgba(255,240,200,0.10)';
  ctx.fillRect(mx - 70, WATER_TOP - 4, 140, 6);
}

function drawPlatform(ctx, time) {
  // Trenchlight Station: a small research platform hanging over the trench.
  const px = PLATFORM_X, py = WATER_TOP - 8;
  ctx.save();
  // legs into the water
  ctx.strokeStyle = '#2c2f45';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(px - 150, py); ctx.lineTo(px - 130, WATER_TOP + 60);
  ctx.moveTo(px + 150, py); ctx.lineTo(px + 130, WATER_TOP + 60);
  ctx.stroke();
  // deck
  ctx.fillStyle = '#232742';
  ctx.fillRect(px - 190, py - 26, 380, 30);
  ctx.fillStyle = '#31365a';
  ctx.fillRect(px - 190, py - 26, 380, 8);
  // railing
  ctx.strokeStyle = '#454b78';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(px - 190, py - 26); ctx.lineTo(px - 190, py - 62);
  ctx.moveTo(px + 190, py - 26); ctx.lineTo(px + 190, py - 62);
  ctx.moveTo(px - 190, py - 62); ctx.lineTo(px + 190, py - 62);
  ctx.stroke();
  // the single warm lamp — the only warm light in the whole frame
  const lx = px - 160, ly = py - 62;
  ctx.strokeStyle = '#3a3f66'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly - 34); ctx.stroke();
  const lampGlow = ctx.createRadialGradient(lx, ly - 40, 4, lx, ly - 40, 90);
  const flicker = 0.75 + 0.1 * Math.sin(time * 6);
  lampGlow.addColorStop(0, `rgba(255,190,90,${0.85 * flicker})`);
  lampGlow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath(); ctx.arc(lx, ly - 40, 90, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(lx, ly - 40, 9, 0, Math.PI * 2); ctx.fill();
  // small hut / sensor mast
  ctx.fillStyle = '#1c2036';
  ctx.fillRect(px + 120, py - 78, 62, 52);
  ctx.fillStyle = '#ff5c5c';
  ctx.beginPath(); ctx.arc(px + 151, py - 86, 4, 0, Math.PI * 2); ctx.fill();
  // the angler, small against the abyss
  const ax = px + 30, ay = py - 26;
  ctx.fillStyle = '#0d0f1e';
  ctx.fillRect(ax - 8, ay - 52, 16, 52); // body
  ctx.beginPath(); ctx.arc(ax, ay - 60, 9, 0, Math.PI * 2); ctx.fill(); // head
  ctx.strokeStyle = '#0d0f1e'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(ax + 6, ay - 44); ctx.lineTo(ax + 34, ay - 66); ctx.stroke(); // arm + rod
  ctx.restore();
}

function drawWater(ctx, zone, phase, time, depth) {
  const grad = ctx.createLinearGradient(0, WATER_TOP, 0, CANVAS_H);
  grad.addColorStop(0, zone.water);
  grad.addColorStop(1, zone.deep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_TOP, CANVAS_W, CANVAS_H - WATER_TOP);
  // depth bands: the water darkens as the line goes deeper
  ctx.fillStyle = 'rgba(0,0,10,0.18)';
  const bandY = WATER_TOP + (depth / 1000) * (CANVAS_H - WATER_TOP);
  ctx.fillRect(0, bandY, CANVAS_W, CANVAS_H - bandY);
  // drifting plankton motes
  for (let i = 0; i < 40; i++) {
    const mx = (i * 211.7 + time * (6 + i % 5)) % CANVAS_W;
    const my = WATER_TOP + 30 + ((i * 97.3) % (CANVAS_H - WATER_TOP - 60));
    ctx.globalAlpha = 0.25 + 0.2 * Math.sin(time + i);
    ctx.fillStyle = zone.glow;
    ctx.fillRect(mx, my, 2.5, 2.5);
  }
  ctx.globalAlpha = 1;
  // surface shimmer
  ctx.strokeStyle = 'rgba(160,220,255,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = WATER_TOP + 4 + i * 3;
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + time * 1.4 + i * 1.3) * 2.5;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // ripple rings where the bobber sits are drawn by drawLine
}

function drawShadows(ctx, shadows, time) {
  for (const s of shadows) {
    const species = speciesById(s.speciesId);
    if (!species) continue;
    const bob = Math.sin(s.wobble) * 6;
    const facing = s.vx >= 0 ? 1 : -1;
    const len = species.len * s.size * 0.8;
    ctx.globalAlpha = 0.75;
    drawFishShape(ctx, species, s.x, s.y + bob, len, facing, 0.55);
    ctx.globalAlpha = 1;
  }
}

// The fishing line: from the rod tip down to the bobber / hooked fish,
// with a catenary sag and a ripple where it meets the water.
export function drawLine(ctx, state, time) {
  const rodTip = { x: PLATFORM_X + 64, y: WATER_TOP - 66 };
  const cast = state.cast;
  const fight = state.fight;
  let end;
  if (fight && (state.screen === 'fight')) {
    end = { x: cast ? cast.x : 640, y: WATER_TOP + 150 + Math.sin(time * 3) * 14 };
  } else if (cast) {
    end = { x: cast.x, y: cast.y };
  } else {
    return;
  }
  // sagging curve
  const midX = (rodTip.x + end.x) / 2;
  const midY = Math.max(rodTip.y, end.y) + 40;
  ctx.strokeStyle = 'rgba(230,240,255,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rodTip.x, rodTip.y);
  ctx.quadraticCurveTo(midX, midY, end.x, end.y);
  ctx.stroke();
  // ripple rings at the water entry
  const dipping = cast && cast.state === 'biting';
  for (let r = 0; r < 3; r++) {
    const rr = ((time * 30 + r * 22) % 66) + 6;
    ctx.strokeStyle = `rgba(180,230,255,${dipping ? 0.8 : 0.4 - r * 0.1})`;
    ctx.lineWidth = dipping ? 3 : 2;
    ctx.beginPath();
    ctx.ellipse(end.x, WATER_TOP + 8, rr, rr * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // bobber
  if (cast && !fight) {
    const dip = cast.state === 'biting' ? 10 : 0;
    ctx.fillStyle = '#ff5c5c';
    ctx.beginPath();
    ctx.arc(end.x, end.y + dip, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(end.x - 2, end.y + dip - 16, 4, 10);
    if (dipping) {
      ctx.fillStyle = '#ffe08a';
      ctx.font = 'bold 30px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BITE!  CLICK / SPACE', end.x, end.y - 34);
    }
  }
}

// The hooked fish, drawn big and glowing at the end of the line.
export function drawHookedFish(ctx, state, time) {
  const f = state.fight;
  if (!f) return;
  const species = speciesById(f.speciesId);
  const x = state.cast ? state.cast.x : 640;
  const y = WATER_TOP + 150 + Math.sin(time * 3) * 14;
  const scale = species.id === 23 ? 1.6 : 1.15;
  const glow = 0.9 + 0.3 * Math.sin(time * 5);
  drawFishShape(ctx, species, x, y, species.len * scale, 1, glow);
  // king aura: the screen floods with light
  if (species.id === 23) {
    const aura = ctx.createRadialGradient(x, y, 20, x, y, 320);
    aura.addColorStop(0, 'rgba(180,140,255,0.35)');
    aura.addColorStop(1, 'rgba(180,140,255,0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }
}

function drawTitle(ctx, state, time) {
  ctx.fillStyle = 'rgba(1,2,12,0.45)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8ff5ff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('T R E N C H L I G H T   S T A T I O N', CANVAS_W / 2, 250);
  ctx.shadowColor = '#5cf2d6';
  ctx.shadowBlur = 30;
  ctx.fillStyle = '#eaffff';
  ctx.font = 'bold 96px sans-serif';
  ctx.fillText('ABYSSAL LINE', CANVAS_W / 2, 350);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('Fish the midnight trench — 1,000 m down', CANVAS_W / 2, 400);
  ctx.fillStyle = '#cfe8ff';
  ctx.font = '24px sans-serif';
  ctx.fillText('Click the water to cast  ·  Space to hook  ·  Hold to reel, release on surges', CANVAS_W / 2, 446);
  ctx.fillStyle = '#8ff5ff';
  ctx.font = 'bold 28px sans-serif';
  const pulse = 0.6 + 0.4 * Math.sin(time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillText('— CLICK TO START FISHING —', CANVAS_W / 2, 510);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#9fb8d9';
  ctx.font = '22px sans-serif';
  ctx.fillText('3 zones  ·  24 glowing species  ·  5 nights  ·  the ABYSSAL KING waits at midnight', CANVAS_W / 2, 556);
}

function drawCatchBanner(ctx, state) {
  const c = state.lastCatch;
  if (!c) return;
  const species = speciesById(c.speciesId);
  const style = RARITY_STYLE[c.rarity] || RARITY_STYLE.common;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(1,6,20,0.82)';
  ctx.fillRect(CANVAS_W / 2 - 330, 250, 660, 190);
  ctx.strokeStyle = species.glow;
  ctx.lineWidth = 3;
  ctx.strokeRect(CANVAS_W / 2 - 330, 250, 660, 190);
  ctx.fillStyle = style.color;
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('★ ' + style.label + ' CATCH ★', CANVAS_W / 2, 292);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 52px sans-serif';
  ctx.fillText(c.name.toUpperCase(), CANVAS_W / 2, 352);
  ctx.fillStyle = '#ffe08a';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(c.weightKg.toFixed(2) + ' kg   ·   +' + c.value + ' coins', CANVAS_W / 2, 402);
  ctx.restore();
}

// Full frame. opts: {showTitle, showCatch}
export function drawScene(ctx, state, shadows, time, opts) {
  const zone = ZONES[state.zone];
  const phase = phaseOf(state.minutes);
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawSky(ctx, phase, time);
  drawWater(ctx, zone, phase, time, state.depth);
  drawShadows(ctx, shadows, time);
  drawPlatform(ctx, time);
  drawLine(ctx, state, time);
  if (state.screen === 'fight') drawHookedFish(ctx, state, time);
  if (opts && opts.showCatch && state.lastCatch) drawCatchBanner(ctx, state);
  if (opts && opts.showTitle) drawTitle(ctx, state, time);
}

export { WATER_TOP };
