import test from 'node:test';
import assert from 'node:assert/strict';

import { ActionScheduler } from '../src/core/ActionScheduler.js';
import { Camera } from '../src/core/Camera.js';
import { STATES, VIRTUAL_HEIGHT, VIRTUAL_WIDTH } from '../src/core/constants.js';
import { EventBus } from '../src/core/EventBus.js';
import { GameLoop } from '../src/core/GameLoop.js';
import { GameState } from '../src/core/GameState.js';
import { SaveManager } from '../src/state/SaveManager.js';

test('EventBus subscribes, emits, unsubscribes, handles missing events, and clears', () => {
  const bus = new EventBus();
  const seen = [];
  const off = bus.on('ping', (v) => seen.push(v));

  bus.emit('missing', 99);
  bus.off('missing', () => {});
  bus.emit('ping', 1);
  bus.emit('ping', 2);
  off();
  bus.emit('ping', 3);

  bus.on('a', () => seen.push('a'));
  bus.clear();
  bus.emit('a');

  assert.deepEqual(seen, [1, 2]);
});

test('ActionScheduler executes delayed, repeating, cancel(id), cancelByTag, and clear()', () => {
  const sched = new ActionScheduler();
  const log = [];

  // Updating empty scheduler is a safe no-op
  sched.update();

  sched.after(3, () => log.push('once'), 'level');
  const repId = sched.every(2, () => log.push('repeat'), 'ui');

  for (let i = 0; i < 6; i++) sched.update();
  assert.deepEqual(log, ['repeat', 'once', 'repeat', 'repeat']);

  // Cancel individual task id
  sched.cancel(repId);
  sched.update();
  sched.update();
  assert.equal(log.filter((x) => x === 'repeat').length, 3);

  // Cancel by tag preserves other tags
  sched.after(2, () => log.push('dropped'), 'level');
  sched.after(2, () => log.push('kept'), 'respawn');
  sched.cancelByTag('level');

  sched.update();
  sched.update();
  assert.ok(log.includes('kept'));
  assert.ok(!log.includes('dropped'));

  // Clear removes all pending tasks
  sched.after(1, () => log.push('never'), 'ui');
  sched.clear();
  sched.update();
  assert.ok(!log.includes('never'));
});

test('GameState FSM transitions, ignores duplicates unless forced, and reports is()', () => {
  const bus = new EventBus();
  const transitions = [];
  bus.on('state:change', (e) => transitions.push(e));

  const state = new GameState(bus);
  assert.equal(state.is(STATES.TITLE), true);
  state.tick();
  state.tick();
  assert.equal(state.stateTicks, 2);

  // Duplicate transition without force is ignored
  state.transition(STATES.TITLE);
  assert.equal(transitions.length, 0);

  // Forced transition fires
  state.transition(STATES.TITLE, { force: true });
  assert.equal(transitions.length, 1);

  state.transition(STATES.OVERWORLD);
  assert.equal(state.is(STATES.OVERWORLD), true);
  assert.equal(state.previous, STATES.TITLE);
  assert.equal(state.stateTicks, 0);
  assert.equal(transitions.length, 2);

  state.transition(STATES.PLAYING);
  state.transition(STATES.PAUSED);
  assert.equal(state.is(STATES.PAUSED), true);
  assert.equal(state.previous, STATES.PLAYING);
  state.transition(STATES.PLAYING);
  assert.equal(state.is(STATES.PLAYING), true);
});

test('Camera supports Mario lookahead both ways, lockLeftEdge, autoscroll, shake, and coords', () => {
  const cam = new Camera();
  cam.configure({ worldWidth: VIRTUAL_WIDTH * 2, worldHeight: VIRTUAL_HEIGHT, lockLeftEdge: false });
  cam.snapTo(null); // Safe no-op
  cam.snapTo({ x: 350 });
  const initialX = cam.x;
  assert.ok(initialX > 0);

  // Bidirectional smooth pan: moving player right & left pans camera smoothly
  for (let i = 0; i < 15; i++) cam.update({ x: 800 }, 1 / 60);
  assert.ok(cam.x > initialX);
  const pannedRight = cam.x;
  for (let i = 0; i < 15; i++) cam.update({ x: 40 }, 1 / 60);
  assert.ok(cam.x < pannedRight);

  // Screen shake activates and decays cleanly to zero
  cam.shake(5, 4);
  for (let i = 0; i < 5; i++) cam.update({ x: 40 }, 1 / 60);
  assert.equal(cam.shakeTicks, 0);
  assert.equal(cam.shakeX, 0);
  assert.equal(cam.shakeY, 0);
  assert.equal(cam.renderX, Math.round(cam.x));
  assert.equal(cam.renderY, Math.round(cam.y));

  // lockLeftEdge blocks backward camera pan
  cam.configure({ worldWidth: VIRTUAL_WIDTH * 2, worldHeight: VIRTUAL_HEIGHT, lockLeftEdge: true });
  cam.snapTo({ x: 350 });
  const lockedX = cam.x;
  for (let i = 0; i < 20; i++) cam.update({ x: 20 }, 1 / 60);
  assert.equal(cam.x, lockedX);

  // Autoscroll advances smoothly and raises lockedMinX
  cam.configure({
    worldWidth: VIRTUAL_WIDTH * 2,
    worldHeight: VIRTUAL_HEIGHT,
    lockLeftEdge: true,
    autoscrollSpeed: 60,
  });
  cam.update({ x: 10 }, 1 / 60);
  assert.equal(cam.x, 1);
  assert.equal(cam.lockedMinX, 1);

  const worldPt = cam.screenToWorld(50, 20);
  const backPt = cam.worldToScreen(worldPt.x, worldPt.y);
  assert.equal(Math.round(backPt.x), 50);
  assert.equal(Math.round(backPt.y), 20);
});

