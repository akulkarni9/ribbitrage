import test from 'node:test';
import assert from 'node:assert/strict';

import { Camera } from '../src/core/Camera.js';
import { FIXED_DT, PHYSICS, TILE_SIZE, VIRTUAL_HEIGHT, VIRTUAL_WIDTH } from '../src/core/constants.js';
import { EventBus } from '../src/core/EventBus.js';
import { Goal, Hazard } from '../src/entities/Hazard.js';
import { LethalMeme } from '../src/entities/LethalMeme.js';
import { Player } from '../src/entities/Player.js';
import { Tile } from '../src/entities/Tile.js';
import { PhysicsSystem } from '../src/systems/PhysicsSystem.js';

function createMockInput(overrides = {}) {
  const state = {
    moveAxis: 0,
    jumpHeld: false,
    jumpJustReleased: false,
    jumpBuffered: false,
    consumeJumpBuffer() {
      this.jumpBuffered = false;
    },
    ...overrides,
  };
  return state;
}

function createFlatLevel(tileKind = 'ground', extra = {}) {
  const tiles = [];
  for (let c = 0; c < 30; c++) {
    tiles.push(new Tile({ col: c, row: 14, kind: tileKind, solid: true, ...extra }));
  }
  return {
    worldWidth: VIRTUAL_WIDTH,
    worldHeight: VIRTUAL_HEIGHT,
    tiles,
    hazards: [],
    memes: [],
    goal: null,
  };
}

test('PhysicsSystem supports landing, coyote time, jump buffering, and double jump', () => {
  const bus = new EventBus();
  const physics = new PhysicsSystem(bus);
  const cam = new Camera();
  cam.configure({ worldWidth: VIRTUAL_WIDTH, worldHeight: VIRTUAL_HEIGHT });

  const jumps = [];
  bus.on('player:jump', (e) => jumps.push(e));

  const level = createFlatLevel();
  const player = new Player(40, 14 * TILE_SIZE - 20);
  const input = createMockInput();

  // Let player land on floor
  for (let i = 0; i < 20; i++) physics.update(level, player, input, cam, FIXED_DT);
  assert.equal(player.grounded, true);
  assert.equal(player.airJumpsLeft, 1);

  // Ground jump
  input.jumpBuffered = true;
  input.jumpHeld = true;
  physics.update(level, player, input, cam, FIXED_DT);
  assert.equal(player.grounded, false);
  assert.equal(jumps.length, 1);
  assert.equal(jumps[0].double, false);
  assert.equal(player.vy < 0, true);

  // Variable jump cut on release
  const preCutVy = player.vy;
  input.jumpHeld = false;
  input.jumpJustReleased = true;
  physics.update(level, player, input, cam, FIXED_DT);
  assert.ok(Math.abs(player.vy) < Math.abs(preCutVy));

  // Mid-air double jump
  input.jumpJustReleased = false;
  input.jumpBuffered = true;
  physics.update(level, player, input, cam, FIXED_DT);
  assert.equal(jumps.length, 2);
  assert.equal(jumps[1].double, true);
  assert.equal(player.airJumpsLeft, 0);

  // Third mid-air jump should NOT fire
  input.jumpBuffered = true;
  physics.update(level, player, input, cam, FIXED_DT);
  assert.equal(jumps.length, 2);
});

test('PhysicsSystem coyote time allows jumping shortly after stepping off a ledge', () => {
  const bus = new EventBus();
  const physics = new PhysicsSystem(bus);
  const cam = new Camera();
  cam.configure({ worldWidth: VIRTUAL_WIDTH, worldHeight: VIRTUAL_HEIGHT });

  const level = {
    worldWidth: VIRTUAL_WIDTH,
    worldHeight: VIRTUAL_HEIGHT,
    tiles: [new Tile({ col: 2, row: 10, kind: 'ground', solid: true })],
    hazards: [],
    memes: [],
    goal: null,
  };

  const player = new Player(2 * TILE_SIZE, 10 * TILE_SIZE - 14);
  const input = createMockInput();
  // Ground player
  physics.update(level, player, input, cam, FIXED_DT);
  assert.equal(player.grounded, true);

  // Step off edge to the right (no tile at col 4)
  player.x = 4 * TILE_SIZE;
  for (let i = 0; i < PHYSICS.COYOTE_TICKS - 2; i++) {
    physics.update(level, player, input, cam, FIXED_DT);
  }
  assert.equal(player.grounded, false);
  assert.ok(player.coyoteTicks > 0);

  let jumpEvt = null;
  bus.on('player:jump', (e) => {
    jumpEvt = e;
  });
  input.jumpBuffered = true;
  physics.update(level, player, input, cam, FIXED_DT);
  assert.ok(jumpEvt);
  assert.equal(jumpEvt.double, false);
});

