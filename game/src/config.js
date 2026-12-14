// ABYSSAL LINE — configuration: depth zones, fish species, gear and prices.
// One job: every number the game balances on lives here, so tuning never
// touches the logic files.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const WATER_TOP = 210; // y where the water surface starts on the canvas
export const PLATFORM_X = 640; // platform centre (the angler stands here)

// Night phases, in simulated game minutes from 18:00 (dusk) to 06:00 (dawn).
export const NIGHT = {
  startMinutes: 18 * 60,
  endMinutes: 30 * 60, // 06:00 next morning, on the same 24h+ clock
  midnightAt: 24 * 60,
  dawnAt: 29 * 60,
};

export function phaseOf(minutes) {
  if (minutes < NIGHT.midnightAt - 60) return 'DUSK';
  if (minutes < NIGHT.dawnAt) return 'MIDNIGHT';
  return 'DAWN';
}

export const ZONES = [
  {
    id: 0, name: 'SUNLIT SHALLOWS', short: 'SHALLOWS',
    minDepth: 0, maxDepth: 100, unlockNight: 1,
    water: '#0e4d6e', deep: '#083049', glow: '#7fe3ff',
    desc: 'Warm surface water. Small, quick fish.',
  },
  {
    id: 1, name: 'TWILIGHT MIDWATER', short: 'MIDWATER',
    minDepth: 100, maxDepth: 400, unlockNight: 2,
    water: '#0a2f5e', deep: '#041a3d', glow: '#6fd2ff',
    desc: 'The light fades. Lanterns start to glow.',
  },
  {
    id: 2, name: 'ABYSSAL TRENCH', short: 'TRENCH',
    minDepth: 400, maxDepth: 1000, unlockNight: 3,
    water: '#050a2e', deep: '#01020f', glow: '#b78cff',
    desc: 'A thousand metres down. Something huge lives here.',
  },
];

