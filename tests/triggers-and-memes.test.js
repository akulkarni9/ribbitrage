import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';

import { ActionScheduler } from '../src/core/ActionScheduler.js';
import { FIXED_DT, TILE_SIZE } from '../src/core/constants.js';
import { EventBus } from '../src/core/EventBus.js';
import { LethalMeme } from '../src/entities/LethalMeme.js';
import { Player } from '../src/entities/Player.js';
import { LevelCatalog } from '../src/levels/Catalog.js';
import { LAUGH_GIFS, pickLaughGif } from '../src/levels/LaughGifRegistry.js';
import { getCarryoverCaption, getDeathRoast } from '../src/levels/MemeRegistry.js';
import { WorldMap } from '../src/levels/WorldMap.js';
import { TriggerSystem } from '../src/systems/TriggerSystem.js';

test('TriggerSystem fires zone, xPast, idle, jumpCount, doubleJump, approachGoal, elapsed, deathStreak, repeatable, and tileBonk', () => {
  const bus = new EventBus();
  const sched = new ActionScheduler();
  const triggers = new TriggerSystem(bus, sched);
  triggers.reset();

  const actions = [];
  bus.on('trigger:action', ({ action }) => actions.push(action.type));

  const level = {
    goal: { x: 8 * TILE_SIZE },
    triggers: [
      { when: 'zone', x: 5, y: 5, w: 3, h: 3, do: [{ type: 'playSfx' }], fired: false, cooldown: 0 },
      { when: 'xPast', col: 5, do: [{ type: 'vanishTiles', tag: 'a' }], fired: false, cooldown: 0 },
      { when: 'jumpCount', count: 2, do: [{ type: 'flipGravity', delayTicks: 2 }], fired: false, cooldown: 0 },
      { when: 'doubleJump', count: 1, do: [{ type: 'spawnSpike', atPlayerX: true, row: 2 }], fired: false, cooldown: 0 },
      { when: 'idle', ticks: 3, repeatable: true, cooldownTicks: 2, do: [{ type: 'spawnMeme' }], fired: false, cooldown: 0 },
      { when: 'approachGoal', distTiles: 3, do: [{ type: 'moveGoal' }], fired: false, cooldown: 0 },
      { when: 'elapsed', ticks: 2, do: [{ type: 'toast' }], fired: false, cooldown: 0 },
      { when: 'deathStreak', minDeaths: 2, do: [{ type: 'detachHud' }], fired: false, cooldown: 0 },
      { when: 'unknownCond', do: [{ type: 'never' }], fired: false, cooldown: 0 },
      { when: 'tileBonk', tag: 'q1', do: [{ type: 'spawnSpike' }], fired: false, cooldown: 0 },
    ],
  };

  const player = new Player(6 * TILE_SIZE, 6 * TILE_SIZE);
  player.jumpCount = 2;
  player.doubleJumpCount = 1;
  const ctx = {
    difficulty: { hesitationTicks: 60 },
    levelDeaths: 3,
    isLevelActive: () => true,
  };

  for (let i = 0; i < 6; i++) {
    triggers.update(level, player, ctx);
    sched.update();
  }
  // Moving player resets idleTicks
  player.vx = 50;
  triggers.update(level, player, ctx);
  assert.equal(triggers.idleTicks, 0);
  triggers.onTileBonk('q1', level, player, ctx);

  for (const expected of ['playSfx', 'vanishTiles', 'flipGravity', 'spawnSpike', 'spawnMeme', 'moveGoal', 'toast', 'detachHud']) {
    assert.ok(actions.includes(expected), `Expected trigger action "${expected}" to fire`);
  }
  assert.ok(!actions.includes('never'));

  // Verify Catalog helper getWorldLevels returns 10 stages per world & fallback on out-of-range
  const catalog = new LevelCatalog();
  assert.equal(catalog.getWorldLevels(1).length, 10);
  assert.equal(catalog.getLevelMeta(999).levelNum, 1);
});

test('LethalMeme booChase freezes when faced and lunges when player looks away', () => {
  const boo = new LethalMeme({
    x: 200,
    y: 120,
    w: 32,
    h: 22,
    behavior: 'booChase',
    speed: 100,
  });
  const player = new Player(100, 120);
  const level = { worldWidth: 800, worldHeight: 320 };

  // Player facing right (looking AT boo to their right) -> boo freezes
  player.facing = 1;
  const xBefore = boo.x;
  boo.update(FIXED_DT, player, level);
  assert.equal(boo.shy, true);
  assert.equal(boo.x, xBefore);

  // Player turns left (back turned to boo) -> boo lunges toward player
  player.facing = -1;
  boo.update(FIXED_DT, player, level);
  assert.equal(boo.shy, false);
  assert.ok(boo.x < xBefore);
});

