import test from 'node:test';
import assert from 'node:assert/strict';

import { FIXED_DT, TILE_SIZE } from '../src/core/constants.js';
import { EventBus } from '../src/core/EventBus.js';
import { Goal, Hazard } from '../src/entities/Hazard.js';
import { LethalMeme } from '../src/entities/LethalMeme.js';
import { Player } from '../src/entities/Player.js';
import { Tile } from '../src/entities/Tile.js';

test('Player handles reset, stretch, walk/idle animation, and death ragdoll spin', () => {
  const p = new Player(32, 100);
  p.vx = 80;
  p.grounded = true;
  p.stretch(1.3, 0.7);
  p.updateAnim(FIXED_DT);
  assert.ok(p.animTimer > 0);
  assert.ok(p.scaleX < 1.3);

  // Idle animation branch
  p.vx = 0;
  const prevAnim = p.animTimer;
  p.updateAnim(FIXED_DT);
  assert.ok(p.animTimer > prevAnim);

  // Kill transitions to ragdoll spin (second call is no-op)
  p.kill();
  const vyAfterKill = p.vy;
  p.kill();
  assert.equal(p.alive, false);
  assert.equal(p.vy, vyAfterKill);

  p.updateAnim(FIXED_DT);
  assert.ok(p.deathSpin > 0);

  // Reset restores full live state
  p.reset();
  assert.equal(p.alive, true);
  assert.equal(p.x, 32);
  assert.equal(p.y, 100);
  assert.equal(p.deathSpin, 0);
  assert.equal(p.airJumpsLeft, 1);
});

test('Tile handles crumble fall, bonk on question/brick, slide, and moving lift', () => {
  const bus = new EventBus();
  const events = [];
  bus.on('sfx:play', (s) => events.push(`sfx:${s}`));
  bus.on('tile:bonk', () => events.push('bonk'));
  bus.on('question:open', () => events.push('open'));

  // Crumble tile steps, shakes, falls, and deactivates off-screen
  const crumble = new Tile({ col: 4, row: 10, kind: 'crumble', crumbleDelay: 2 });
  crumble.onStep({}, bus);
  crumble.update(FIXED_DT);
  crumble.update(FIXED_DT);
  assert.equal(crumble.falling, true);
  assert.equal(crumble.solid, false);
  for (let i = 0; i < 80; i++) crumble.update(FIXED_DT);
  assert.equal(crumble.active, false);
  crumble.update(FIXED_DT); // Inactive update is safe no-op

  // Question tile opens on first bonk, only bumps on second bonk
  const q = new Tile({ col: 5, row: 10, kind: 'question' });
  q.onBonk({}, bus);
  q.onBonk({}, bus);
  assert.equal(q.used, true);
  assert.equal(events.filter((e) => e === 'open').length, 1);
  assert.equal(events.filter((e) => e === 'bonk').length, 2);
  q.update(FIXED_DT);
  assert.ok(q.bonkOffset > -5);

  // Brick tile bonk
  const brick = new Tile({ col: 6, row: 10, kind: 'brick' });
  brick.onBonk({}, bus);
  assert.equal(brick.bonkOffset, -3);

  // Slide tile moves smoothly for slideTicks
  const slider = new Tile({ col: 7, row: 10, kind: 'pipeTop' });
  const x0 = slider.x;
  slider.startSlide(60, 0, 5);
  for (let i = 0; i < 5; i++) slider.update(FIXED_DT);
  assert.ok(slider.x > x0);

  // Moving lift oscillates and computes dx/dy
  const lift = new Tile({ col: 8, row: 10, kind: 'moving', moveRangeX: 24, moveRangeY: 12, moveSpeed: 2 });
  lift.update(FIXED_DT);
  assert.ok(lift.dx !== 0 && lift.dy !== 0);
});

