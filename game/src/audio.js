// ABYSSAL LINE — sound. One job: tiny Web Audio bleeps (splash, bite,
// reel, catch fanfare, snap). No audio files, no network, created lazily
// on the first user gesture.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    } catch (e) { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx || muted) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    gain.gain.setValueAtTime(vol || 0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch (e) { /* sound is decoration, never fatal */ }
}

export function playSplash() { tone(420, 0.18, 'sine', 0.1, 120); }
export function playBite() { tone(880, 0.12, 'square', 0.14); setTimeout(() => tone(1180, 0.14, 'square', 0.14), 110); }
export function playReel() { tone(320, 0.05, 'triangle', 0.05, 520); }
export function playCatch() {
  [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.14), i * 110));
}
export function playSnap() { tone(220, 0.3, 'sawtooth', 0.16, 60); }
export function playCoin() { tone(1320, 0.1, 'sine', 0.1); setTimeout(() => tone(1760, 0.16, 'sine', 0.1), 90); }
export function playKing() {
  [220, 277, 330, 440, 554].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'sine', 0.12), i * 130));
}