test('PhysicsSystem handles ice low friction, conveyors, and gravity flip', () => {
  const bus = new EventBus();
  const physics = new PhysicsSystem(bus);
  const cam = new Camera();
  cam.configure({ worldWidth: VIRTUAL_WIDTH, worldHeight: VIRTUAL_HEIGHT });

  // Ice vs normal ground deceleration
  const iceLevel = createFlatLevel('ice');
  const normLevel = createFlatLevel('ground');
  const pIce = new Player(60, 14 * TILE_SIZE - 14);
  const pNorm = new Player(60, 14 * TILE_SIZE - 14);
  const idle = createMockInput();
  physics.update(iceLevel, pIce, idle, cam, FIXED_DT);
  physics.update(normLevel, pNorm, idle, cam, FIXED_DT);
  pIce.vx = 120;
  pNorm.vx = 120;
  for (let i = 0; i < 6; i++) {
    physics.update(iceLevel, pIce, idle, cam, FIXED_DT);
    physics.update(normLevel, pNorm, idle, cam, FIXED_DT);
  }
  assert.ok(pIce.vx > pNorm.vx, 'Ice should preserve more horizontal momentum than normal ground');

  // Conveyor pushes idle frog
  const convLevel = createFlatLevel('conveyor', { conveyorSpeed: 80 });
  const pConv = new Player(60, 14 * TILE_SIZE - 14);
  const startX = pConv.x;
  for (let i = 0; i < 10; i++) physics.update(convLevel, pConv, idle, cam, FIXED_DT);
  assert.ok(pConv.x > startX + 8);

  // Gravity flip sticks player to ceiling
  const ceilLevel = {
    worldWidth: VIRTUAL_WIDTH,
    worldHeight: VIRTUAL_HEIGHT,
    tiles: Array.from({ length: 10 }, (_, c) => new Tile({ col: c, row: 3, kind: 'ice', solid: true })),
    hazards: [],
    memes: [],
    goal: null,
  };
  const pCeil = new Player(48, 5 * TILE_SIZE);
  pCeil.gravityDir = -1;
  for (let i = 0; i < 40; i++) physics.update(ceilLevel, pCeil, idle, cam, FIXED_DT);
  assert.equal(pCeil.grounded, true);
  assert.equal(pCeil.y, 4 * TILE_SIZE);
});

test('PhysicsSystem detects lethal spikes, lethal memes, stepping-stone memes, and goal clear', () => {
  const bus = new EventBus();
  const physics = new PhysicsSystem(bus);
  const cam = new Camera();
  cam.configure({ worldWidth: VIRTUAL_WIDTH, worldHeight: VIRTUAL_HEIGHT });

  const deaths = [];
  const clears = [];
  bus.on('player:die', (e) => deaths.push(e));
  bus.on('level:goal', (e) => clears.push(e));

  // Stepping stone meme supports player without killing
  const level = createFlatLevel();
  const stone = new LethalMeme({
    x: 80,
    y: 12 * TILE_SIZE,
    w: 50,
    h: 16,
    behavior: 'carryover',
    solid: true,
    lethal: false,
  });
  level.memes.push(stone);
  const p1 = new Player(90, 12 * TILE_SIZE - 18);
  const idle = createMockInput();
  for (let i = 0; i < 15; i++) physics.update(level, p1, idle, cam, FIXED_DT);
  assert.equal(deaths.length, 0);
  assert.equal(p1.grounded, true);

  // Lethal spike kills
  level.hazards.push(new Hazard({ x: 180, y: 13 * TILE_SIZE, kind: 'spike', dir: 'up' }));
  const p2 = new Player(180, 13 * TILE_SIZE);
  physics.update(level, p2, idle, cam, FIXED_DT);
  assert.equal(deaths.length, 1);
  assert.equal(deaths[0].reason, 'spike');

  // Goal emits clear
  level.hazards.length = 0;
  level.goal = new Goal({ col: 15, row: 13 });
  const p3 = new Player(15 * TILE_SIZE, 13 * TILE_SIZE);
  physics.update(level, p3, idle, cam, FIXED_DT);
  assert.equal(clears.length, 1);
});

