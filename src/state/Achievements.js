/**
 * 12 retro Achievements / Trophies for Ribbit Rage.
 * Pure deterministic predicates evaluated against SaveManager.data.
 */

function countTruthy(obj) {
  if (!obj) return 0;
  return Object.values(obj).filter(Boolean).length;
}

function hasAnyFullWorldCleared(clearedLevels) {
  if (!clearedLevels) return false;
  for (let w = 1; w <= 6; w++) {
    let count = 0;
    const start = (w - 1) * 10 + 1;
    for (let n = start; n < start + 10; n++) {
      if (clearedLevels[n]) count += 1;
    }
    if (count === 10) return true;
  }
  return false;
}

export const ACHIEVEMENTS = Object.freeze([
  Object.freeze({
    id: 'first_clear',
    title: 'First Hop',
    desc: 'Clear your first level',
    icon: 'flag',
    check: (s) => countTruthy(s.clearedLevels) >= 1,
  }),
  Object.freeze({
    id: 'first_crown',
    title: 'Flawless Ribbit',
    desc: 'Earn a Deathless Crown (0 deaths)',
    icon: 'crown',
    check: (s) => countTruthy(s.deathlessLevels) >= 1,
  }),
  Object.freeze({
    id: 'trust_issues',
    title: 'Trust Issues',
    desc: 'Get trolled by a Fool\'s Gold coin',
    icon: 'coin',
    check: (s) => (s.deathCauses?.coin || 0) >= 1,
  }),
  Object.freeze({
    id: 'tax_victim',
    title: 'Tax Victim',
    desc: 'Pay the -250 Coin Tax',
    icon: 'tax',
    check: (s) => (s.stats?.taxCoinsHit || 0) >= 1,
  }),
  Object.freeze({
    id: 'cloud_victim',
    title: 'Forecast: Pain',
    desc: 'Get knocked out by a Troll Cloud',
    icon: 'cloud',
    check: (s) => (s.deathCauses?.cloud || 0) >= 1,
  }),
  Object.freeze({
    id: 'sike_flag',
    title: 'Flag Betrayal',
    desc: 'Fall for a fake flagpole sike',
    icon: 'sike',
    check: (s) => (s.stats?.flagpoleBetrayals || 0) >= 1,
  }),
  Object.freeze({
    id: 'pipe_explorer',
    title: 'Secret Plumber',
    desc: 'Enter a hidden warp-pipe sub-level',
    icon: 'pipe',
    check: (s) => (s.stats?.subLevelsEntered || 0) >= 1,
  }),
  Object.freeze({
    id: 'boss_slayer',
    title: 'Boss Stomper',
    desc: 'Defeat any World Mini-Boss',
    icon: 'boss',
    check: (s) => countTruthy(s.bossesDefeated) >= 1,
  }),
  Object.freeze({
    id: 'drip_ribbit',
    title: 'Drip Ribbit',
    desc: 'Unlock a new Frog Skin in the Shop',
    icon: 'skin',
    check: (s) => (s.unlockedSkins?.length || 1) >= 2,
  }),
  Object.freeze({
    id: 'clown_certified',
    title: 'Certified Clown',
    desc: 'Reach 50 total deaths (free Clown Skin!)',
    icon: 'clown',
    check: (s) => (s.totalDeaths || 0) >= 50,
  }),
  Object.freeze({
    id: 'world_conqueror',
    title: 'World Conqueror',
    desc: 'Clear all 10 stages in any World',
    icon: 'world',
    check: (s) => hasAnyFullWorldCleared(s.clearedLevels),
  }),
  Object.freeze({
    id: 'emperor_slayer',
    title: 'Ribbit Legend',
    desc: 'Defeat Emperor Ribbit (Level 6-10)',
    icon: 'legend',
    check: (s) => Boolean(s.clearedLevels?.[60]),
  }),
]);

export function getAchievement(id) {
  return ACHIEVEMENTS.find((a) => a.id === id) || null;
}

/**
 * Returns newly qualified achievement objects that are not yet unlocked in saveData.
 */
export function evaluateNewAchievements(saveData) {
  const unlocked = saveData?.achievements || {};
  const newlyUnlocked = [];
  for (const ach of ACHIEVEMENTS) {
    if (!unlocked[ach.id] && ach.check(saveData)) {
      newlyUnlocked.push(ach);
    }
  }
  return newlyUnlocked;
}
