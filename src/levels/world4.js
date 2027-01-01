import { buildGrid } from './levelBuilder.js';

/**
 * WORLD 4: Butter-Feet Peaks (Levels 31–40)
 * Ice / Snowfield. Slippery momentum, flipping conveyors, gravity flips,
 * icicle drops, and sliding hockey memes.
 */
export const WORLD_4_LEVELS = {
  // 4-1 (Lv 31): Who Greased The Floor?
  31: {
    levelNum: 31,
    grid: buildGrid(52, (g) => {
      g.ground(0, 6, '#');
      g.ground(7, 17, 'I');
      g.coins(9, 12, 12, 'o');
      g.set(14, 12, '$'); // Greed makes you slide straight into the spikes!
      g.spikes(16, 17, 14, '^');
      g.gap(18, 20);
      g.ground(21, 34, 'I');
      g.coins(24, 27, 12, 'o');
      g.set(28, 12, '%');
      g.spikes(32, 33, 14, '^');
      g.gap(35, 37);
      g.ground(38, 45, 'I');
      g.ground(46, 51, '#');
      g.spawn(2, 14);
      g.goal(48, 14);
    }),
    dynamicHazards: [
      { kind: 'saw', col: 26, row: 13.7, patrolAxis: 'x', patrolMinCol: 23, patrolMaxCol: 30, speed: 78 },
      { kind: 'popSpike', col: 40, row: 14, cycleTicks: 98, phaseOffset: 20 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 22,
        do: [
          { type: 'spawnSpike', col: 30, row: 14, dir: 'up', vx: -145, moveTicks: 28 },
        ],
      },
      {
        when: 'xPast',
        col: 38,
        do: [
          { type: 'spawnSpike', col: 44, row: 14, dir: 'up' },
          { type: 'playSfx', sfx: 'flip' },
        ],
      },
    ],
  },

  // 4-2: Treadmill Of Doom
  32: {
    levelNum: 32,
    grid: buildGrid(56, (g) => {
      g.ground(0, 7);
      g.ground(8, 17, '>');
      g.gap(18, 20);
      g.ground(21, 31, '<');
      g.spikes(26, 26, 14, '^');
      g.gap(32, 34);
      g.ground(35, 46, '>');
      g.spikes(45, 46, 14, '^');
      g.ground(47, 55);
      g.spawn(2, 14);
      g.goal(52, 14);
    }),
    dynamicHazards: [
      { kind: 'saw', col: 19, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 78 },
      { kind: 'saw', col: 33, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 80 },
      { kind: 'popSpike', col: 40, row: 14, cycleTicks: 96, phaseOffset: 30 },
      { kind: 'trollCloud', col: 22, row: 2.3, patrolMinCol: 14, patrolMaxCol: 34, speed: 62, dropInterval: 102, payload: 'spike' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 12,
        do: [{ type: 'flipConveyors' }],
      },
      {
        when: 'xPast',
        col: 38,
        do: [{ type: 'flipConveyors' }],
      },
    ],
  },

  // 4-3 (Lv 33): Newton Took The Day Off
  33: {
    levelNum: 33,
    grid: buildGrid(50, (g) => {
      g.plat(10, 30, 2, 'I');
      g.spikes(18, 19, 3, 'v');
      g.spikes(24, 25, 3, 'v');
      g.ground(0, 5);
      g.ground(8, 13, 'I');
      g.ground(16, 21, '>');
      g.ground(27, 35, 'I');
      g.ground(38, 45, '<');
      g.ground(46, 49);
      g.spawn(2, 14);
      g.goal(46, 14);
    }),
    dynamicHazards: [
      { kind: 'saw', col: 22, row: 5.5, patrolAxis: 'y', patrolMinRow: 3.5, patrolMaxRow: 8, speed: 76 },
      { kind: 'popSpike', col: 41, row: 14, cycleTicks: 96, phaseOffset: 15 },
    ],
    initialMemes: [
      {
        behavior: 'slideBounce',
        col: 32,
        row: 13.7,
        w: 52,
        h: 20,
        vx: -80,
        targetX: 27 * 16,
        targetY: 36 * 16 - 52,
        caption: 'SLIP!',
      },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 13,
        do: [{ type: 'flipGravity', dir: -1 }],
      },
      {
        when: 'xPast',
        col: 27,
        do: [{ type: 'flipGravity', dir: 1 }],
      },
    ],
  },

  // 4-4: Sliding Meme Hockey
  34: {
    levelNum: 34,
    grid: buildGrid(58, (g) => {
      g.ground(0, 6);
      g.ground(7, 24, 'I');
      g.gap(25, 27);
      g.ground(28, 49, 'I');
      g.ground(50, 57);
      g.spawn(2, 14);
      g.goal(54, 14);
    }),
    dynamicHazards: [
      { kind: 'thwomp', col: 14, row: 5, floorRow: 13.3 },
      { kind: 'saw', col: 26, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 82 },
      { kind: 'thwomp', col: 38, row: 5, floorRow: 13.3 },
    ],
    initialMemes: [
      { behavior: 'slideBounce', col: 18, row: 13.6, w: 50, h: 22, vx: -100, targetX: 7 * 16, targetY: 24 * 16 - 50, caption: 'PUCK!' },
      { behavior: 'slideBounce', col: 34, row: 13.6, w: 52, h: 22, vx: 110, targetX: 28 * 16, targetY: 42 * 16 - 52, caption: 'SLAPSHOT!' },
      { behavior: 'slideBounce', col: 44, row: 13.6, w: 50, h: 22, vx: -120, targetX: 36 * 16, targetY: 49 * 16 - 50, caption: 'GOALIE!' },
    ],
    triggers: [],
  },

  // 4-5: Icicle Roulette
  35: {
    levelNum: 35,
    grid: buildGrid(56, (g) => {
      g.ceiling(8, 46, 'I', 2);
      g.ground(0, 55, 'I');
      g.ground(0, 5);
      g.gap(16, 18);
      g.plat(26, 28, 15, 'F');
      g.plat(26, 28, 16, 'F');
      g.gap(37, 39);
      g.ground(49, 55);
      g.spawn(2, 14);
      g.goal(52, 14);
    }),
    dynamicHazards: [
      { kind: 'saw', col: 22, row: 13.7, patrolAxis: 'x', patrolMinCol: 20, patrolMaxCol: 25, speed: 80 },
      { kind: 'popSpike', col: 34, row: 14, cycleTicks: 94, phaseOffset: 10 },
      { kind: 'popSpike', col: 44, row: 14, cycleTicks: 94, phaseOffset: 55 },
      { kind: 'trollCloud', col: 28, row: 2.3, patrolMinCol: 18, patrolMaxCol: 40, speed: 64, dropInterval: 98, payload: 'mushroom' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 9,
        do: [
          { type: 'spawnSpike', col: 11, row: 3, dir: 'down', vy: 120, gravity: 380 },
          { type: 'spawnSpike', col: 14, row: 3, dir: 'down', vy: 120, gravity: 380, delayTicks: 10 },
        ],
      },
      {
        when: 'xPast',
        col: 21,
        do: [
          { type: 'spawnSpike', col: 23, row: 3, dir: 'down', vy: 140, gravity: 400 },
          { type: 'spawnSpike', col: 30, row: 3, dir: 'down', vy: 140, gravity: 400, delayTicks: 12 },
        ],
      },
      {
        when: 'xPast',
        col: 35,
        do: [
          { type: 'spawnSpike', col: 41, row: 3, dir: 'down', vy: 150, gravity: 420 },
          { type: 'spawnSpike', col: 44, row: 3, dir: 'down', vy: 150, gravity: 420, delayTicks: 12 },
          { type: 'toast', text: 'ICICLE RAIN!', portrait: 'skull' },
        ],
      },
    ],
  },

  // 4-6: Ceiling Frog
  36: {
    levelNum: 36,
    grid: buildGrid(56, (g) => {
      g.ground(0, 10);
      g.plat(6, 46, 2, 'I');
      g.spikes(15, 16, 3, 'v');
      g.plat(23, 25, 2, '.'); // ceiling gap!
      g.spikes(32, 33, 3, 'v');
      g.plat(39, 41, 2, 'C');
      g.ground(44, 55);
      g.spawn(2, 14);
      g.goal(52, 14);
    }),
    dynamicHazards: [
      { kind: 'saw', col: 20, row: 5.5, patrolAxis: 'y', patrolMinRow: 3.5, patrolMaxRow: 8, speed: 78 },
      { kind: 'saw', col: 36, row: 5.5, patrolAxis: 'y', patrolMinRow: 3.5, patrolMaxRow: 8, speed: 82 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 6,
        do: [{ type: 'flipGravity', dir: -1 }],
      },
      {
        when: 'xPast',
        col: 45,
        do: [{ type: 'flipGravity', dir: 1 }],
      },
    ],
  },

  // 4-7: Frictionless Fakeout
  37: {
    levelNum: 37,
    grid: buildGrid(60, (g) => {
      g.ground(0, 6);
      g.ground(7, 13, 'I');
      g.gap(14, 16);
      g.ground(17, 23, '>');
      g.ground(24, 30, 'I');
      g.spikes(29, 30, 14, '^');
      g.gap(31, 33);
      g.ground(34, 41, '<');
      g.ground(42, 48, 'I');
      g.gap(49, 51);
      g.ground(52, 59);
      g.spawn(2, 14);
      g.goal(56, 14);
    }),
    dynamicHazards: [
      { kind: 'popSpike', col: 20, row: 14, cycleTicks: 92, phaseOffset: 0 },
      { kind: 'popSpike', col: 37, row: 14, cycleTicks: 92, phaseOffset: 46 },
      { kind: 'saw', col: 45, row: 13.7, patrolAxis: 'x', patrolMinCol: 42, patrolMaxCol: 47, speed: 84 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 18,
        do: [{ type: 'flipConveyors' }],
      },
      {
        when: 'xPast',
        col: 43,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 46, row: 1, w: 52, h: 22, caption: 'NO BRAKES', targetRow: 13.5 },
        ],
      },
    ],
  },

  // 4-8: Flip-Flop Frostbite
  38: {
    levelNum: 38,
    grid: buildGrid(62, (g) => {
      g.ground(0, 11, 'I');
      g.plat(9, 23, 2, 'I');
      g.spikes(16, 17, 3, 'v');
      g.ground(20, 35, 'I');
      g.spikes(27, 28, 14, '^');
      g.plat(33, 49, 2, 'I');
      g.spikes(41, 42, 3, 'v');
      g.ground(46, 61, 'I');
      g.ground(54, 61);
      g.spawn(2, 14);
      g.goal(58, 14);
    }),
    dynamicHazards: [
      { kind: 'saw', col: 21, row: 8, patrolAxis: 'y', patrolMinRow: 5, patrolMaxRow: 12, speed: 82 },
      { kind: 'saw', col: 34, row: 8, patrolAxis: 'y', patrolMinRow: 5, patrolMaxRow: 12, speed: 84 },
      { kind: 'saw', col: 48, row: 8, patrolAxis: 'y', patrolMinRow: 5, patrolMaxRow: 12, speed: 86 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 10,
        do: [{ type: 'flipGravity', dir: -1 }],
      },
      {
        when: 'xPast',
        col: 22,
        do: [{ type: 'flipGravity', dir: 1 }],
      },
      {
        when: 'xPast',
        col: 34,
        do: [
          { type: 'flipGravity', dir: -1 },
          { type: 'toast', text: 'FLIP-FLOPPING!', portrait: 'clown' },
        ],
      },
      {
        when: 'xPast',
        col: 48,
        do: [{ type: 'flipGravity', dir: 1 }],
      },
    ],
  },

  // 4-9: Avalanche Of Memes
  39: {
    levelNum: 39,
    grid: buildGrid(62, (g) => {
      g.ground(0, 61, 'I');
      g.ground(0, 5);
      g.stairs(10, 3, 1, 'I');
      g.gap(16, 18);
      g.stairs(24, 4, -1, 'I');
      g.gap(32, 34);
      g.spikes(41, 42, 14, '^');
      g.gap(48, 50);
      g.ground(54, 61);
      g.spawn(2, 14);
      g.goal(58, 14);
    }),
    dynamicHazards: [
      { kind: 'thwomp', col: 21, row: 5, floorRow: 13.3 },
      { kind: 'saw', col: 33, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 86 },
      { kind: 'saw', col: 49, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 88 },
      { kind: 'trollCloud', col: 34, row: 2.3, patrolMinCol: 22, patrolMaxCol: 46, speed: 68, dropInterval: 94, payload: 'spiny' },
    ],
    initialMemes: [
      { behavior: 'slideBounce', col: 28, row: 13.6, w: 54, h: 22, vx: -115, targetX: 19 * 16, targetY: 31 * 16 - 54, caption: 'SNOWBALL!' },
      { behavior: 'slideBounce', col: 44, row: 13.6, w: 54, h: 22, vx: -125, targetX: 35 * 16, targetY: 47 * 16 - 54, caption: 'AVALANCHE!' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 49,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 54, row: 1, w: 54, h: 22, caption: 'FROZEN!', targetRow: 13.5 },
        ],
      },
      {
        when: 'approachGoal',
        distTiles: 3.5,
        do: [
          { type: 'jukeGoal', deltaTiles: 6, speed: 230 },
          { type: 'spikyGoal', enabled: true },
        ],
      },
    ],
  },

  // 4-10 (GAUNTLET): Zero-Traction Nightmare
  40: {
    levelNum: 40,
    grid: buildGrid(102, (g) => {
      g.ground(0, 6);
      // Section 1: Butter ice + hockey meme
      g.ground(7, 23, 'I');
      g.coins(9, 11, 12, 'o');
      g.set(12, 12, '$');
      g.spikes(14, 15, 14, '^');
      g.gap(24, 26);
      // Section 2: Flipping conveyors
      g.ground(27, 40, '>');
      g.spikes(34, 34, 14, '^');
      // Section 3: Gravity flip ceiling sprint
      g.plat(39, 62, 2, 'I');
      g.spikes(47, 48, 3, 'v');
      g.spikes(55, 56, 3, 'v');
      // Section 4: Ice rink + icicles + General Frostbite mini-boss arena
      g.ground(60, 82, 'I');
      g.ceiling(64, 78, 'I', 2);
      g.gap(83, 85);
      g.ground(86, 101);
      g.spawn(2, 14);
      g.goal(97, 14);
    }),
    boss: {
      name: 'GENERAL FROSTBITE',
      style: 'frost',
      hp: 4,
      col: 92,
      row: 13,
      arenaMinCol: 86,
      arenaMaxCol: 100,
      floorRow: 15,
      speed: 82,
    },
    dynamicHazards: [
      { kind: 'popSpike', col: 11, row: 14, cycleTicks: 88, phaseOffset: 20 },
      { kind: 'saw', col: 31, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 86 },
      { kind: 'saw', col: 51, row: 5.5, patrolAxis: 'y', patrolMinRow: 3.5, patrolMaxRow: 8, speed: 86 },
      { kind: 'thwomp', col: 71, row: 5, floorRow: 13.3 },
    ],
    initialMemes: [
      { behavior: 'slideBounce', col: 20, row: 13.6, w: 52, h: 22, vx: -115, targetX: 16 * 16, targetY: 23 * 16 - 52, caption: 'SLIP!' },
      { behavior: 'slideBounce', col: 76, row: 13.6, w: 54, h: 22, vx: -125, targetX: 62 * 16, targetY: 82 * 16 - 54, caption: 'ICE BOSS' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 31,
        do: [{ type: 'flipConveyors' }],
      },
      {
        when: 'xPast',
        col: 39,
        do: [
          { type: 'flipGravity', dir: -1 },
          { type: 'toast', text: 'ZERO TRACTION CEILING RUN!', portrait: 'skull' },
        ],
      },
      {
        when: 'xPast',
        col: 61,
        do: [{ type: 'flipGravity', dir: 1 }],
      },
      {
        when: 'xPast',
        col: 66,
        do: [
          { type: 'spawnSpike', col: 69, row: 3, dir: 'down', vy: 150, gravity: 420 },
          { type: 'spawnSpike', col: 74, row: 3, dir: 'down', vy: 150, gravity: 420, delayTicks: 12 },
        ],
      },
      {
        when: 'xPast',
        col: 84,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 88, row: 1, w: 52, h: 22, caption: 'CHILL OUT', targetRow: 13.5 },
        ],
      },
    ],
  },
};
