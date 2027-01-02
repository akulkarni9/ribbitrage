import { FROG_SKINS, getFrogSkin, isSkinFreeUnlocked } from './FrogSkins.js';
import { evaluateNewAchievements } from './Achievements.js';

const STORAGE_KEY = 'ribbit_rage_save_v1';
const LEGACY_STORAGE_KEY = 'trollnfun_save_v1';

const DEFAULT_SAVE = {
  totalDeaths: 0,
  deathsByLevel: {},
  clearedLevels: {},
  deathlessLevels: {},
  bestTimeByLevel: {},
  bossesDefeated: {},
  deathCauses: {},
  stats: {
    subLevelsEntered: 0,
    checkpointsReached: 0,
    flagpoleBetrayals: 0,
    taxCoinsHit: 0,
  },
  unlockedMaxLevel: 1,
  score: 0,
  highScore: 0,
  coinsCollected: 0,
  coinsBalance: 0,
  equippedSkin: 'classic',
  unlockedSkins: ['classic'],
  achievements: {},
  muted: false,
  sfxMuted: false,
  bgmMuted: false,
};

/**
 * Persists player progress, deathless crowns, best times, skins, achievements,
 * coin wallet, and separate BGM/SFX audio preferences to localStorage.
 */
export class SaveManager {
  constructor() {
    this.data = this._load();
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_SAVE);
      const parsed = JSON.parse(raw);
      const migratedCoinsBalance =
        parsed.coinsBalance !== undefined ? parsed.coinsBalance : parsed.coinsCollected || 0;
      const unlockedSkins = Array.isArray(parsed.unlockedSkins)
        ? Array.from(new Set(['classic', ...parsed.unlockedSkins]))
        : ['classic'];