test('PhysicsSystem Kaizo invisible block stays hidden until jumped into from underneath', () => {
  const bus = new EventBus();
  const physics = new PhysicsSystem(bus);
  const cam = new Camera();
  cam.configure({ worldWidth: VIRTUAL_WIDTH, worldHeight: VIRTUAL_HEIGHT });

  const kaizo = new Tile({ col: 5, row: 10, kind: 'invisible', solid: false });
  assert.equal(kaizo.revealed, false);

  const level = {
    worldWidth: VIRTUAL_WIDTH,
    worldHeight: VIRTUAL_HEIGHT,
    tiles: [kaizo],
    hazards: [],
    memes: [],
    goal: null,
  };

  // Jumping upward into the bottom of the invisible block reveals & solidifies it!
  const player = new Player(5 * TILE_SIZE + 1, 11 * TILE_SIZE);
  player.vy = -260;
  physics.update(level, player, createMockInput(), cam, FIXED_DT);

  assert.equal(kaizo.revealed, true);
  assert.equal(kaizo.solid, true);
  assert.ok(player.vy > 0, 'Head-bonking a Kaizo block should deflect frog downward');
});

test('Goal complexities: spikyBase kills at bottom, upper pole clears, sinkAndPop & floatUpBy work', () => {
  const bus = new EventBus();
  const physics = new PhysicsSystem(bus);
  const cam = new Camera();
  cam.configure({ worldWidth: VIRTUAL_WIDTH, worldHeight: VIRTUAL_HEIGHT });

  const deaths = [];
  const clears = [];
  bus.on('player:die', (e) => deaths.push(e));
  bus.on('level:goal', (e) => clears.push(e));

  const level = createFlatLevel();
  const goal = new Goal({ col: 15, row: 13 });
  goal.spikyBase = true;
  level.goal = goal;

  // Walking into the spiked base kills!
  const pLow = new Player(15 * TILE_SIZE, 13 * TILE_SIZE);
  physics.update(level, pLow, createMockInput(), cam, FIXED_DT);
  assert.equal(deaths.length, 1);
  assert.equal(clears.length, 0);

  // Jumping onto the upper pole clears cleanly!
  const pHigh = new Player(15 * TILE_SIZE, 10 * TILE_SIZE);
  physics.update(level, pHigh, createMockInput(), cam, FIXED_DT);
  assert.equal(clears.length, 1);

  // Float up with wings raises goal Y
  const startY = goal.y;
  goal.floatUpBy(32, 120);
  for (let i = 0; i < 30; i++) goal.update(FIXED_DT);
  assert.equal(goal.winged, true);
  assert.ok(goal.y < startY - 20);

  // Sink and pop moves goal to new column and becomes tangible again
  goal.sinkAndPop(22, 13);
  assert.equal(goal.isIntangible, true);
  for (let i = 0; i < 50; i++) goal.update(FIXED_DT);
  assert.equal(goal.isIntangible, false);
  assert.equal(Math.round(goal.x), 22 * TILE_SIZE + 1);
});