// 24 species. weightKg is [min, max]; value is coins per kg; phase lists when
// the species feeds; glow drives the bioluminescent colour; len is the
// silhouette length in px at full size (drawn scaled by weight).
export const SPECIES = [
  { id: 0, name: 'Sunlit Sardine', zone: 0, minDepth: 0, maxDepth: 60, weightKg: [0.1, 0.4], valuePerKg: 18, rarity: 'common', phase: ['DUSK', 'DAWN'], color: '#cfe8ff', glow: '#7fe3ff', len: 46 },
  { id: 1, name: 'Coral Goby', zone: 0, minDepth: 5, maxDepth: 80, weightKg: [0.1, 0.5], valuePerKg: 22, rarity: 'common', phase: ['DUSK', 'MIDNIGHT', 'DAWN'], color: '#ffd28a', glow: '#ffb347', len: 44 },
  { id: 2, name: 'Moonfin Dace', zone: 0, minDepth: 10, maxDepth: 90, weightKg: [0.3, 1.1], valuePerKg: 30, rarity: 'common', phase: ['DUSK', 'MIDNIGHT'], color: '#e8f4ff', glow: '#9be7ff', len: 58 },
  { id: 3, name: 'Glass Shrimp', zone: 0, minDepth: 0, maxDepth: 50, weightKg: [0.05, 0.2], valuePerKg: 40, rarity: 'common', phase: ['DUSK', 'MIDNIGHT', 'DAWN'], color: '#eafff6', glow: '#a5ffe0', len: 36 },
  { id: 4, name: 'Silver Herring', zone: 0, minDepth: 20, maxDepth: 100, weightKg: [0.4, 1.4], valuePerKg: 26, rarity: 'common', phase: ['DUSK', 'DAWN'], color: '#d7e6f2', glow: '#bfe9ff', len: 64 },
  { id: 5, name: 'Tidepool Blenny', zone: 0, minDepth: 0, maxDepth: 40, weightKg: [0.1, 0.6], valuePerKg: 24, rarity: 'common', phase: ['DUSK'], color: '#ffb08a', glow: '#ff9d5c', len: 48 },
  { id: 6, name: 'Amber Perch', zone: 0, minDepth: 30, maxDepth: 100, weightKg: [0.8, 2.6], valuePerKg: 34, rarity: 'uncommon', phase: ['DUSK', 'MIDNIGHT'], color: '#ffc46b', glow: '#ffae2e', len: 72 },
  { id: 7, name: 'Reef Squid', zone: 0, minDepth: 40, maxDepth: 100, weightKg: [0.5, 2.0], valuePerKg: 44, rarity: 'uncommon', phase: ['MIDNIGHT'], color: '#f2c6ff', glow: '#e08cff', len: 66 },
  { id: 8, name: 'Lanternfish', zone: 1, minDepth: 100, maxDepth: 300, weightKg: [0.2, 0.9], valuePerKg: 48, rarity: 'common', phase: ['MIDNIGHT', 'DAWN'], color: '#bfe9ff', glow: '#5cf2d6', len: 52 },
  { id: 9, name: 'Hatchetfish', zone: 1, minDepth: 150, maxDepth: 380, weightKg: [0.1, 0.5], valuePerKg: 55, rarity: 'common', phase: ['MIDNIGHT'], color: '#d9ecff', glow: '#8fd0ff', len: 46 },
  { id: 10, name: 'Viperfish', zone: 1, minDepth: 200, maxDepth: 400, weightKg: [0.6, 2.4], valuePerKg: 70, rarity: 'uncommon', phase: ['MIDNIGHT'], color: '#c9b8ff', glow: '#a78bff', len: 78 },
  { id: 11, name: 'Twilight Eel', zone: 1, minDepth: 120, maxDepth: 350, weightKg: [1.0, 4.2], valuePerKg: 62, rarity: 'uncommon', phase: ['DUSK', 'MIDNIGHT'], color: '#9fe8c9', glow: '#4fe3a8', len: 110 },
  { id: 12, name: 'Ghost Octopus', zone: 1, minDepth: 180, maxDepth: 400, weightKg: [0.8, 3.5], valuePerKg: 85, rarity: 'rare', phase: ['MIDNIGHT'], color: '#f0eaff', glow: '#c9a8ff', len: 84 },
  { id: 13, name: 'Sapphire Jelly', zone: 1, minDepth: 100, maxDepth: 250, weightKg: [0.3, 1.2], valuePerKg: 58, rarity: 'uncommon', phase: ['DUSK', 'MIDNIGHT', 'DAWN'], color: '#a8c8ff', glow: '#5c9dff', len: 60 },
  { id: 14, name: 'Midnight Tuna', zone: 1, minDepth: 200, maxDepth: 400, weightKg: [4.0, 18.0], valuePerKg: 55, rarity: 'rare', phase: ['MIDNIGHT', 'DAWN'], color: '#8fb8d9', glow: '#6fd2ff', len: 130 },
  { id: 15, name: 'Crystal Angler', zone: 1, minDepth: 300, maxDepth: 400, weightKg: [1.5, 6.0], valuePerKg: 95, rarity: 'rare', phase: ['MIDNIGHT'], color: '#e6f7ff', glow: '#8ff5ff', len: 92 },
  { id: 16, name: 'Gulper Eel', zone: 2, minDepth: 500, maxDepth: 950, weightKg: [2.0, 9.0], valuePerKg: 110, rarity: 'uncommon', phase: ['MIDNIGHT', 'DAWN'], color: '#b8a8e8', glow: '#9d7bff', len: 140 },
  { id: 17, name: 'Barreleye', zone: 2, minDepth: 400, maxDepth: 800, weightKg: [0.5, 2.0], valuePerKg: 130, rarity: 'rare', phase: ['MIDNIGHT'], color: '#d6ffe8', glow: '#7dffc8', len: 70 },
  { id: 18, name: 'Vampire Squid', zone: 2, minDepth: 600, maxDepth: 1000, weightKg: [1.0, 4.5], valuePerKg: 150, rarity: 'rare', phase: ['MIDNIGHT'], color: '#ff9db8', glow: '#ff5c8a', len: 96 },
  { id: 19, name: 'Black Swallower', zone: 2, minDepth: 700, maxDepth: 1000, weightKg: [3.0, 12.0], valuePerKg: 140, rarity: 'rare', phase: ['MIDNIGHT'], color: '#8a8aa8', glow: '#b78cff', len: 120 },
  { id: 20, name: 'Abyssal Snailfish', zone: 2, minDepth: 400, maxDepth: 700, weightKg: [0.2, 1.0], valuePerKg: 120, rarity: 'uncommon', phase: ['DUSK', 'MIDNIGHT', 'DAWN'], color: '#ffd9ec', glow: '#ff9ecf', len: 56 },
  { id: 21, name: 'Giant Isopod', zone: 2, minDepth: 500, maxDepth: 900, weightKg: [2.5, 8.0], valuePerKg: 125, rarity: 'rare', phase: ['MIDNIGHT', 'DAWN'], color: '#c8b89a', glow: '#ffe08a', len: 104 },
  { id: 22, name: 'Chimera Shark', zone: 2, minDepth: 800, maxDepth: 1000, weightKg: [8.0, 30.0], valuePerKg: 160, rarity: 'legendary', phase: ['MIDNIGHT'], color: '#a8c4d9', glow: '#6fd2ff', len: 190 },
  { id: 23, name: 'ABYSSAL KING', zone: 2, minDepth: 1000, maxDepth: 1000, weightKg: [120.0, 240.0], valuePerKg: 220, rarity: 'mythic', phase: ['MIDNIGHT'], color: '#efe6ff', glow: '#c9a8ff', len: 320 },
];

