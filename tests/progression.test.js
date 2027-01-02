import test from 'node:test';
import assert from 'node:assert/strict';

import { ACHIEVEMENTS, evaluateNewAchievements, getAchievement } from '../src/state/Achievements.js';
import { FROG_SKINS, getFrogSkin, isSkinFreeUnlocked } from '../src/state/FrogSkins.js';
import { SaveManager } from '../src/state/SaveManager.js';

function withMockStorage(initial = {}, fn) {
  const store = new Map(Object.entries(initial));
  const orig = globalThis.localStorage;
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  try {
    return fn(store);
  } finally {
    globalThis.localStorage = orig;
  }
}

test('FrogSkins registry exposes 8 valid unique skins with palettes and milestone checks', () => {
  assert.equal(FROG_SKINS.length, 8);
  const ids = new Set(FROG_SKINS.map((s) => s.id));
  assert.equal(ids.size, 8);

  for (const skin of FROG_SKINS) {
    assert.ok(skin.name.length > 0);
    assert.ok(skin.palette && skin.palette.g && skin.palette.k);
  }

  assert.equal(getFrogSkin('ninja').id, 'ninja');
  assert.equal(getFrogSkin('nonexistent').id, 'classic');
  assert.equal(isSkinFreeUnlocked(null, {}), false);
  assert.equal(isSkinFreeUnlocked(getFrogSkin('classic'), {}), true);
  assert.equal(isSkinFreeUnlocked(getFrogSkin('ninja'), {}), false);

  // Clown Frog unlocks free at 50 deaths; Emperor Frog unlocks free after Level 60
  const clown = getFrogSkin('clown');
  assert.equal(isSkinFreeUnlocked(clown, { totalDeaths: 49 }), false);
  assert.equal(isSkinFreeUnlocked(clown, { totalDeaths: 50 }), true);

  const king = getFrogSkin('king');
  assert.equal(isSkinFreeUnlocked(king, { clearedLevels: {} }), false);
  assert.equal(isSkinFreeUnlocked(king, { clearedLevels: { 60: true } }), true);
});

test('SaveManager supports Frog Shop purchases, legacy coin migration, Deathless Crowns, and Best Times', () => {
  // Legacy save without coinsBalance migrates coinsCollected into spendable coinsBalance
  const legacyRaw = JSON.stringify({
    totalDeaths: 4,
    coinsCollected: 20,
    clearedLevels: { 1: true },
  });

  withMockStorage({ ribbit_rage_save_v1: legacyRaw }, () => {
    const save = new SaveManager();
    assert.equal(save.data.coinsBalance, 20);
    assert.equal(save.data.equippedSkin, 'classic');

    // Insufficient coins for 50-coin Lava Frog
    const tooExpensive = save.buyOrEquipSkin('lava');
    assert.equal(tooExpensive.status, 'insufficient');
    assert.equal(tooExpensive.needed, 30);

    // Purchase 15-coin Ninja Frog -> deducts coins & equips immediately
    const bought = save.buyOrEquipSkin('ninja');
    assert.equal(bought.status, 'purchased');
    assert.equal(save.data.coinsBalance, 5);
    assert.equal(save.data.equippedSkin, 'ninja');
    assert.equal(save.isSkinUnlocked('ninja'), true);

    // Equipping already-owned skin costs nothing
    const reEquip = save.buyOrEquipSkin('classic');
    assert.equal(reEquip.status, 'equipped');
    assert.equal(save.data.coinsBalance, 5);
    assert.equal(save.data.equippedSkin, 'classic');

    // Record coins increments both lifetime collected and spendable wallet
    save.recordCoin();
    assert.equal(save.data.coinsCollected, 21);
    assert.equal(save.data.coinsBalance, 6);

    // Deathless Crown & Best Time tracking
    const firstClear = save.recordClear(1, { deathless: true, elapsedSec: 14.24 });
    assert.equal(firstClear.isNewBest, true);
    assert.equal(save.isDeathless(1), true);
    assert.equal(save.getBestTime(1), 14.2);
    assert.equal(save.getDeathlessCount(), 1);
    assert.equal(save.getWorldDeathlessCount(1), 1);
    assert.equal(save.getWorldDeathlessCount(2), 0);

    // Slower run does not overwrite best time; faster run does
    assert.equal(save.recordClear(1, { deathless: false, elapsedSec: 20.0 }).isNewBest, false);
    assert.equal(save.getBestTime(1), 14.2);
    assert.equal(save.isDeathless(1), true); // Crown stays earned!
    assert.equal(save.recordClear(1, { deathless: true, elapsedSec: 11.75 }).isNewBest, true);
    assert.equal(save.getBestTime(1), 11.8);

    // Separate SFX & BGM mute flags persist cleanly
    save.setSfxMuted(true);
    save.setBgmMuted(true);
    assert.equal(save.data.sfxMuted, true);
    assert.equal(save.data.bgmMuted, true);
  });
});