test('Coins: real coin collects (+100), tax trap deducts without killing, Fool\'s Gold kills', () => {
  const bus = new EventBus();
  const physics = new PhysicsSystem(bus);
  const cam = new Camera();
  cam.configure({ worldWidth: VIRTUAL_WIDTH, worldHeight: VIRTUAL_HEIGHT });

  const collected = [];
  const traps = [];
  const deaths = [];
  bus.on('coin:collect', (e) => collected.push(e.coin));
  bus.on('coin:trap', (e) => traps.push(e));
  bus.on('player:die', (e) => deaths.push(e));

  const level = createFlatLevel();
  level.coins = [
    { x: 48, y: 208, w: 10, h: 12, kind: 'real', value: 100, active: true },
    { x: 80, y: 208, w: 10, h: 12, kind: 'trapTax', value: -250, active: true },
    { x: 112, y: 208, w: 10, h: 12, kind: 'trapLethal', value: 0, active: true },
  ];

  // Collect real coin
  const p1 = new Player(48, 208);
  physics.update(level, p1, createMockInput(), cam, FIXED_DT);
  assert.equal(collected.length, 1);
  assert.equal(level.coins[0].active, false);
  assert.equal(deaths.length, 0);

  // Touch tax trap coin -> emits tax trap, does NOT kill
  const p2 = new Player(80, 208);
  physics.update(level, p2, createMockInput(), cam, FIXED_DT);
  assert.equal(traps.length, 1);
  assert.equal(traps[0].kind, 'tax');
  assert.equal(deaths.length, 0);

  // Touch Fool's Gold -> kills with reason 'coin'
  const p3 = new Player(112, 208);
  physics.update(level, p3, createMockInput(), cam, FIXED_DT);
  assert.equal(deaths.length, 1);
  assert.equal(deaths[0].reason, 'coin');
});

test('Mystery box Troll Mushroom rises, slides, bounces off walls, and kills frog on touch', () => {
  const bus = new EventBus();
  const physics = new PhysicsSystem(bus);
  const cam = new Camera();
  cam.configure({ worldWidth: VIRTUAL_WIDTH, worldHeight: VIRTUAL_HEIGHT });

  const level = createFlatLevel();
  // Add a wall at col 8 so the sliding mushroom bounces back!
  level.tiles.push(new Tile({ col: 8, row: 13, kind: 'brick', solid: true }));

  const shroom = new Hazard({
    x: 6 * TILE_SIZE,
    y: 13 * TILE_SIZE,
    w: TILE_SIZE,
    h: TILE_SIZE,
    kind: 'mushroom',
    vx: 80,
    gravity: 680,
    reason: 'mushroom',
    physicsItem: true,
    riseTicks: 10,
  });
  level.hazards.push(shroom);

  // While rising, hitbox is safe
  assert.equal(shroom.getHitbox().w, 0);
  for (let i = 0; i < 10; i++) shroom.update(FIXED_DT, level, null);
  assert.equal(shroom.riseTicks, 0);
  assert.ok(shroom.getHitbox().w > 0);

  // Slide right into wall at col 8 and verify it bounces left
  for (let i = 0; i < 45; i++) shroom.update(FIXED_DT, level, null);
  assert.ok(shroom.vx < 0, 'Troll mushroom should bounce off solid wall');

  // Touching active mushroom kills frog with reason 'mushroom'
  const deaths = [];
  bus.on('player:die', (e) => deaths.push(e));
  const player = new Player(shroom.x, shroom.y);
  physics.update(level, player, createMockInput(), cam, FIXED_DT);
  assert.equal(deaths.length, 1);
  assert.equal(deaths[0].reason, 'mushroom');
});

test('Mystery box Bouncing Fake Star bounces cleanly on ground', () => {
  const level = createFlatLevel();
  const star = new Hazard({
    x: 64,
    y: 12 * TILE_SIZE,
    w: TILE_SIZE,
    h: TILE_SIZE,
    kind: 'trollStar',
    vx: 80,
    vy: 120,
    gravity: 640,
    reason: 'star',
    physicsItem: true,
    riseTicks: 0,
  });

  let bouncedUp = false;
  for (let i = 0; i < 30; i++) {
    star.update(FIXED_DT, level, null);
    if (star.vy < -150) bouncedUp = true;
  }
  assert.equal(bouncedUp, true, 'Troll Star should bounce upward upon hitting floor');
});

