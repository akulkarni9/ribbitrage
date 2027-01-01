import { buildGrid } from './levelBuilder.js';
import { SUB_3_9_CLOUD_VAULT } from './subLevels.js';

/**
 * WORLD 3: Leap of Nope (Levels 21–30)
 * Sky / Athletic Clouds. Carryover Roasts (cap 3 FIFO + spawn safe-zone + R reset),
 * moving sky lifts, hesitation timers, and locked-camera/autoscroll pressure.
 */
export const WORLD_3_LEVELS = {
  // 3-1 (Lv 21): Your Past Haunts You
  21: {
    levelNum: 21,
    carryoverEnabled: true,
    grid: buildGrid(50, (g) => {
      g.ground(0, 7);
      g.coins(4, 6, 12, 'o');
      g.set(11, 13, 'M');
      g.set(11, 11, 'o');
      g.ground(15, 20);
      g.set(17, 12, '$');
      g.plat(19, 21, 12, 'C');
      g.plat(23, 25, 13, 'F');
      g.set(24, 11, '%'); // Floating bait right over the fake cloud!
      g.set(26, 14, 'M');
      g.ground(31, 35);
      g.set(36, 12, 'M');
      g.ground(42, 49);
      g.spawn(2, 14);
      g.goal(45, 14);
    }),
    dynamicHazards: [
      { kind: 'saw', col: 14, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 74 },
      { kind: 'rocket', col: 48, row: 12, vx: -115, minCol: 6 },
      { kind: 'trollCloud', col: 24, row: 2.3, patrolMinCol: 14, patrolMaxCol: 36, speed: 60, dropInterval: 104, payload: 'spike' },
    ],
    triggers: [
      {
        when: 'idle',
        ticks: 165,
        repeatable: true,
        cooldownTicks: 180,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', atPlayerX: true, row: 1, w: 58, h: 22, caption: 'TOO SLOW', subCaption: 'MOVE IT!', targetRow: 13.6 },
        ],
      },
      {
        when: 'doubleJump',
        count: 3,
        do: [
          { type: 'spawnSpike', atPlayerX: true, row: 1, dir: 'down', vy: 240, gravity: 450 },
        ],
      },
      {
        when: 'xPast',
        col: 31,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 33, row: 1, w: 52, h: 22, caption: 'NOPE!', targetRow: 13.6 },
        ],
      },
    ],
  },

  // 3-2: Stand Still, Get Grilled
  22: {
    levelNum: 22,
    carryoverEnabled: true,
    grid: buildGrid(54, (g) => {
      g.ground(0, 9);
      g.plat(13, 17, 14, 'B');
      g.plat(21, 26, 13, 'C');
      g.ground(30, 36);
      g.plat(40, 44, 14, 'B');
      g.ground(47, 53);
      g.spawn(2, 14);
      g.goal(50, 14);
    }),
    dynamicHazards: [
      { kind: 'popSpike', col: 33, row: 14, cycleTicks: 100, phaseOffset: 20 },
      { kind: 'rocket', col: 52, row: 11.5, vx: -120, minCol: 6 },
    ],
    triggers: [
      {
        when: 'idle',
        ticks: 95,
        repeatable: true,
        cooldownTicks: 105,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', atPlayerX: true, row: 1, w: 56, h: 22, caption: 'GRILLED!', subCaption: 'NO CAMPING', targetRow: 13.6 },
        ],
      },
    ],
  },

  // 3-3: Stepping Stone Of Shame
  23: {
    levelNum: 23,
    carryoverEnabled: true,
    carryoverSteppingStone: true,
    grid: buildGrid(54, (g) => {
      g.ground(0, 9);
      g.plat(14, 17, 14, 'B');
      g.spikes(15, 16, 13, '^');
      g.plat(22, 26, 12, 'B');
      g.plat(31, 35, 14, 'B');
      g.spikes(33, 33, 13, '^');
      g.plat(39, 42, 12, 'B');
      g.ground(46, 53);
      g.spawn(2, 14);
      g.goal(50, 14);
    }),
    dynamicHazards: [
      { kind: 'saw', col: 28, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 76 },
      { kind: 'rocket', col: 52, row: 10.5, vx: -115, minCol: 6 },
      { kind: 'trollCloud', col: 28, row: 2.2, patrolMinCol: 18, patrolMaxCol: 40, speed: 64, dropInterval: 100, payload: 'spiny' },
    ],
    triggers: [
      {
        when: 'elapsed',
        ticks: 15,
        do: [{ type: 'toast', text: 'YOUR DEATH MEMES ARE SOLID PLATFORMS!', portrait: 'smugFrog' }],
      },
    ],
  },

  // 3-4: Cloud Nine-ty Deaths
  24: {
    levelNum: 24,
    carryoverEnabled: true,
    grid: buildGrid(56, (g) => {
      g.ground(0, 8);
      g.plat(11, 13, 13, 'F');
      g.plat(11, 14, 15, 'B');
      g.plat(18, 21, 13, 'B');
      g.set(23, 11, 'K');
      g.plat(24, 26, 12, 'F');
      g.plat(25, 28, 14, 'C');
      g.plat(32, 36, 13, 'B');
      g.plat(39, 41, 12, 'F');
      g.plat(40, 44, 14, 'B');
      g.ground(48, 55);
      g.spawn(2, 14);
      g.goal(52, 14);
    }),
    dynamicHazards: [
      { kind: 'saw', col: 16, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 76 },
      { kind: 'popSpike', col: 34, row: 12, cycleTicks: 98, phaseOffset: 30 },
      { kind: 'saw', col: 38, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 80 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 33,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 36, row: 1, w: 52, h: 22, caption: 'CLOUD 90', targetRow: 11.5 },
        ],
      },
    ],
  },

  // 3-5: Elevator To Nowhere
  25: {
    levelNum: 25,
    carryoverEnabled: true,
    grid: buildGrid(58, (g) => {
      g.ground(0, 8);
      g.set(12, 14, 'M');
      g.plat(17, 20, 13, 'B');
      g.set(25, 13, 'M');
      g.plat(30, 33, 14, 'C');
      g.set(38, 13, 'M');
      g.set(44, 12, 'M');
      g.ground(49, 57);
      g.spawn(2, 14);
      g.goal(54, 14);
    }),
    dynamicHazards: [
      { kind: 'saw', col: 28, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 78 },
      { kind: 'rocket', col: 56, row: 11.5, vx: -125, minCol: 6 },
      { kind: 'trollCloud', col: 32, row: 2.2, patrolMinCol: 20, patrolMaxCol: 44, speed: 64, dropInterval: 98, payload: 'mushroom' },
    ],
    tileTags: [
      { colStart: 17, colEnd: 20, rowStart: 13, rowEnd: 13, tag: 'elevTrap' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 18,
        do: [
          { type: 'slideTiles', tag: 'elevTrap', vx: 0, vy: 45, ticks: 30 },
          { type: 'toast', text: 'GOING DOWN!', portrait: 'clown' },
        ],
      },
      {
        when: 'xPast',
        col: 48,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 51, row: 1, w: 50, h: 22, caption: 'WRONG FLOOR', targetRow: 13.5 },
        ],
      },
    ],
  },

  // 3-6: No Turning Back (SMB1 locked left edge!)
  26: {
    levelNum: 26,
    carryoverEnabled: true,
    camera: { lockLeftEdge: true },
    grid: buildGrid(60, (g) => {
      g.ground(0, 11);
      g.plat(14, 19, 14, 'C');
      g.ground(22, 29);
      g.spikes(26, 27, 14, '^');
      g.plat(32, 37, 13, 'C');
      g.ground(40, 47);
      g.plat(50, 52, 13, 'B');
      g.ground(54, 59);
      g.spawn(2, 14);
      g.goal(57, 14);
    }),
    dynamicHazards: [
      { kind: 'popSpike', col: 24, row: 14, cycleTicks: 96, phaseOffset: 0 },
      { kind: 'popSpike', col: 43, row: 14, cycleTicks: 96, phaseOffset: 48 },
      { kind: 'rocket', col: 58, row: 12, vx: -125, minCol: 6 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 41,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 44, row: 1, w: 54, h: 22, caption: 'FORWARD!', targetRow: 13.5 },
        ],
      },
    ],
  },

  // 3-7: Clutter In The Clouds
  27: {
    levelNum: 27,
    carryoverEnabled: true,
    grid: buildGrid(58, (g) => {
      g.ground(0, 8);
      g.plat(12, 15, 14, 'B');
      g.plat(19, 22, 13, 'B');
      g.plat(26, 29, 14, 'B');
      g.spikes(27, 27, 13, '^');
      g.plat(33, 37, 12, 'C');
      g.plat(41, 45, 14, 'B');
      g.ground(49, 57);
      g.spawn(2, 14);
      g.goal(54, 14);
    }),
    dynamicHazards: [
      { kind: 'saw', col: 17, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 80 },
      { kind: 'saw', col: 39, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 82 },
      { kind: 'rocket', col: 56, row: 11, vx: -125, minCol: 6 },
      { kind: 'trollCloud', col: 30, row: 2.2, patrolMinCol: 18, patrolMaxCol: 46, speed: 66, dropInterval: 96, payload: 'spiny' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 19,
        do: [
          { type: 'spawnMeme', behavior: 'zoomExpand', col: 28, row: 2, targetCol: 20, targetRow: 11.4, w: 48, h: 20, caption: 'CLUTTER!' },
        ],
      },
      {
        when: 'xPast',
        col: 40,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 43, row: 1, w: 52, h: 22, caption: 'PRESS R!', targetRow: 12.5 },
        ],
      },
    ],
  },

  // 3-8: Autoscroll Anxiety
  28: {
    levelNum: 28,
    carryoverEnabled: true,
    camera: { lockLeftEdge: true, autoscrollSpeed: 40 },
    grid: buildGrid(64, (g) => {
      g.ground(0, 14);
      g.gap(15, 17);
      g.ground(18, 28);
      g.spikes(23, 24, 14, '^');
      g.plat(31, 35, 13, 'C');
      g.ground(38, 48);
      g.pipe(43, 2);
      g.plat(51, 54, 14, 'B');
      g.ground(57, 63);
      g.spawn(2, 14);
      g.goal(60, 14);
    }),
    dynamicHazards: [
      { kind: 'popSpike', col: 20, row: 14, cycleTicks: 94, phaseOffset: 15 },
      { kind: 'popSpike', col: 41, row: 14, cycleTicks: 94, phaseOffset: 55 },
      { kind: 'saw', col: 55, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 84 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 38,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 40, row: 1, w: 50, h: 22, caption: 'HURRY!', targetRow: 13.5 },
        ],
      },
    ],
  },

  // 3-9: Sky-High Bait
  29: {
    levelNum: 29,
    carryoverEnabled: true,
    grid: buildGrid(64, (g) => {
      g.ground(0, 10);
      g.plat(13, 18, 13, 'B');
      g.pipe(15, 2, 12);
      g.plat(22, 27, 14, 'C');
      g.plat(31, 36, 13, 'B');
      g.pipe(33, 2, 12);
      g.plat(40, 44, 14, 'B');
      g.ground(48, 63);
      g.pipe(49, 2);
      g.spawn(2, 14);
      g.goal(54, 14);
    }),
    warpPipes: [
      { col: 33, row: 11, returnCol: 49, returnRow: 13, subLevel: SUB_3_9_CLOUD_VAULT },
    ],
    dynamicHazards: [
      { kind: 'saw', col: 20, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 82 },
      { kind: 'saw', col: 38, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 84 },
      { kind: 'rocket', col: 62, row: 11, vx: -130, minCol: 6 },
      { kind: 'trollCloud', col: 34, row: 2.2, patrolMinCol: 22, patrolMaxCol: 48, speed: 68, dropInterval: 92, payload: 'spike' },
    ],
    tileTags: [
      { colStart: 40, colEnd: 44, rowStart: 14, rowEnd: 14, tag: 'skyBridge' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 13,
        do: [
          { type: 'spawnMeme', behavior: 'zoomExpand', col: 20, row: 3, targetCol: 15, targetRow: 8.5, w: 50, h: 20, caption: 'FAKE PIPE' },
        ],
      },
      {
        when: 'xPast',
        col: 41,
        do: [
          { type: 'vanishTiles', tag: 'skyBridge', delayTicks: 22 },
          { type: 'playSfx', sfx: 'crumble', delayTicks: 22 },
        ],
      },
      {
        when: 'approachGoal',
        distTiles: 4,
        do: [
          { type: 'sinkGoal', popCol: 60, popRow: 14 },
          { type: 'spikyGoal', enabled: true },
        ],
      },
    ],
  },

  // 3-10 (GAUNTLET): The Stratosphere Of Splat
  30: {
    levelNum: 30,
    carryoverEnabled: true,
    camera: { lockLeftEdge: true },
    grid: buildGrid(96, (g) => {
      g.ground(0, 9);
      // Section 1: Moving lifts + crumble
      g.coins(5, 7, 12, 'o');
      g.set(13, 14, 'M');
      g.plat(18, 22, 13, 'C');
      g.coins(19, 21, 11, 'o');
      g.set(22, 11, '$');
      g.plat(26, 30, 14, 'B');
      // Section 2: Fake cloud + real lower path
      g.plat(33, 35, 12, 'F');
      g.plat(33, 37, 14, 'C');
      g.ground(41, 49);
      g.spikes(45, 46, 14, '^');
      // Section 3: Lift sprint + sky pipes
      g.set(53, 13, 'M');
      g.plat(58, 64, 14, 'B');
      g.pipe(61, 2, 13);
      g.plat(67, 72, 13, 'C');
      g.set(76, 13, 'M');
      // Section 4: Final landing + Captain Cloud-Roast mini-boss arena
      g.ground(81, 95);
      g.spawn(2, 14);
      g.goal(88, 14);
    }),
    boss: {
      name: 'CAPTAIN CLOUD-ROAST',
      style: 'sky',
      hp: 3,
      col: 87,
      row: 10,
      flying: true,
      arenaMinCol: 81,
      arenaMaxCol: 94,
      floorRow: 15,
      speed: 64,
    },
    dynamicHazards: [
      { kind: 'saw', col: 16, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 72 },
      { kind: 'popSpike', col: 43, row: 14, cycleTicks: 106, phaseOffset: 20 },
      { kind: 'saw', col: 66, row: 11, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 74 },
      { kind: 'rocket', col: 79, row: 11.5, vx: -118, minCol: 6 },
      { kind: 'trollCloud', col: 44, row: 2.2, patrolMinCol: 26, patrolMaxCol: 60, speed: 62, dropInterval: 114, payload: 'spiny' },
    ],
    triggers: [
      {
        when: 'idle',
        ticks: 150,
        repeatable: true,
        cooldownTicks: 170,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', atPlayerX: true, row: 1, w: 54, h: 22, caption: 'MOVE IT!', targetRow: 13.6 },
        ],
      },
      {
        when: 'xPast',
        col: 42,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 47, row: 1, w: 52, h: 22, caption: 'SPLAT!', targetRow: 13.5 },
        ],
      },
      {
        when: 'xPast',
        col: 59,
        do: [
          { type: 'spawnMeme', behavior: 'zoomExpand', col: 68, row: 3, targetCol: 61, targetRow: 9.5, w: 52, h: 22, caption: 'NOPE SKY' },
        ],
      },
      {
        when: 'approachGoal',
        distTiles: 4,
        do: [
          { type: 'moveGoal', deltaTiles: 4.5, speed: 180 },
          { type: 'toast', text: 'WORLD 4 AWAITS! HOPE YOU LIKE ICE!', portrait: 'smugFrog' },
        ],
      },
    ],
  },
};
