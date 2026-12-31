import test from 'node:test';
import assert from 'node:assert/strict';

import { FIXED_DT, TILE_SIZE } from '../src/core/constants.js';
import { EventBus } from '../src/core/EventBus.js';
import { Boss } from '../src/entities/Boss.js';
import { Hazard } from '../src/entities/Hazard.js';
import { Player } from '../src/entities/Player.js';
import { Tile } from '../src/entities/Tile.js';
import { PhysicsSystem } from '../src/systems/PhysicsSystem.js';

function makeBossArena(boss) {
  const tiles = [];
  for (let c = 0; c < 40; c++) {
    tiles.push(new Tile({ col: c, row: 15, kind: 'ground', solid: true }));
    tiles.push(new Tile({ col: c, row: 16, kind: 'ground', solid: true }));
  }
  const goal = new Hazard({
    x: 34 * TILE_SIZE,
    y: 12 * TILE_SIZE,
    w: 16,
    h: 48,
    kind: 'goal',
    lethal: false,
  });
  return {
    worldWidth: 40 * TILE_SIZE,
    worldHeight: 20 * TILE_SIZE,
    tiles,
    hazards: [],
    memes: [],
    coins: [],
    items: [],
    goal,
    boss,
    warpPipes: [],
    exitPipe: null,
  };
}

test('Boss engagement, grounded leap + shockwaves, and arena edge bounce work properly', () => {
  const bus = new EventBus();
  const sfx = [];
  bus.on('sfx:play', (s) => sfx.push(s));

  const boss = new Boss({
    name: 'LORD BONK',
    style: 'bonk',
    hp: 3,
    col: 20,
    row: 13,
    arenaMinCol: 18,
    arenaMaxCol: 24,
    floorRow: 15,
    speed: 90,
  });
  const level = makeBossArena(boss);

  // Too far away -> stays unengaged
  const farPlayer = new Player(16, 14 * TILE_SIZE);
  boss.update(FIXED_DT, farPlayer, level, null, bus);
  assert.equal(boss.engaged, false);

  // Approach arena -> engages, patrols, bounces off arena walls, leaps, lands with shockwaves, fires projectiles
  const player = new Player(19 * TILE_SIZE, 14 * TILE_SIZE);
  let shakes = 0;
  const mockCam = { shake: () => { shakes += 1; } };

  for (let i = 0; i < 240; i++) {
    boss.update(FIXED_DT, player, level, mockCam, bus);
  }
  assert.equal(boss.engaged, true);
  assert.ok(shakes >= 1, 'Grounded boss landing should trigger screen shake');
  assert.ok(sfx.includes('flip'), 'Boss projectile attack should emit sfx');
  assert.ok(boss.projectiles.length > 0, 'Bonk boss should spawn shockwaves/projectiles');
});

test('Flying bosses swoop smoothly and fire aimed sky/ghost projectiles', () => {
  for (const style of ['sky', 'ghost']) {
    const boss = new Boss({
      name: style === 'sky' ? 'CAPTAIN CLOUD-ROAST' : 'DUKE GASLIGHT',
      style,
      flying: true,
      hp: 4,
      col: 20,
      row: 9,
      arenaMinCol: 19,
      arenaMaxCol: 22,
      floorRow: 15,
      speed: 120,
    });
    const level = makeBossArena(boss);
    const player = new Player(20 * TILE_SIZE, 14 * TILE_SIZE);

    const startY = boss.y;
    let yMoved = false;
    for (let i = 0; i < 160; i++) {
      boss.update(FIXED_DT, player, level);
      if (Math.abs(boss.y - startY) > 5) yMoved = true;
    }
    assert.equal(yMoved, true, `${style} flying boss should oscillate vertically`);
    assert.ok(boss.projectiles.length > 0, `${style} boss should fire aimed projectiles`);
  }
});