test('Dynamic traps: patrolling saw reverses, Thwomp slams & rises, popSpike cycles, firebar rotates', () => {
  const level = createFlatLevel();

  // Patrolling saw reverses cleanly at patrolMax
  const saw = new Hazard({
    x: 110,
    y: 180,
    w: 18,
    h: 18,
    kind: 'saw',
    patrolAxis: 'x',
    patrolMin: 100,
    patrolMax: 120,
    speed: 90,
  });
  for (let i = 0; i < 20; i++) saw.update(FIXED_DT, level);
  assert.ok(saw.vx < 0, 'Saw should reverse after reaching patrolMax');

  // Thwomp slams when player walks underneath, rests, and rises back up
  const thwomp = new Hazard({
    x: 160,
    y: 48,
    w: 24,
    h: 26,
    kind: 'thwomp',
    floorY: 198,
  });
  const playerUnder = new Player(164, 180);
  thwomp.update(FIXED_DT, level, playerUnder);
  assert.equal(thwomp.thwompState, 'slam');
  for (let i = 0; i < 50; i++) thwomp.update(FIXED_DT, level, playerUnder);
  assert.ok(thwomp.thwompState === 'rest' || thwomp.thwompState === 'rise');
  for (let i = 0; i < 180; i++) thwomp.update(FIXED_DT, level, new Player(20, 180));
  assert.equal(thwomp.thwompState, 'idle');
  assert.equal(thwomp.y, 48);

  // Pop-spike cycles between hidden (safe) and out (lethal hitbox)
  const pop = new Hazard({ x: 80, y: 208, kind: 'popSpike', cycleTicks: 60, phaseOffset: 0 });
  pop.update(FIXED_DT, level);
  assert.equal(pop.popPhase, 'hidden');
  assert.equal(pop.getHitbox().w, 0);
  for (let i = 0; i < 40; i++) pop.update(FIXED_DT, level);
  assert.equal(pop.popPhase, 'out');
  assert.ok(pop.getHitbox().w > 0);

  // Rotating firebar moves its orbs and detects hits accurately
  const fb = new Hazard({ x: 100, y: 160, kind: 'firebar', armCount: 4, orbitSpeed: 3.0 });
  const orbBefore = fb.getFirebarOrbs()[3];
  for (let i = 0; i < 15; i++) fb.update(FIXED_DT, level);
  const orbAfter = fb.getFirebarOrbs()[3];
  assert.notEqual(Math.round(orbBefore.x), Math.round(orbAfter.x));
  assert.equal(fb.hitsPlayer(orbAfter), true);
  assert.equal(fb.hitsPlayer({ x: 0, y: 0, w: 10, h: 10 }), false);
});