export const RARITY_STYLE = {
  common: { label: 'COMMON', color: '#9fd8ff' },
  uncommon: { label: 'UNCOMMON', color: '#7dff9e' },
  rare: { label: 'RARE', color: '#c9a8ff' },
  legendary: { label: 'LEGENDARY', color: '#ffb347' },
  mythic: { label: 'MYTHIC', color: '#ff5c8a' },
};

// Gear: each track has 3 levels. Level 0 is the starting kit.
export const GEAR = {
  rod: [
    { name: 'Bamboo Rod', price: 0, maxDepth: 120, castBonus: 0, desc: 'Shallows only.' },
    { name: 'Carbon Rod', price: 120, maxDepth: 420, castBonus: 1, desc: 'Reaches the midwater.' },
    { name: 'Trench Rod', price: 320, maxDepth: 1000, castBonus: 2, desc: 'Full 1,000 m. The King is in reach.' },
  ],
  reel: [
    { name: 'Hand Reel', price: 0, reelPower: 1.0, desc: 'Slow, steady.' },
    { name: 'Brass Reel', price: 110, reelPower: 1.5, desc: 'Reels 50% faster.' },
    { name: 'Abyss Reel', price: 300, reelPower: 2.1, desc: 'Winch-strong. Tames big fish.' },
  ],
  line: [
    { name: 'Cotton Line', price: 0, strength: 1.0, desc: 'Snaps under real strain.' },
    { name: 'Braided Line', price: 100, strength: 1.6, desc: 'Holds 60% more tension.' },
    { name: 'Trench Cable', price: 290, strength: 2.4, desc: 'Almost unbreakable.' },
  ],
  lure: [
    { name: 'Glow Worm', price: 0, biteBonus: 0, desc: 'Basic glow.' },
    { name: 'Lantern Lure', price: 90, biteBonus: 1, desc: 'Bites come twice as fast.' },
    { name: 'King Lure', price: 260, biteBonus: 2, desc: 'Midnight legends answer it.' },
  ],
};

export const GEAR_LABELS = { rod: 'ROD', reel: 'REEL', line: 'LINE', lure: 'LURE' };

// Quota (coins the night must earn) and the dawn-market sell bonus per night.
export const NIGHTS = [
  { night: 1, quota: 120, label: 'NIGHT 1 — learn the water' },
  { night: 2, quota: 260, label: 'NIGHT 2 — the midwater opens' },
  { night: 3, quota: 480, label: 'NIGHT 3 — the trench opens' },
  { night: 4, quota: 750, label: 'NIGHT 4 — hunt the legends' },
  { night: 5, quota: 1100, label: 'NIGHT 5 — the King rises' },
];
export const TOTAL_NIGHTS = 5;

// Fight tuning (see src/fight.js for the rules that use these).
export const FIGHT = {
  greenLow: 30, greenHigh: 70, redLine: 88, slackLine: 12,
  snapSeconds: 1.2, escapeSeconds: 1.6,
  reelRate: 26, // tension gained per second while holding
  relaxRate: 34, // tension lost per second while released
  baseStamina: 6, // seconds of good reeling to land a small fish
};

export function speciesForZone(zoneId, phase) {
  return SPECIES.filter((s) => s.zone === zoneId && s.phase.includes(phase));
}

export function zoneById(id) {
  return ZONES[id];
}

export function nightQuota(night) {
  return NIGHTS[Math.min(night, TOTAL_NIGHTS) - 1].quota;
}
