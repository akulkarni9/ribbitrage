const STORAGE_KEY = 'ribbit_rage_save_v1';
const LEGACY_STORAGE_KEY = 'trollnfun_save_v1';

const DEFAULT_SAVE = {
  totalDeaths: 0,
  deathsByLevel: {},
  clearedLevels: {},
  unlockedMaxLevel: 1,
  score: 0,
  highScore: 0,
  coinsCollected: 0,
  muted: false,
  bgmMuted: false,
};

/**
 * Persists player progress, death counters, and audio preferences to localStorage.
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
      return {
        ...structuredClone(DEFAULT_SAVE),
        ...parsed,
        deathsByLevel: { ...(parsed.deathsByLevel || {}) },
        clearedLevels: { ...(parsed.clearedLevels || {}) },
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

  recordDeath(levelNum) {
    this.data.totalDeaths += 1;
    this.data.deathsByLevel[levelNum] = (this.data.deathsByLevel[levelNum] || 0) + 1;
    this.save();
  }

  recordClear(levelNum) {
    this.data.clearedLevels[levelNum] = true;
    if (levelNum + 1 > this.data.unlockedMaxLevel && levelNum < 60) {
      this.data.unlockedMaxLevel = levelNum + 1;
    }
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
    this.save();
  }

  getDeathsForLevel(levelNum) {
    return this.data.deathsByLevel[levelNum] || 0;
  }

  isCleared(levelNum) {
    return Boolean(this.data.clearedLevels[levelNum]);
  }

  setMuted(muted) {
    this.data.muted = Boolean(muted);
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
