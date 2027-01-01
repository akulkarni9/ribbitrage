import { buildGrid } from './levelBuilder.js';
import { SUB_2_5_MEME_VAULT } from './subLevels.js';

/**
 * WORLD 2: Toadally Unfair Tunnels (Levels 11–20)
 * Underground Cavern. THE TWIST: Memes gain lethal hitboxes!
 */
export const WORLD_2_LEVELS = {
  // 2-1 (Lv 11): Wait, It Has A Hitbox?!
  11: {
    levelNum: 11,
    harmlessRoasts: false,
    grid: buildGrid(
      48,
      (g) => {
        g.ceiling(0, 47, 'B', 2);
        g.ground(0, 47);
        g.coins(6, 8, 15, 'o');
        g.gap(11, 13);
        g.set(19, 14, '$');
        g.set(22, 14, '?');
        g.coins(27, 29, 15, 'o');
        g.set(30, 15, '%');
        g.pipe(36, 2, 17);
        g.gap(40, 41);
        g.spawn(2, 17);
        g.goal(43, 17);
      },
      20
    ),
    tileTags: [{ col: 22, row: 14, tag: 'memeBlock' }],
    dynamicHazards: [
      { kind: 'thwomp', col: 26, row: 6, floorRow: 16.3 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 12,
        do: [
          {
            type: 'spawnMeme',
            behavior: 'slamDown',
            col: 16,
            row: 3,
            w: 58,
            h: 24,
            caption: 'HITBOX?!',
            subCaption: 'SURPRISE!',
            targetRow: 16.5,
          },
        ],
      },
      {
        when: 'doubleJump',
        count: 2,
        do: [
          {
            type: 'spawnMeme',
            behavior: 'slamDown',
            atPlayerX: true,
            row: 3,
            w: 56,
            h: 22,
            caption: 'NO CHEESING',
            targetRow: 16.5,
          },
        ],
      },
      {
        when: 'tileBonk',
        tag: 'memeBlock',
        do: [
          { type: 'playSfx', sfx: 'vineBoom' },
          {
            type: 'spawnMeme',
            behavior: 'zoomExpand',
            col: 28,
            row: 6,
            targetCol: 25,
            targetRow: 16.5,
            w: 54,
            h: 24,
            caption: 'BONK!',
            subCaption: 'GOTCHA',
          },
        ],
      },
      {
        when: 'xPast',
        col: 28,
        do: [
          {
            type: 'spawnMeme',
            behavior: 'slamDown',
            col: 32,
            row: 3,
            w: 56,
            h: 24,
            caption: 'SKILL',
            subCaption: 'ISSUE',
            targetRow: 16.5,
          },
        ],
      },
    ],
  },

  // 2-2: Bonk Block Boulevard
  12: {
    levelNum: 12,
    grid: buildGrid(54, (g) => {
      g.ceiling(0, 53, 'B', 0);
      g.ground(0, 53);
      g.set(11, 11, '?');
      g.gap(16, 18);
      g.set(24, 11, '?');
      g.set(34, 11, '?');
      g.gap(39, 41);
      g.spawn(2, 14);
      g.goal(49, 14);
    }),
    dynamicHazards: [
      { kind: 'thwomp', col: 20, row: 4, floorRow: 13.3 },
      { kind: 'popSpike', col: 29, row: 14, cycleTicks: 106, phaseOffset: 20 },
      { kind: 'saw', col: 40, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 74 },
    ],
    tileTags: [
      { col: 11, row: 11, tag: 'b1' },
      { col: 24, row: 11, tag: 'b2' },
      { col: 34, row: 11, tag: 'b3' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 10,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 12, row: 1, w: 54, h: 24, caption: 'BONK!', targetRow: 13.5 },
        ],
      },
      {
        when: 'xPast',
        col: 22,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 25, row: 1, w: 56, h: 24, caption: 'MEGA BONK', targetRow: 13.5 },
          { type: 'spawnSpike', col: 30, row: 14, dir: 'up', vx: -145, moveTicks: 26 },
        ],
      },
      {
        when: 'xPast',
        col: 32,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 35, row: 1, w: 56, h: 24, caption: 'NO COINS', targetRow: 13.5 },
        ],
      },
    ],
  },

  // 2-3: Corner Camper
  13: {
    levelNum: 13,
    grid: buildGrid(54, (g) => {
      g.ceiling(0, 53, 'B', 0);
      g.ground(0, 53);
      g.gap(14, 16);
      g.set(15, 12, 'K');
      g.plat(20, 23, 12, 'B');
      g.gap(30, 32);
      g.pipe(41, 2);
      g.spawn(2, 14);
      g.goal(49, 14);
    }),
    dynamicHazards: [
      { kind: 'saw', col: 15, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 74 },
      { kind: 'thwomp', col: 36, row: 4, floorRow: 13.3 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 8,
        do: [
          { type: 'playSfx', sfx: 'vineBoom' },
          { type: 'spawnMeme', behavior: 'zoomExpand', col: 19, row: 2, targetCol: 10, targetRow: 13.5, w: 54, h: 24, caption: 'PEEKABOO', portrait: null },
        ],
      },
      {
        when: 'xPast',
        col: 21,
        do: [
          { type: 'playSfx', sfx: 'vineBoom' },
          { type: 'spawnMeme', behavior: 'zoomExpand', col: 33, row: 2, targetCol: 25, targetRow: 13.5, w: 56, h: 24, caption: 'CAMPING!' },
        ],
      },
      {
        when: 'xPast',
        col: 34,
        do: [
          { type: 'playSfx', sfx: 'vineBoom' },
          { type: 'spawnMeme', behavior: 'zoomExpand', col: 48, row: 2, targetCol: 37, targetRow: 13.5, w: 54, h: 24, caption: 'GOTCHA!' },
        ],
      },
    ],
  },

  // 2-4: Heavy Text Energy
  14: {
    levelNum: 14,
    grid: buildGrid(56, (g) => {
      g.ceiling(0, 55, 'B', 0);
      g.ground(0, 55);
      g.gap(15, 17);
      g.gap(29, 31);
      g.gap(43, 45);
      g.spawn(2, 14);
      g.goal(51, 14);
    }),
    dynamicHazards: [
      { kind: 'thwomp', col: 13, row: 4, floorRow: 13.3 },
      { kind: 'popSpike', col: 26, row: 14, cycleTicks: 104, phaseOffset: 30 },
      { kind: 'thwomp', col: 40, row: 4, floorRow: 13.3 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 7,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 10, row: 1, w: 56, h: 24, caption: 'RATIO', targetRow: 13.5 },
        ],
      },
      {
        when: 'xPast',
        col: 19,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 22, row: 1, w: 58, h: 24, caption: 'SKILL', subCaption: 'ISSUE', targetRow: 13.5 },
        ],
      },
      {
        when: 'xPast',
        col: 33,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 36, row: 1, w: 56, h: 24, caption: 'CRINGE', targetRow: 13.5 },
        ],
      },
      {
        when: 'doubleJump',
        count: 2,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', atPlayerX: true, row: 1, w: 54, h: 22, caption: 'TOO HIGH!', targetRow: 13.5 },
        ],
      },
      {
        when: 'xPast',
        col: 45,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 47, row: 1, w: 52, h: 24, caption: 'NOPE!', targetRow: 13.5 },
        ],
      },
    ],
  },

  // 2-5: Pipe-a-Meme
  15: {
    levelNum: 15,
    grid: buildGrid(56, (g) => {
      g.ceiling(0, 55, 'B', 0);
      g.ground(0, 55);
      g.pipe(12, 2);
      g.gap(17, 19);
      g.pipe(26, 3);
      g.gap(32, 34);
      g.pipe(41, 2);
      g.spawn(2, 14);
      g.goal(51, 14);
    }),
    warpPipes: [
      { col: 12, row: 13, returnCol: 41, returnRow: 13, subLevel: SUB_2_5_MEME_VAULT },
    ],
    dynamicHazards: [
      { kind: 'saw', col: 18, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 76 },
      { kind: 'thwomp', col: 36, row: 4, floorRow: 13.3 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 8,
        do: [
          { type: 'playSfx', sfx: 'vineBoom' },
          { type: 'spawnMeme', behavior: 'zoomExpand', col: 12, row: 12, targetCol: 10, targetRow: 9.5, w: 52, h: 22, caption: 'PIPE MEME' },
        ],
      },
      {
        when: 'xPast',
        col: 21,
        do: [
          { type: 'playSfx', sfx: 'vineBoom' },
          { type: 'spawnMeme', behavior: 'zoomExpand', col: 26, row: 11, targetCol: 24, targetRow: 8.5, w: 54, h: 22, caption: 'SURPRISE!' },
        ],
      },
      {
        when: 'xPast',
        col: 36,
        do: [
          { type: 'playSfx', sfx: 'vineBoom' },
          { type: 'spawnMeme', behavior: 'slamDown', col: 45, row: 1, w: 54, h: 24, caption: 'CLOWNED', targetRow: 13.5 },
        ],
      },
    ],
  },

  // 2-6: Low Ceiling, Big Ego
  16: {
    levelNum: 16,
    grid: buildGrid(58, (g) => {
      g.ceiling(0, 57, 'B', 6);
      g.ground(0, 57);
      g.gap(16, 18);
      g.gap(33, 35);
      g.gap(47, 49);
      g.spawn(2, 14);
      g.goal(53, 14);
    }),
    dynamicHazards: [
      { kind: 'popSpike', col: 22, row: 14, cycleTicks: 100, phaseOffset: 0 },
      { kind: 'saw', col: 34, row: 11, patrolAxis: 'y', patrolMinRow: 8, patrolMaxRow: 14, speed: 78 },
      { kind: 'popSpike', col: 40, row: 14, cycleTicks: 100, phaseOffset: 50 },
    ],
    initialMemes: [
      { behavior: 'slideBounce', col: 13, row: 13.6, w: 52, h: 22, vx: -75, targetX: 7 * 16, targetY: 15 * 16 - 52, caption: 'BIG EGO' },
      { behavior: 'slideBounce', col: 28, row: 13.6, w: 54, h: 22, vx: 88, targetX: 20 * 16, targetY: 32 * 16 - 54, caption: 'DUCK? NO!' },
      { behavior: 'slideBounce', col: 42, row: 13.6, w: 54, h: 22, vx: -95, targetX: 36 * 16, targetY: 46 * 16 - 54, caption: 'MOVE IT!' },
    ],
    triggers: [],
  },

  // 2-7: Meme-Go-Round
  17: {
    levelNum: 17,
    grid: buildGrid(58, (g) => {
      g.ceiling(0, 57, 'B', 0);
      g.ground(0, 10);
      g.plat(12, 22, 14, 'C');
      g.ground(24, 30);
      g.plat(32, 44, 14, 'C');
      g.ground(46, 57);
      g.spawn(2, 14);
      g.goal(53, 14);
    }),
    dynamicHazards: [
      { kind: 'saw', col: 17, row: 11, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 78 },
      { kind: 'saw', col: 38, row: 11, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 82 },
      { kind: 'thwomp', col: 48, row: 4, floorRow: 13.3 },
    ],
    initialMemes: [
      { behavior: 'slideBounce', col: 15, row: 11.2, w: 50, h: 20, vx: 80, targetX: 11 * 16, targetY: 23 * 16 - 50, caption: 'HONK!' },
      { behavior: 'slideBounce', col: 36, row: 11.2, w: 52, h: 20, vx: -95, targetX: 31 * 16, targetY: 45 * 16 - 52, caption: 'CLOWNIN' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 46,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 49, row: 1, w: 52, h: 22, caption: 'BONK!', targetRow: 13.6 },
        ],
      },
    ],
  },

  // 2-8: Don't Look Up
  18: {
    levelNum: 18,
    grid: buildGrid(60, (g) => {
      g.ceiling(0, 59, 'B', 0);
      g.ground(0, 59);
      g.spikes(14, 15, 14, '^');
      g.gap(24, 26);
      g.spikes(35, 36, 14, '^');
      g.gap(45, 47);
      g.spawn(2, 14);
      g.goal(55, 14);
    }),
    dynamicHazards: [
      { kind: 'thwomp', col: 20, row: 4, floorRow: 13.3 },
      { kind: 'popSpike', col: 31, row: 14, cycleTicks: 98, phaseOffset: 25 },
      { kind: 'thwomp', col: 40, row: 4, floorRow: 13.3 },
    ],
    triggers: [
      {
        when: 'jumpCount',
        count: 1,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', atPlayerX: true, row: 1, w: 52, h: 22, caption: 'LOOK UP!', targetRow: 13.6 },
        ],
      },
      {
        when: 'jumpCount',
        count: 3,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', atPlayerX: true, row: 1, w: 54, h: 22, caption: 'AGAIN?!', targetRow: 13.6 },
        ],
      },
      {
        when: 'doubleJump',
        count: 1,
        do: [
          { type: 'spawnSpike', atPlayerX: true, row: 1, dir: 'down', vy: 260, gravity: 480 },
        ],
      },
      {
        when: 'xPast',
        col: 38,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 41, row: 1, w: 54, h: 22, caption: 'INCOMING!', targetRow: 13.6 },
        ],
      },
      {
        when: 'xPast',
        col: 48,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 51, row: 1, w: 52, h: 22, caption: 'LAST ONE', targetRow: 13.6 },
        ],
      },
    ],
  },

  // 2-9: Ratio Rush
  19: {
    levelNum: 19,
    grid: buildGrid(62, (g) => {
      g.ceiling(0, 61, 'B', 0);
      g.ground(0, 61);
      g.gap(13, 15);
      g.gap(27, 29);
      g.gap(41, 43);
      g.spikes(49, 50, 14, '^');
      g.spawn(2, 14);
      g.goal(57, 14);
    }),
    dynamicHazards: [
      { kind: 'saw', col: 19, row: 13.7, patrolAxis: 'x', patrolMinCol: 17, patrolMaxCol: 23, speed: 82 },
      { kind: 'thwomp', col: 38, row: 4, floorRow: 13.3 },
      { kind: 'popSpike', col: 46, row: 14, cycleTicks: 94, phaseOffset: 30 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 6,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 9, row: 1, w: 48, h: 24, caption: 'L', targetRow: 13.5 },
        ],
      },
      {
        when: 'xPast',
        col: 18,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 21, row: 1, w: 48, h: 24, caption: '+', targetRow: 13.5 },
        ],
      },
      {
        when: 'xPast',
        col: 31,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 35, row: 1, w: 56, h: 24, caption: 'RATIO', targetRow: 13.5 },
        ],
      },
      {
        when: 'xPast',
        col: 44,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 46, row: 1, w: 52, h: 24, caption: 'RIP!', targetRow: 13.5 },
          { type: 'spawnMeme', behavior: 'slamDown', col: 53, row: 1, w: 52, h: 24, caption: 'RATIOED', targetRow: 13.5, delayTicks: 20 },
          { type: 'floatGoal', deltaTiles: 2.8, speed: 100, delayTicks: 18 },
        ],
      },
    ],
  },

  // 2-10 (GAUNTLET): Underground Meme Stampede
  20: {
    levelNum: 20,
    grid: buildGrid(100, (g) => {
      g.ceiling(0, 99, 'B', 0);
      g.ground(0, 99);
      // Section 1: Slam corridor
      g.coins(5, 8, 12, 'o');
      g.set(9, 12, '$');
      g.gap(13, 15);
      g.set(22, 11, '?');
      g.coins(42, 44, 12, 'o');
      g.set(45, 12, '%');
      // Section 2: Crumble bridge + mid stable brick perch + sliding meme
      g.gap(28, 39);
      g.plat(29, 31, 14, 'C');
      g.plat(32, 33, 14, 'B');
      g.plat(35, 38, 13, 'C');
      // Section 3: Pipe gauntlet + zooming memes
      g.pipe(46, 2);
      g.spikes(51, 52, 14, '^');
      g.pipe(57, 3);
      g.gap(62, 65);
      // Section 4: Final stampede + Lord Bonk mini-boss arena
      g.spikes(73, 74, 14, '^');
      g.gap(80, 82);
      g.spawn(2, 14);
      g.goal(95, 14);
    }),
    boss: {
      name: 'LORD BONK',
      style: 'bonk',
      hp: 3,
      col: 90,
      row: 13,
      arenaMinCol: 85,
      arenaMaxCol: 98,
      floorRow: 15,
      speed: 70,
    },
    dynamicHazards: [
      { kind: 'thwomp', col: 18, row: 4, floorRow: 13.3 },
      { kind: 'saw', col: 34, row: 11.5, patrolAxis: 'y', patrolMinRow: 10, patrolMaxRow: 14.5, speed: 66 },
      { kind: 'popSpike', col: 54, row: 14, cycleTicks: 92, phaseOffset: 15 },
      { kind: 'thwomp', col: 76, row: 4, floorRow: 13.3 },
    ],
    initialMemes: [
      { behavior: 'slideBounce', col: 33, row: 9.2, w: 50, h: 20, vx: -75, targetX: 28 * 16, targetY: 40 * 16 - 50, caption: 'STAMPEDE!' },
      { behavior: 'slideBounce', col: 70, row: 13.6, w: 54, h: 22, vx: -105, targetX: 66 * 16, targetY: 79 * 16 - 54, caption: 'NO ESCAPE' },
    ],
    tileTags: [
      { col: 22, row: 11, tag: 'g2Block' },
      { colStart: 83, colEnd: 84, rowStart: 15, rowEnd: 16, tag: 'g2Drop' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 8,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 10, row: 1, w: 52, h: 24, caption: 'BONK!', targetRow: 13.5 },
        ],
      },
      {
        when: 'xPast',
        col: 17,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 20, row: 1, w: 56, h: 24, caption: 'HITBOX!', targetRow: 13.5 },
        ],
      },
      {
        when: 'tileBonk',
        tag: 'g2Block',
        do: [
          { type: 'playSfx', sfx: 'vineBoom' },
          { type: 'spawnMeme', behavior: 'zoomExpand', col: 26, row: 3, targetCol: 23, targetRow: 13.5, w: 52, h: 22, caption: 'GREEDY!' },
        ],
      },
      {
        when: 'xPast',
        col: 42,
        do: [
          { type: 'spawnMeme', behavior: 'zoomExpand', col: 54, row: 2, targetCol: 49, targetRow: 10.5, w: 52, h: 22, caption: 'AMBUSH!' },
        ],
      },
      {
        when: 'xPast',
        col: 79,
        do: [
          { type: 'vanishTiles', tag: 'g2Drop' },
          { type: 'spawnMeme', behavior: 'slamDown', col: 86, row: 1, w: 56, h: 24, caption: 'LAST BOSS', targetRow: 13.5 },
        ],
      },
    ],
  },
};
