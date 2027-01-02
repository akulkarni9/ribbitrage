/**
 * Unlockable Frog Skins Registry for the Ribbit Rage Frog Shop.
 * Each skin defines a pixel-art palette + optional pixel accessory rendered by Sprites.js.
 */

export const FROG_SKINS = Object.freeze([
  Object.freeze({
    id: 'classic',
    name: 'Classic Ribbit',
    tag: 'DEFAULT',
    cost: 0,
    accessory: null,
    palette: Object.freeze({
      '.': null,
      k: '#132612',
      g: '#43c44b',
      d: '#278a35',
      l: '#9ef06c',
      w: '#ffffff',
      b: '#111111',
      r: '#ff6b6b',
      y: '#ffd43b',
    }),
  }),
  Object.freeze({
    id: 'clown',
    name: 'Clown Frog',
    tag: '50 DEATHS OR 15c',
    cost: 15,
    freeCondition: (save) => (save?.totalDeaths || 0) >= 50,
    accessory: 'clown',
    palette: Object.freeze({
      '.': null,
      k: '#1e1b4b',
      g: '#f8fafc',
      d: '#cbd5e1',
      l: '#ffffff',
      w: '#ffffff',
      b: '#111111',
      r: '#ef4444',
      y: '#facc15',
    }),
  }),
  Object.freeze({
    id: 'ninja',
    name: 'Ninja Frog',
    tag: '15 COINS',
    cost: 15,
    accessory: 'headband',
    palette: Object.freeze({
      '.': null,
      k: '#090d16',
      g: '#334155',
      d: '#1e293b',
      l: '#64748b',
      w: '#fef08a',
      b: '#0f172a',
      r: '#ef4444',
      y: '#ef4444',
    }),
  }),
  Object.freeze({
    id: 'frost',
    name: 'Frost Frog',
    tag: '25 COINS',
    cost: 25,
    accessory: 'beanie',
    palette: Object.freeze({
      '.': null,
      k: '#0c2d48',
      g: '#38bdf8',
      d: '#0284c7',
      l: '#e0f2fe',
      w: '#ffffff',
      b: '#0f172a',
      r: '#93c5fd',
      y: '#bae6fd',
    }),
  }),
  Object.freeze({
    id: 'ghost',
    name: 'Ghost Frog',
    tag: '35 COINS',
    cost: 35,
    accessory: 'halo',
    palette: Object.freeze({
      '.': null,
      k: '#2e1065',
      g: '#c084fc',
      d: '#7e22ce',
      l: '#f3e8ff',
      w: '#fef08a',
      b: '#4c1d95',
      r: '#f472b6',
      y: '#fde047',
    }),
  }),
  Object.freeze({
    id: 'lava',
    name: 'Lava Frog',
    tag: '50 COINS',
    cost: 50,
    accessory: 'horns',
    palette: Object.freeze({
      '.': null,
      k: '#1c0a0a',
      g: '#ea580c',
      d: '#991b1b',
      l: '#fde047',
      w: '#fef08a',
      b: '#450a0a',
      r: '#ef4444',
      y: '#fb923c',
    }),
  }),
  Object.freeze({
    id: 'golden',
    name: 'Golden Frog',
    tag: '75 COINS',
    cost: 75,
    accessory: 'shades',
    palette: Object.freeze({
      '.': null,
      k: '#422006',
      g: '#facc15',
      d: '#ca8a04',
      l: '#fef9c3',
      w: '#ffffff',
      b: '#0f172a',
      r: '#f97316',
      y: '#fef08a',
    }),
  }),
  Object.freeze({
    id: 'king',
    name: 'Emperor Frog',
    tag: 'BEAT 6-10 OR 120c',
    cost: 120,
    freeCondition: (save) => Boolean(save?.clearedLevels?.[60]),
    accessory: 'crown',
    palette: Object.freeze({
      '.': null,
      k: '#14291a',
      g: '#22c55e',
      d: '#15803d',
      l: '#fde047',
      w: '#ffffff',
      b: '#111111',
      r: '#ef4444',
      y: '#ffd43b',
    }),
  }),
]);

export function getFrogSkin(skinId) {
  return FROG_SKINS.find((s) => s.id === skinId) || FROG_SKINS[0];
}

export function isSkinFreeUnlocked(skin, saveData) {
  if (!skin) return false;
  if (skin.cost === 0) return true;
  if (typeof skin.freeCondition === 'function' && skin.freeCondition(saveData)) {
    return true;
  }
  return false;
}
