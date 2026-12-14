// ABYSSAL LINE — input. One job: turn mouse and keyboard into game
// actions. It owns no rules: it calls into cast.js / fight.js / state.js
// and lets main.js decide what a click means for the current screen.

import { WATER_TOP, CANVAS_W, CANVAS_H } from './config.js';

export function canvasPoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left) * (CANVAS_W / rect.width),
    y: (clientY - rect.top) * (CANVAS_H / rect.height),
  };
}

export function isInWater(y) {
  return y > WATER_TOP + 10;
}

// Wire all input. handlers: {onCast(x,y), onHook(), onHoldStart(), onHoldEnd(),
// onToggleLog(), onStart(), onDepthChange(d), onKey(key)}.
export function bindInput(canvas, handlers) {
  let holding = false;

  function press(clientX, clientY) {
    const p = canvasPoint(canvas, clientX, clientY);
    handlers.onPress(p.x, p.y);
  }

  canvas.addEventListener('mousedown', (e) => {
    holding = true;
    handlers.onHoldStart();
    press(e.clientX, e.clientY);
  });
  window.addEventListener('mouseup', () => {
    if (holding) { holding = false; handlers.onHoldEnd(); }
  });
  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    holding = true;
    handlers.onHoldStart();
    const t = e.touches[0];
    press(t.clientX, t.clientY);
  }, { passive: false });
  window.addEventListener('touchend', () => {
    if (holding) { holding = false; handlers.onHoldEnd(); }
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'spacebar') {
      e.preventDefault();
      holding = true;
      handlers.onHoldStart();
      handlers.onHook();
    } else if (k === 'l') handlers.onToggleLog();
    else if (k === '1' || k === '2' || k === '3') handlers.onZoneKey(Number(k) - 1);
    else if (k === 'm') handlers.onMute();
    else if (k === 'enter') handlers.onStart();
    else if (k === 'arrowup') handlers.onDepthChange(-50);
    else if (k === 'arrowdown') handlers.onDepthChange(50);
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'spacebar') {
      holding = false;
      handlers.onHoldEnd();
    }
  });
  return { isHolding: () => holding };
}