test('LethalMeme slamDown lands at targetY and slideBounce reverses at bounds', () => {
  const bus = new EventBus();
  const sfx = [];
  bus.on('sfx:play', (s) => sfx.push(s));

  const slam = new LethalMeme({
    x: 100,
    y: 20,
    w: 50,
    h: 24,
    behavior: 'slamDown',
    targetY: 160,
  });
  const level = { worldWidth: 800, worldHeight: 320 };
  for (let i = 0; i < 60; i++) slam.update(FIXED_DT, null, level, null, bus);
  assert.equal(slam.landed, true);
  assert.equal(slam.y, 160);
  assert.ok(sfx.includes('vineBoom'));

  const slider = new LethalMeme({
    x: 102,
    y: 200,
    w: 50,
    h: 20,
    vx: -120,
    behavior: 'slideBounce',
    targetX: 100,
    targetY: 200,
  });
  slider.update(FIXED_DT, null, level);
  assert.equal(slider.x, 100);
  assert.ok(slider.vx > 0);
});

test('MemeRegistry formats dynamic tokens and handles unknown reasons / empty vars cleanly', () => {
  for (const reason of ['pit', 'spike', 'thwomp', 'rocket', 'cloud', 'meme', 'hud', 'lava', 'coin', 'mushroom', 'star', 'timeout', 'boss', 'unknown']) {
    const roast = getDeathRoast(reason, { totalDeaths: 42, streak: 5, world: 2, stage: 1 });
    assert.ok(roast.text.length > 0);
    assert.ok(!roast.text.includes('{'));
  }
  const fallbackRoast = getDeathRoast('unknown', {});
  assert.ok(fallbackRoast.text.length > 0);
  assert.ok(!fallbackRoast.text.includes('{'));

  const carry = getCarryoverCaption({ totalDeaths: 7, streak: 3 });
  assert.ok(carry.caption.length > 0);
  assert.ok(!carry.caption.includes('{'));

  const fallbackCarry = getCarryoverCaption({});
  assert.ok(fallbackCarry.caption.length > 0);
  assert.ok(!fallbackCarry.caption.includes('{'));
});

test('LaughGifRegistry serves valid GIF89a files and strictly matches each death cause', () => {
  assert.equal(LAUGH_GIFS.length, 20);
  for (const gif of LAUGH_GIFS) {
    const filePath = path.resolve('public', gif.src.replace(/^\.\//, ''));
    const buf = fs.readFileSync(filePath);
    assert.equal(buf.subarray(0, 6).toString('ascii'), 'GIF89a', `${gif.id} must be a valid GIF89a`);
  }

  // Every known death cause returns its signature GIF on first hit and stays strictly inside its cause pool even on high streaks
  const signatureByReason = {
    spike: 'spike-ouch',
    thwomp: 'thwomp-squish',
    rocket: 'rocket-boom',
    cloud: 'cloud-troll',
    pit: 'pit-bye',
    lava: 'lava-toast',
    coin: 'coin-scam',
    mushroom: 'shroom-smirk',
    star: 'star-zap',
    meme: 'ghost-giggle',
    hud: 'frog-popcorn',
    timeout: 'flag-flex',
    boss: 'boss-mock',
  };

  for (const [reason, expectedFirst] of Object.entries(signatureByReason)) {
    const first = pickLaughGif(reason, 1, null, () => 0);
    assert.equal(first.id, expectedFirst, `First "${reason}" death should show "${expectedFirst}"`);
    assert.ok(first.reasons.includes(reason));

    // Even at high streak (10), GIF must stay strictly relevant and never repeat immediately
    const streakPick = pickLaughGif(reason, 10, first.id, () => 0.7);
    assert.ok(
      streakPick.reasons.includes(reason),
      `High-streak "${reason}" pick "${streakPick.id}" must match "${reason}"`
    );
    assert.notEqual(streakPick.id, first.id, `Should avoid repeating "${first.id}" for "${reason}"`);
  }

  // Unknown reason falls back cleanly to default pool; single-item fallback covered
  const unknown = pickLaughGif('mysteryReason', 1, null, () => 0.5);
  assert.ok(unknown.reasons.includes('default'));
  assert.ok(pickLaughGif().src.endsWith('.gif'));
});

test('WorldMap builds 60 nodes, 6 world regions, 5 gates, and hops smoothly', () => {
  const catalog = new LevelCatalog();
  const map = new WorldMap(catalog);

  assert.equal(map.nodes.length, 60);
  assert.equal(map.worldRegions.length, 6);
  assert.equal(map.gates.length, 5);

  map.snapToLevel(1);
  map.hopToLevel(2);
  for (let i = 0; i < 15; i++) map.update();

  const node2 = map.getNode(2);
  assert.equal(map.selectedLevelNum, 2);
  assert.equal(Math.round(map.frogX), Math.round(node2.x));
  assert.equal(Math.round(map.frogY), Math.round(node2.y));
});