test('GameLoop runs fixed 60Hz accumulator, clamps huge dt, tracks FPS, and stops cleanly', () => {
  let rafCallback = null;
  let cancelledId = null;
  let nowVal = 1000;

  const origRaf = globalThis.requestAnimationFrame;
  const origCancel = globalThis.cancelAnimationFrame;
  const origPerf = globalThis.performance;

  globalThis.requestAnimationFrame = (cb) => {
    rafCallback = cb;
    return 42;
  };
  globalThis.cancelAnimationFrame = (id) => {
    cancelledId = id;
  };
  globalThis.performance = { now: () => nowVal };

  try {
    let updates = 0;
    let renders = 0;
    const loop = new GameLoop({
      onUpdate: () => {
        updates += 1;
      },
      onRender: () => {
        renders += 1;
      },
    });

    loop.start();
    loop.start(); // Idempotent second start
    assert.equal(loop.running, true);
    assert.ok(rafCallback);

    // Simulate a 3-frame chunk (50ms -> 3 fixed ticks at 60Hz)
    nowVal += 50;
    rafCallback(nowVal);
    assert.equal(updates, 3);
    assert.equal(renders, 1);

    // Simulate a huge 5-second tab-switch stall (clamped to MAX_FRAME_DT = 0.1s = 6 ticks)
    const beforeStall = updates;
    nowVal += 5000;
    rafCallback(nowVal);
    assert.equal(updates - beforeStall, 6);

    // Advance >= 0.5s in small chunks to trigger FPS calculation
    for (let i = 0; i < 6; i++) {
      nowVal += 100;
      rafCallback(nowVal);
    }
    assert.ok(loop.fps > 0);

    loop.stop();
    assert.equal(loop.running, false);
    assert.equal(cancelledId, 42);

    // Callback after stop is ignored
    const afterStopUpdates = updates;
    rafCallback(nowVal + 20);
    assert.equal(updates, afterStopUpdates);
  } finally {
    globalThis.requestAnimationFrame = origRaf;
    globalThis.cancelAnimationFrame = origCancel;
    globalThis.performance = origPerf;
  }
});

test('SaveManager persists deaths, clears, score, coins, mute flags, and handles storage errors', () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };

  const sm = new SaveManager();
  sm.recordDeath(1);
  sm.recordDeath(1);
  sm.recordClear(1);
  sm.recordCoin();
  sm.addScore(1100);
  sm.addScore(-250);
  sm.setMuted(true);
  sm.setBgmMuted(true);

  const reloaded = new SaveManager();
  assert.equal(reloaded.data.totalDeaths, 2);
  assert.equal(reloaded.getDeathsForLevel(1), 2);
  assert.equal(reloaded.isCleared(1), true);
  assert.equal(reloaded.data.coinsCollected, 1);
  assert.equal(reloaded.data.score, 850);
  assert.equal(reloaded.data.highScore, 1100);
  assert.equal(reloaded.data.muted, true);
  assert.equal(reloaded.data.bgmMuted, true);

  reloaded.resetAll();
  assert.equal(reloaded.data.totalDeaths, 0);
  assert.equal(reloaded.isCleared(1), false);

  // Corrupted JSON and failing storage fall back gracefully
  globalThis.localStorage = {
    getItem: () => '{bad json',
    setItem: () => {
      throw new Error('QuotaExceeded');
    },
  };
  const fallback = new SaveManager();
  assert.equal(fallback.data.totalDeaths, 0);
  fallback.recordDeath(2);
  assert.equal(fallback.data.totalDeaths, 1);
});