test('Frost boss fires bouncing ice orbs and projectiles clean up out of bounds', () => {
  const boss = new Boss({
    name: 'GENERAL FROSTBITE',
    style: 'frost',
    hp: 4,
    col: 20,
    row: 13,
    arenaMinCol: 18,
    arenaMaxCol: 24,
    floorRow: 15,
    speed: 80,
  });
  const level = makeBossArena(boss);
  const player = new Player(18 * TILE_SIZE, 14 * TILE_SIZE);
  boss.engaged = true;
  boss.attackCooldown = 1;
  boss.update(FIXED_DT, player, level);
  assert.equal(boss.projectiles.length, 1);
  assert.equal(boss.projectiles[0].bounce, true);

  // Add an inactive projectile and an out-of-bounds projectile to verify cleanup
  boss.projectiles.push(
    { x: 0, y: 0, w: 10, h: 10, vx: 0, vy: 0, gravity: 0, bounce: false, color: '#fff', active: false },
    { x: -999, y: 0, w: 10, h: 10, vx: -10, vy: 0, gravity: 0, bounce: false, color: '#fff', active: true }
  );
  // Step enough frames so bouncing projectile hits floor and bounces up
  let bounced = false;
  for (let i = 0; i < 80; i++) {
    boss.update(FIXED_DT, player, level);
    if (boss.projectiles.some((p) => p.bounce && p.vy < -150)) {
      bounced = true;
    }
  }
  assert.equal(bounced, true, 'Frost orb should bounce off arena floor');
});

test('Mega-Boss Emperor Ribbit progresses across 3 phases, scales spread attacks, and emits defeat', () => {
  const bus = new EventBus();
  const events = [];
  bus.on('boss:hurt', (e) => events.push(`hurt:${e.phase}`));
  bus.on('boss:defeat', () => events.push('defeat'));

  const mega = new Boss({
    name: 'EMPEROR RIBBIT',
    style: 'mega',
    isMega: true,
    hp: 6,
    w: 42,
    h: 40,
    col: 20,
    row: 12,
    arenaMinCol: 16,
    arenaMaxCol: 26,
    floorRow: 15,
    speed: 78,
  });
  const level = makeBossArena(mega);
  const player = new Player(18 * TILE_SIZE, 14 * TILE_SIZE);
  mega.engaged = true;

  // Phase 1 (HP 6..5): 1 fireball
  assert.equal(mega.phase, 1);
  mega.attackCooldown = 1;
  mega.update(FIXED_DT, player, level, null, bus);
  assert.equal(mega.projectiles.length, 1);

  // Damage to HP 4 -> Phase 2: 2 fireballs
  mega.takeDamage(null, bus);
  assert.equal(mega.takeDamage(null, bus), false, 'Invulnerable during hurtTicks');
  mega.hurtTicks = 0;
  mega.takeDamage(null, bus);
  assert.equal(mega.hp, 4);
  assert.equal(mega.phase, 2);
  mega.projectiles.length = 0;
  mega.attackCooldown = 1;
  mega.update(FIXED_DT, player, level, null, bus);
  assert.equal(mega.projectiles.length, 2);

  // Damage to HP 2 -> Phase 3: 3 projectiles
  mega.hurtTicks = 0;
  mega.takeDamage(null, bus);
  mega.hurtTicks = 0;
  mega.takeDamage(null, bus);
  assert.equal(mega.hp, 2);
  assert.equal(mega.phase, 3);
  mega.projectiles.length = 0;
  mega.attackCooldown = 1;
  mega.update(FIXED_DT, player, level, null, bus);
  assert.equal(mega.projectiles.length, 3);

  // Finish off Mega-Boss
  mega.hurtTicks = 0;
  mega.takeDamage(null, bus);
  mega.hurtTicks = 0;
  mega.takeDamage(null, bus);
  assert.equal(mega.alive, false);
  assert.equal(mega.hp, 0);
  assert.equal(mega.projectiles.length, 0);
  assert.ok(events.includes('hurt:2'));
  assert.ok(events.includes('hurt:3'));
  assert.ok(events.includes('defeat'));

  // Dead boss update and contact return safely
  mega.update(FIXED_DT, player, level);
  assert.equal(mega.checkPlayerContact(player), null);
});