test('Achievements evaluate all 12 trophies accurately without duplicates', () => {
  assert.equal(ACHIEVEMENTS.length, 12);
  assert.equal(getAchievement('first_clear').title, 'First Hop');
  assert.equal(getAchievement('missing_id'), null);
  assert.deepEqual(evaluateNewAchievements({}), []);

  withMockStorage({}, () => {
    const save = new SaveManager();
    assert.equal(save.getUnlockedAchievementCount(), 0);
    assert.equal(save.isAchievementUnlocked('first_clear'), false);

    // 1. Clear Level 1 deathless -> unlocks First Hop + Flawless Ribbit
    save.recordClear(1, { deathless: true, elapsedSec: 9.5 });
    const batch1 = save.checkAndUnlockAchievements().map((a) => a.id);
    assert.ok(batch1.includes('first_clear'));
    assert.ok(batch1.includes('first_crown'));
    // Second check produces no duplicates
    assert.deepEqual(save.checkAndUnlockAchievements(), []);

    // 2. Troll causes & gameplay stats
    save.recordDeath(1, 'coin');
    save.recordDeath(1, 'cloud');
    save.incrementStat('taxCoinsHit');
    save.incrementStat('flagpoleBetrayals');
    save.incrementStat('subLevelsEntered');
    save.recordBossDefeat(10);
    const batch2 = save.checkAndUnlockAchievements().map((a) => a.id);
    assert.ok(batch2.includes('trust_issues'));
    assert.ok(batch2.includes('cloud_victim'));
    assert.ok(batch2.includes('tax_victim'));
    assert.ok(batch2.includes('sike_flag'));
    assert.ok(batch2.includes('pipe_explorer'));
    assert.ok(batch2.includes('boss_slayer'));

    // 3. 50 deaths -> Certified Clown + free Clown Frog auto-unlocks Drip Ribbit too!
    for (let i = 0; i < 48; i++) save.recordDeath(1, 'spike');
    assert.equal(save.isSkinUnlocked('clown'), true);
    const equipClown = save.buyOrEquipSkin('clown');
    assert.equal(equipClown.status, 'equipped');
    const batch3 = save.checkAndUnlockAchievements().map((a) => a.id);
    assert.ok(batch3.includes('clown_certified'));
    assert.ok(batch3.includes('drip_ribbit'));

    // 4. Clear rest of World 1 + Level 60 -> World Conqueror + Ribbit Legend!
    for (let n = 2; n <= 10; n++) save.recordClear(n);
    save.recordClear(60, { deathless: false, elapsedSec: 42.0 });
    const batch4 = save.checkAndUnlockAchievements().map((a) => a.id);
    assert.ok(batch4.includes('world_conqueror'));
    assert.ok(batch4.includes('emperor_slayer'));
    assert.equal(save.getUnlockedAchievementCount(), 12);
    assert.equal(save.isSkinUnlocked('king'), true);
  });
});