      return {
        ...structuredClone(DEFAULT_SAVE),
        ...parsed,
        coinsBalance: Math.max(0, migratedCoinsBalance),
        deathsByLevel: { ...(parsed.deathsByLevel || {}) },
        clearedLevels: { ...(parsed.clearedLevels || {}) },
        deathlessLevels: { ...(parsed.deathlessLevels || {}) },
        bestTimeByLevel: { ...(parsed.bestTimeByLevel || {}) },
        bossesDefeated: { ...(parsed.bossesDefeated || {}) },
        deathCauses: { ...(parsed.deathCauses || {}) },
        stats: { ...DEFAULT_SAVE.stats, ...(parsed.stats || {}) },
        unlockedSkins,
        equippedSkin: unlockedSkins.includes(parsed.equippedSkin) ? parsed.equippedSkin : 'classic',
        achievements: { ...(parsed.achievements || {}) },
      };
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }

  recordDeath(levelNum, reason = null) {
    this.data.totalDeaths += 1;
    this.data.deathsByLevel[levelNum] = (this.data.deathsByLevel[levelNum] || 0) + 1;
    if (reason) {
      this.data.deathCauses[reason] = (this.data.deathCauses[reason] || 0) + 1;
    }
    this._syncFreeMilestoneSkins();
    this.save();
  }

  recordClear(levelNum, { deathless = false, elapsedSec = null } = {}) {
    this.data.clearedLevels[levelNum] = true;
    if (levelNum + 1 > this.data.unlockedMaxLevel && levelNum < 60) {
      this.data.unlockedMaxLevel = levelNum + 1;
    }
    if (deathless) {
      this.data.deathlessLevels[levelNum] = true;
    }
    let isNewBest = false;
    if (typeof elapsedSec === 'number' && Number.isFinite(elapsedSec) && elapsedSec > 0) {
      const rounded = Math.round(elapsedSec * 10) / 10;
      const prev = this.data.bestTimeByLevel[levelNum];
      if (prev === undefined || rounded < prev) {
        this.data.bestTimeByLevel[levelNum] = rounded;
        isNewBest = true;
      }
    }
    this._syncFreeMilestoneSkins();
    this.save();
    return { isNewBest };
  }

  recordBossDefeat(levelNum) {
    this.data.bossesDefeated[levelNum] = true;
    this.save();
  }

  incrementStat(key) {
    if (!this.data.stats) this.data.stats = { ...DEFAULT_SAVE.stats };
    this.data.stats[key] = (this.data.stats[key] || 0) + 1;
    this.save();
  }

  addScore(delta) {
    this.data.score = Math.max(0, (this.data.score || 0) + delta);
    if (this.data.score > (this.data.highScore || 0)) {
      this.data.highScore = this.data.score;
    }
    this.save();
    return this.data.score;
  }

  recordCoin() {
    this.data.coinsCollected = (this.data.coinsCollected || 0) + 1;
    this.data.coinsBalance = (this.data.coinsBalance || 0) + 1;
    this.save();
  }

  getDeathsForLevel(levelNum) {
    return this.data.deathsByLevel[levelNum] || 0;
  }

  isCleared(levelNum) {
    return Boolean(this.data.clearedLevels[levelNum]);
  }

  isDeathless(levelNum) {
    return Boolean(this.data.deathlessLevels?.[levelNum]);
  }

  getBestTime(levelNum) {
    return this.data.bestTimeByLevel?.[levelNum] ?? null;
  }

  getDeathlessCount() {
    return Object.values(this.data.deathlessLevels || {}).filter(Boolean).length;
  }

  getWorldDeathlessCount(worldNum) {
    const start = (worldNum - 1) * 10 + 1;
    let count = 0;
    for (let n = start; n < start + 10; n++) {
      if (this.isDeathless(n)) count += 1;
    }
    return count;
  }

  // --- Frog Skins Shop ---

  _syncFreeMilestoneSkins() {
    for (const skin of FROG_SKINS) {
      if (isSkinFreeUnlocked(skin, this.data) && !this.data.unlockedSkins.includes(skin.id)) {
        this.data.unlockedSkins.push(skin.id);
      }
    }
  }

  isSkinUnlocked(skinId) {
    const skin = getFrogSkin(skinId);
    if (this.data.unlockedSkins.includes(skin.id)) return true;
    return isSkinFreeUnlocked(skin, this.data);
  }

  buyOrEquipSkin(skinId) {
    const skin = getFrogSkin(skinId);
    if (!skin) return { status: 'invalid' };

    if (this.isSkinUnlocked(skin.id)) {
      if (!this.data.unlockedSkins.includes(skin.id)) {
        this.data.unlockedSkins.push(skin.id);
      }
      this.data.equippedSkin = skin.id;
      this.save();
      return { status: 'equipped', skin };
    }

    if ((this.data.coinsBalance || 0) < skin.cost) {
      return { status: 'insufficient', skin, needed: skin.cost - (this.data.coinsBalance || 0) };
    }

    this.data.coinsBalance -= skin.cost;
    this.data.unlockedSkins.push(skin.id);
    this.data.equippedSkin = skin.id;
    this.save();
    return { status: 'purchased', skin };
  }

  // --- Achievements ---

  checkAndUnlockAchievements() {
    this._syncFreeMilestoneSkins();
    const newlyUnlocked = evaluateNewAchievements(this.data);
    if (newlyUnlocked.length > 0) {
      for (const ach of newlyUnlocked) {
        this.data.achievements[ach.id] = true;
      }
      this.save();
    }
    return newlyUnlocked;
  }

  isAchievementUnlocked(id) {
    return Boolean(this.data.achievements?.[id]);
  }

  getUnlockedAchievementCount() {
    return Object.values(this.data.achievements || {}).filter(Boolean).length;
  }

  // --- Audio Preferences ---

  setMuted(muted) {
    this.data.muted = Boolean(muted);
    this.save();
  }

  setSfxMuted(sfxMuted) {
    this.data.sfxMuted = Boolean(sfxMuted);
    this.save();
  }

  setBgmMuted(bgmMuted) {
    this.data.bgmMuted = Boolean(bgmMuted);
    this.save();
  }

  resetAll() {
    this.data = structuredClone(DEFAULT_SAVE);
    this.save();
  }
}