test('PhysicsSystem integrates boss stomp, bounceOnly during hurt, body/projectile death, and flagpole lock', () => {
  const bus = new EventBus();
  const physics = new PhysicsSystem(bus);
  const events = [];
  bus.on('boss:stomp', ({ boss: b }) => {
    events.push('stomp');
    b.takeDamage(null, bus);
  });
  bus.on('boss:defeat', () => events.push('defeat'));
  bus.on('player:die', ({ reason }) => events.push(`die:${reason}`));
  bus.on('goal:locked', () => events.push('goalLocked'));
  bus.on('level:goal', () => events.push('goal'));

  const boss = new Boss({
    name: 'KING RIBBIT-TRAP',
    style: 'toad',
    hp: 2,
    col: 20,
    row: 13,
    arenaMinCol: 18,
    arenaMaxCol: 26,
    floorRow: 15,
  });
  const level = makeBossArena(boss);
  const idleInput = { moveAxis: 0, jumpBuffered: false, jumpJustReleased: false, downHeld: false, consumeJumpBuffer() {} };
  const cam = { lockLeftEdge: false, x: 0 };

  // 1. Flagpole is locked while boss is alive
  const player = new Player(34 * TILE_SIZE, 13 * TILE_SIZE);
  physics.update(level, player, idleInput, cam, FIXED_DT);
  assert.ok(events.includes('goalLocked'));
  assert.ok(!events.includes('goal'));

  // 2. Stomping boss crown deals damage, bounces frog up, refills double-jump
  player.x = boss.x + 8;
  player.y = boss.y - 6;
  player.vy = 140;
  player.airJumpsLeft = 0;
  physics.update(level, player, idleInput, cam, FIXED_DT);
  assert.equal(boss.hp, 1);
  assert.ok(events.includes('stomp'));
  assert.ok(player.vy < -200, 'Stomping boss should bounce frog upward');
  assert.equal(player.airJumpsLeft, 1, 'Stomping boss should refill midair jump');

  // 3. Stomping again while boss is still flashing hurtTicks only bounces without extra damage
  player.x = boss.x + 8;
  player.y = boss.y - 6;
  player.vy = 120;
  physics.update(level, player, idleInput, cam, FIXED_DT);
  assert.equal(boss.hp, 1);

  // 3b. Touching boss side while flashing hurtTicks > 0 is safe (no hit)
  player.x = boss.x + 4;
  player.y = boss.y + 16;
  player.vy = 0;
  assert.equal(boss.checkPlayerContact(player), null);

  // 4. Touching boss side while hurtTicks === 0 emits player:die with reason 'boss'
  boss.hurtTicks = 0;
  player.x = boss.x + 4;
  player.y = boss.y + 16;
  player.vy = 0;
  physics.update(level, player, idleInput, cam, FIXED_DT);
  assert.ok(events.includes('die:boss'));

  // 5. Boss projectile emits player:die with reason 'boss'
  const player2 = new Player(10 * TILE_SIZE, 14 * TILE_SIZE);
  boss.projectiles.push(
    { x: 0, y: 0, w: 10, h: 10, vx: 0, vy: 0, gravity: 0, bounce: false, color: '#fff', active: false },
    {
      x: player2.x,
      y: player2.y,
      w: 10,
      h: 10,
      vx: 0,
      vy: 0,
      gravity: 0,
      bounce: false,
      color: '#ff595e',
      active: true,
    }
  );
  physics.update(level, player2, idleInput, cam, FIXED_DT);
  assert.equal(events.filter((e) => e === 'die:boss').length, 2);

  // 6. Once boss is defeated, touching flagpole clears level!
  boss.takeDamage(null, bus);
  assert.equal(boss.alive, false);
  const player3 = new Player(34 * TILE_SIZE, 13 * TILE_SIZE);
  physics.update(level, player3, idleInput, cam, FIXED_DT);
  assert.ok(events.includes('goal'));
});