test('Hazard covers vertical saw, rocket loop, homingMushroom steering, falling spike, and Goal hops/jukes', () => {
  const level = {
    worldWidth: 600,
    worldHeight: 320,
    tiles: [
      ...Array.from({ length: 20 }, (_, c) => new Tile({ col: c, row: 14, kind: 'ground', solid: true })),
    ],
  };

  // Vertical saw reverses at both patrolMin and patrolMax
  const vSaw = new Hazard({
    x: 100,
    y: 120,
    w: 18,
    h: 18,
    kind: 'saw',
    patrolAxis: 'y',
    patrolMin: 110,
    patrolMax: 130,
    speed: 120,
  });
  for (let i = 0; i < 30; i++) vSaw.update(FIXED_DT, level);
  assert.ok(vSaw.y >= 110 && vSaw.y <= 130);

  // Rocket cruises left, loops back to originX with rocketPause, then resumes
  const rocketL = new Hazard({ x: 100, y: 150, w: 22, h: 14, kind: 'rocket', vx: -300, minX: 60 });
  for (let i = 0; i < 10; i++) rocketL.update(FIXED_DT, level);
  assert.ok(rocketL.rocketPause > 0);
  assert.equal(rocketL.getHitbox().w, 0);
  for (let i = 0; i < 55; i++) rocketL.update(FIXED_DT, level);
  assert.equal(rocketL.rocketPause, 0);
  assert.ok(rocketL.getHitbox().w > 0);

  // Rocket cruising right loops cleanly too
  const rocketR = new Hazard({ x: 100, y: 150, w: 22, h: 14, kind: 'rocket', vx: 300, maxX: 120 });
  for (let i = 0; i < 10; i++) rocketR.update(FIXED_DT, level);
  assert.ok(rocketR.rocketPause > 0);

  // Homing mushroom steers left toward player, bounces off world left/right bounds & ceiling, and falls off bottom
  const evil = new Hazard({
    x: 4,
    y: 13 * TILE_SIZE,
    w: 16,
    h: 16,
    kind: 'homingMushroom',
    vx: -80,
    gravity: 680,
    physicsItem: true,
    riseTicks: 0,
  });
  const playerLeft = new Player(40, 13 * TILE_SIZE);
  evil.update(FIXED_DT, level, playerLeft);
  evil.x = 595;
  evil.vx = 90;
  evil.update(FIXED_DT, level, playerLeft);
  assert.ok(evil.vx < 0);

  // Physics item hitting ceiling & falling off bottom deactivates
  const boundStar = new Hazard({
    x: 16,
    y: 14 * TILE_SIZE + 4,
    w: 16,
    h: 16,
    kind: 'trollStar',
    vx: -80,
    vy: -120,
    gravity: 0,
    physicsItem: true,
    riseTicks: 0,
  });
  boundStar.update(FIXED_DT, level, playerLeft);
  boundStar.y = 400;
  boundStar.vy = 100;
  boundStar.update(FIXED_DT, level, playerLeft);
  assert.equal(boundStar.active, false);

  // Falling spike & generic lava hitbox
  const lava = new Hazard({ x: 10, y: 20, kind: 'lava' });
  assert.equal(lava.getHitbox().x, 10);
  const fallingSpike = new Hazard({ x: 50, y: 405, kind: 'spike', dir: 'down', vy: 150, gravity: 400 });
  fallingSpike.moveTicks = 10;
  for (let i = 0; i < 12; i++) fallingSpike.update(FIXED_DT, level);
  assert.equal(fallingSpike.active, false);
  fallingSpike.update(FIXED_DT, level); // Inactive update guard
  assert.equal(fallingSpike.hitsPlayer({ x: 0, y: 0, w: 10, h: 10 }), false);

  // Goal bouncy hop-away and jukeTo
  const goal = new Goal({ col: 10, row: 14 });
  assert.equal(goal.isTouchLethal(playerLeft), false);
  goal.runAwayBy(48, 160, { hop: true });
  goal.update(FIXED_DT);
  assert.equal(goal.runningAway, true);
  for (let i = 0; i < 40; i++) goal.update(FIXED_DT);
  assert.equal(goal.runningAway, false);

  goal.jukeTo(80, 220);
  for (let i = 0; i < 40; i++) goal.update(FIXED_DT);
  assert.equal(Math.round(goal.x), 80);
});