test('PhysicsSystem handles walls, moving platform carry, corner correction, head-bonk, pit & meme death', () => {
  const bus = new EventBus();
  const physics = new PhysicsSystem(bus);
  const cam = new Camera();
  cam.configure({ worldWidth: VIRTUAL_WIDTH, worldHeight: VIRTUAL_HEIGHT, lockLeftEdge: true });
  cam.lockedMinX = 16;

  const deaths = [];
  const bonks = [];
  bus.on('player:die', (e) => deaths.push(e));
  bus.on('tile:bonk', (e) => bonks.push(e.tile));

  const level = createFlatLevel();
  // Add a right wall at col 10, row 13
  level.tiles.push(new Tile({ col: 10, row: 13, kind: 'brick', solid: true }));

  // Wall collision right & left camera edge clamp
  const pWall = new Player(10 * TILE_SIZE - 13, 13 * TILE_SIZE);
  pWall.vx = 120;
  physics.update(level, pWall, createMockInput({ moveAxis: 1 }), cam, FIXED_DT);
  assert.equal(pWall.vx, 0);
  assert.equal(pWall.x, 10 * TILE_SIZE - 13);

  // Left wall collision (vx < 0)
  pWall.x = 11 * TILE_SIZE + 1;
  pWall.vx = -120;
  physics.update(level, pWall, createMockInput({ moveAxis: -1 }), cam, FIXED_DT);
  assert.equal(pWall.vx, 0);
  assert.equal(pWall.x, 11 * TILE_SIZE);

  // Left camera lock edge clamp & reverse-turn acceleration
  pWall.x = 12;
  pWall.vx = -80;
  physics.update(level, pWall, createMockInput({ moveAxis: -1 }), cam, FIXED_DT);
  assert.equal(pWall.x, 16);

  // Right world edge clamp
  pWall.x = VIRTUAL_WIDTH;
  pWall.vx = 100;
  physics.update(level, pWall, createMockInput({ moveAxis: 1 }), cam, FIXED_DT);
  assert.equal(pWall.x, VIRTUAL_WIDTH - pWall.w);

  // Moving platform carry
  const lift = new Tile({ col: 4, row: 10, kind: 'moving', solid: true });
  lift.dx = 3;
  lift.dy = -1;
  const pLift = new Player(4 * TILE_SIZE, 10 * TILE_SIZE - 14);
  pLift.grounded = true;
  pLift.standingTile = lift;
  const startLiftX = pLift.x;
  physics.update(level, pLift, createMockInput(), cam, FIXED_DT);
  assert.ok(pLift.x >= startLiftX + 3);

  // Mario-style corner correction nudges frog past outer 2px (both left and right edges)
  const cornerLevel = {
    worldWidth: VIRTUAL_WIDTH,
    worldHeight: VIRTUAL_HEIGHT,
    tiles: [new Tile({ col: 6, row: 8, kind: 'brick', solid: true })],
    hazards: [],
    memes: [],
    goal: null,
  };
  const pCorner = new Player(6 * TILE_SIZE - 11, 9 * TILE_SIZE - 1); // overlaps left edge by 2px
  pCorner.vy = -220;
  physics.update(cornerLevel, pCorner, createMockInput(), cam, FIXED_DT);
  assert.ok(pCorner.vy < 0, 'Corner correction should preserve upward momentum');
  assert.equal(pCorner.x, 6 * TILE_SIZE - pCorner.w);

  const pCornerR = new Player(7 * TILE_SIZE - 2, 9 * TILE_SIZE - 1); // overlaps right edge by 2px
  pCornerR.vy = -220;
  physics.update(cornerLevel, pCornerR, createMockInput(), cam, FIXED_DT);
  assert.ok(pCornerR.vy < 0);
  assert.equal(pCornerR.x, 7 * TILE_SIZE);

  // Upside-down gravity hitting floor ceiling (gDir < 0, movingTowardCeiling)
  const pInv = new Player(6 * TILE_SIZE + 1, 8 * TILE_SIZE - 13);
  pInv.gravityDir = -1;
  pInv.vy = 200;
  physics.update(cornerLevel, pInv, createMockInput(), cam, FIXED_DT);
  assert.equal(pInv.vy, 0);

  // Direct center head-bonk onto a ?-block triggers onBonk
  const qTile = new Tile({ col: 8, row: 8, kind: 'question', solid: true });
  cornerLevel.tiles.push(qTile);
  const pBonk = new Player(8 * TILE_SIZE + 1, 9 * TILE_SIZE - 1);
  pBonk.vy = -220;
  physics.update(cornerLevel, pBonk, createMockInput(), cam, FIXED_DT);
  assert.equal(pBonk.vy, 0);
  assert.equal(qTile.used, true);
  assert.equal(bonks.length, 2);

  // Lethal meme kills frog with reason 'meme'
  level.memes.push(new LethalMeme({ x: 64, y: 12 * TILE_SIZE, w: 40, h: 20, lethal: true }));
  const pMeme = new Player(70, 12 * TILE_SIZE);
  physics.update(level, pMeme, createMockInput(), cam, FIXED_DT);
  assert.equal(deaths.at(-1).reason, 'meme');

  // Pit out-of-bounds kills frog with reason 'pit'
  const pPit = new Player(32, VIRTUAL_HEIGHT + 30);
  physics.update(level, pPit, createMockInput(), cam, FIXED_DT);
  assert.equal(deaths.at(-1).reason, 'pit');
});

test('Midway checkpoint mini-flag activates once on touch and emits level:checkpoint', () => {
  const bus = new EventBus();
  const physics = new PhysicsSystem(bus);
  const cam = new Camera();
  cam.configure({ worldWidth: VIRTUAL_WIDTH, worldHeight: VIRTUAL_HEIGHT });

  const hits = [];
  bus.on('level:checkpoint', ({ checkpoint }) => hits.push(checkpoint));

  const level = createFlatLevel();
  level.checkpoint = {
    x: 10 * TILE_SIZE,
    y: 12 * TILE_SIZE,
    w: TILE_SIZE,
    h: TILE_SIZE * 2,
    col: 10,
    row: 13,
    spawnX: 10 * TILE_SIZE + 1,
    spawnY: 13 * TILE_SIZE + 2,
    activated: false,
  };

  const p = new Player(10 * TILE_SIZE, 13 * TILE_SIZE);
  physics.update(level, p, createMockInput(), cam, FIXED_DT);
  assert.equal(level.checkpoint.activated, true);
  assert.equal(hits.length, 1);

  // Touching again does not re-emit
  physics.update(level, p, createMockInput(), cam, FIXED_DT);
  assert.equal(hits.length, 1);
});