test('LethalMeme covers zoomExpand, fakeModal, hudDrop, carryover, and getHitbox', () => {
  const bus = new EventBus();
  const level = { worldWidth: 600, worldHeight: 320 };
  let shakes = 0;
  const mockCam = { shake: () => { shakes += 1; } };

  // zoomExpand grows toward target
  const zoom = new LethalMeme({
    x: 300,
    y: 40,
    w: 50,
    h: 24,
    behavior: 'zoomExpand',
    targetX: 200,
    targetY: 160,
  });
  for (let i = 0; i < 30; i++) zoom.update(FIXED_DT, null, level, mockCam, bus);
  assert.equal(zoom.scale, 1);
  assert.ok(zoom.x < 250 && zoom.y > 100);

  // fakeModal scales up then drops to targetY
  const modal = new LethalMeme({
    x: 200,
    y: 40,
    w: 64,
    h: 26,
    behavior: 'fakeModal',
    targetY: 180,
  });
  for (let i = 0; i < 80; i++) modal.update(FIXED_DT, null, level, mockCam, bus);
  assert.equal(modal.landed, true);
  assert.equal(modal.y, 180);
  assert.ok(shakes >= 1);

  // hudDrop counts down warningTicks then slams down
  const hud = new LethalMeme({
    x: 150,
    y: 4,
    w: 58,
    h: 20,
    behavior: 'hudDrop',
    targetY: 220,
  });
  assert.equal(hud.warningTicks, 24);
  for (let i = 0; i < 90; i++) hud.update(FIXED_DT, null, level, mockCam, bus);
  assert.equal(hud.warningTicks, 0);
  assert.equal(hud.landed, true);
  assert.equal(hud.y, 220);

  // carryover static update & inset hitbox
  const carry = new LethalMeme({ x: 50, y: 100, w: 50, h: 20, behavior: 'carryover' });
  carry.update(FIXED_DT, null, level);
  const hb = carry.getHitbox();
  assert.equal(hb.x, 52);
  assert.equal(hb.w, 46);
});

test('TrollCloud patrols safely, reveals face near player, and throws spike, spiny, and mushroom traps', () => {
  const bus = new EventBus();
  const sfx = [];
  bus.on('sfx:play', (s) => sfx.push(s));

  for (const [payload, expectedKind] of [
    ['spike', 'spike'],
    ['spiny', 'trollStar'],
    ['mushroom', 'mushroom'],
  ]) {
    const level = { worldWidth: 600, worldHeight: 320, hazards: [] };
    const cloud = new Hazard({
      x: 200,
      y: 40,
      w: 44,
      h: 20,
      kind: 'trollCloud',
      patrolMin: 180,
      patrolMax: 220,
      speed: 90,
      dropInterval: 50,
      payload,
    });
    assert.equal(cloud.lethal, false, 'Cloud body itself should not be lethal');
    assert.equal(cloud.hitsPlayer({ x: 205, y: 42, w: 12, h: 12 }), false);

    // Far player -> stays innocent while patrolling and reversing off bounds
    const farPlayer = new Player(10, 220);
    for (let i = 0; i < 60; i++) cloud.update(FIXED_DT, level, farPlayer, null, bus);
    assert.equal(cloud.cloudState, 'innocent');
    assert.equal(level.hazards.length, 0);

    // Player approaches underneath -> alert -> telegraph -> throws expected trap!
    const nearPlayer = new Player(200, 220);
    let sawTelegraph = false;
    for (let i = 0; i < 40; i++) {
      cloud.update(FIXED_DT, level, nearPlayer, null, bus);
      if (cloud.cloudState === 'telegraph') sawTelegraph = true;
    }
    assert.equal(sawTelegraph, true, `Cloud (${payload}) should telegraph before dropping`);
    assert.ok(level.hazards.length >= 1, `Cloud (${payload}) should spawn a trap`);
    assert.equal(level.hazards[0].kind, expectedKind);
    assert.equal(level.hazards[0].lethal, true);
  }

  assert.ok(sfx.includes('flip'));
});
