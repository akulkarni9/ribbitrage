import { buildGrid } from './levelBuilder.js';
import { SUB_1_10_SEWER, SUB_1_1_BONUS, SUB_1_5_BASEMENT } from './subLevels.js';

/**
 * WORLD 1: Hop & Pray Hills (Levels 1–10)
 * Classic sunlit Mario overworld. Pure Level Devil traps + harmless death roasts.
 */
export const WORLD_1_LEVELS = {
  // 1-1: Totally Normal Jump
  1: {
    levelNum: 1,
    harmlessRoasts: true,
    grid: buildGrid(48, (g) => {
      g.ground(0, 47);
      g.gap(12, 13);
      g.set(6, 11, '?'); // Legit +200 coin jackpot!
      g.set(8, 11, '?'); // Classic sliding Troll Mushroom!
      g.set(14, 11, 'o');
      g.pipe(18, 2);
      g.set(22, 11, '?');
      g.set(25, 11, '$'); // Tempting Fool's Gold right after the ?-block!
      g.coins(30, 32, 12, 'o');
      g.set(33, 12, '%'); // Sneaky Coin Tax at the end of the row!
      g.pipe(36, 2);
      g.gap(38, 40);
      g.spawn(2, 14);
      g.goal(42, 14);
    }),
    warpPipes: [
      { col: 18, row: 13, returnCol: 36, returnRow: 13, subLevel: SUB_1_1_BONUS },
    ],
    dynamicHazards: [
      { kind: 'saw', col: 32, row: 13.7, patrolAxis: 'x', patrolMinCol: 30, patrolMaxCol: 34, speed: 68 },
    ],
    tileTags: [
      { col: 6, row: 11, mysteryType: 'coinBurst' },
      { col: 8, row: 11, mysteryType: 'mushroom' },
      { colStart: 14, colEnd: 15, rowStart: 15, rowEnd: 16, tag: 'trapFloor1' },
      { col: 22, row: 11, tag: 'fakeCoinBlock' },
      { colStart: 27, colEnd: 29, rowStart: 15, rowEnd: 16, tag: 'trapFloor2' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 10,
        do: [
          { type: 'vanishTiles', tag: 'trapFloor1' },
          { type: 'playSfx', sfx: 'crumble' },
        ],
      },
      {
        when: 'tileBonk',
        tag: 'fakeCoinBlock',
        do: [
          { type: 'playSfx', sfx: 'coinFake' },
          { type: 'spawnSpike', col: 22, row: 10, dir: 'down', vy: 110, gravity: 360 },
        ],
      },
      {
        when: 'xPast',
        col: 25,
        do: [
          { type: 'vanishTiles', tag: 'trapFloor2' },
          { type: 'playSfx', sfx: 'crumble' },
          // Reactive sliding spike zipping toward your landing spot!
          { type: 'spawnSpike', col: 34, row: 14, dir: 'up', vx: -135, moveTicks: 34 },
        ],
      },
      {
        when: 'approachGoal',
        distTiles: 3.5,
        do: [
          { type: 'moveGoal', deltaTiles: 3, speed: 155, hop: true },
          // 2nd-beat flagpole betrayal: tiny sliding spike darts from the base!
          { type: 'spawnSpike', col: 44, row: 14, dir: 'up', vx: -145, moveTicks: 24 },
          { type: 'playSfx', sfx: 'flip' },
        ],
      },
    ],
  },

  // 1-2: Trust The Brick
  2: {
    levelNum: 2,
    harmlessRoasts: true,
    grid: buildGrid(50, (g) => {
      g.ground(0, 10);
      g.coins(5, 7, 12, 'o');
      g.set(11, 12, 'K'); // Classic Kaizo invisible block right before the first jump!
      g.plat(12, 16, 14, 'C');
      g.coins(13, 15, 12, 'o');
      g.ground(18, 23);
      g.set(21, 12, '$'); // Bait coin on safe ground!
      g.plat(25, 29, 13, 'C');
      g.coins(26, 28, 11, 'o');
      g.plat(31, 33, 12, 'F');
      g.plat(31, 35, 14, 'C');
      g.ground(37, 49);
      g.spikes(41, 41, 14, '^');
      g.spawn(2, 14);
      g.goal(45, 14);
    }),
    dynamicHazards: [
      { kind: 'saw', col: 24, row: 12, patrolAxis: 'y', patrolMinRow: 10, patrolMaxRow: 14, speed: 62 },
      { kind: 'popSpike', col: 43, row: 14, cycleTicks: 118, phaseOffset: 20 },
      { kind: 'trollCloud', col: 20, row: 2.5, patrolMinCol: 14, patrolMaxCol: 30, speed: 52, dropInterval: 120, payload: 'spike' },
    ],
    tileTags: [
      { colStart: 38, colEnd: 39, rowStart: 15, rowEnd: 16, tag: 'endDrop' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 36,
        do: [
          { type: 'vanishTiles', tag: 'endDrop' },
          { type: 'playSfx', sfx: 'crumble' },
        ],
      },
    ],
  },

  // 1-3: Free Coin? Sure.
  3: {
    levelNum: 3,
    harmlessRoasts: true,
    grid: buildGrid(52, (g) => {
      g.ground(0, 51);
      g.gap(16, 18);
      g.gap(32, 34);
      g.set(10, 11, '?');
      g.set(12, 11, '?');
      g.coins(14, 15, 12, 'o');
      g.set(17, 11, '$'); // Free coin? Sure!
      g.set(24, 11, '?');
      g.set(26, 11, '?');
      g.coins(28, 30, 12, 'o');
      g.set(31, 12, '%');
      g.set(39, 11, '?');
      g.pipe(42, 2);
      g.spawn(2, 14);
      g.goal(47, 14);
    }),
    dynamicHazards: [
      { kind: 'saw', col: 21, row: 13.7, patrolAxis: 'x', patrolMinCol: 19, patrolMaxCol: 23, speed: 66 },
      { kind: 'popSpike', col: 36, row: 14, cycleTicks: 114, phaseOffset: 30 },
    ],
    tileTags: [
      { col: 10, row: 11, tag: 'q1' },
      { col: 12, row: 11, tag: 'q2' },
      { col: 24, row: 11, tag: 'q3' },
      { col: 26, row: 11, tag: 'q4' },
      { col: 39, row: 11, tag: 'q5' },
      { colStart: 25, colEnd: 27, rowStart: 15, rowEnd: 16, tag: 'qTrapFloor' },
    ],
    triggers: [
      {
        when: 'tileBonk',
        tag: 'q1',
        do: [
          { type: 'playSfx', sfx: 'coinFake' },
          { type: 'spawnSpike', col: 10, row: 10, dir: 'down', vy: 120, gravity: 380 },
        ],
      },
      {
        when: 'tileBonk',
        tag: 'q2',
        do: [
          { type: 'playSfx', sfx: 'coinFake' },
          { type: 'spawnSpike', col: 12, row: 10, dir: 'down', vy: 140, gravity: 400 },
        ],
      },
      {
        when: 'tileBonk',
        tag: 'q3',
        do: [
          { type: 'playSfx', sfx: 'crumble' },
          { type: 'vanishTiles', tag: 'qTrapFloor' },
        ],
      },
      {
        when: 'tileBonk',
        tag: 'q4',
        do: [
          { type: 'playSfx', sfx: 'coinFake' },
          { type: 'spawnSpike', col: 26, row: 10, dir: 'down', vy: 130, gravity: 400 },
        ],
      },
      {
        when: 'xPast',
        col: 37,
        do: [
          { type: 'spawnSpike', col: 39, row: 10, dir: 'down', vy: 120, gravity: 380 },
          { type: 'spawnSpike', col: 41, row: 14, dir: 'up', vx: -140, moveTicks: 26 },
        ],
      },
    ],
  },

  // 1-4: Mind The Gap...s
  4: {
    levelNum: 4,
    harmlessRoasts: true,
    grid: buildGrid(54, (g) => {
      g.ground(0, 53);
      g.gap(11, 12);
      g.set(12, 12, 'K'); // Invisible block mid-gap!
      g.gap(22, 23);
      g.gap(34, 35);
      g.pipe(43, 3);
      g.spawn(2, 14);
      g.goal(49, 14);
    }),
    dynamicHazards: [
      { kind: 'saw', col: 23, row: 12, patrolAxis: 'y', patrolMinRow: 10, patrolMaxRow: 14, speed: 68 },
      { kind: 'saw', col: 40, row: 13.7, patrolAxis: 'x', patrolMinCol: 39, patrolMaxCol: 42, speed: 68 },
      { kind: 'trollCloud', col: 24, row: 2.5, patrolMinCol: 16, patrolMaxCol: 34, speed: 56, dropInterval: 112, payload: 'spike' },
    ],
    tileTags: [
      { colStart: 13, colEnd: 14, rowStart: 15, rowEnd: 16, tag: 'widen1' },
      { colStart: 24, colEnd: 26, rowStart: 15, rowEnd: 16, tag: 'widen2' },
      { colStart: 36, colEnd: 38, rowStart: 15, rowEnd: 16, tag: 'widen3' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 9,
        do: [
          { type: 'vanishTiles', tag: 'widen1' },
          { type: 'playSfx', sfx: 'crumble' },
        ],
      },
      {
        when: 'xPast',
        col: 20,
        do: [
          { type: 'vanishTiles', tag: 'widen2' },
          { type: 'playSfx', sfx: 'crumble' },
        ],
      },
      {
        when: 'doubleJump',
        count: 2,
        do: [
          { type: 'spawnSpike', atPlayerX: true, row: 2, dir: 'down', vy: 220, gravity: 460 },
        ],
      },
      {
        when: 'xPast',
        col: 32,
        do: [
          { type: 'vanishTiles', tag: 'widen3' },
          { type: 'playSfx', sfx: 'crumble' },
        ],
      },
    ],
  },

  // 1-5: Pipe Dreams
  5: {
    levelNum: 5,
    harmlessRoasts: true,
    grid: buildGrid(56, (g) => {
      g.ground(0, 14);
      g.pipe(10, 2);
      g.ground(18, 28);
      g.pipe(20, 3);
      g.pipe(25, 2);
      g.ground(32, 42);
      g.pipe(34, 3);
      g.ground(46, 55);
      g.pipe(47, 2);
      g.spawn(2, 14);
      g.goal(52, 14);
    }),
    warpPipes: [
      { col: 20, row: 12, returnCol: 47, returnRow: 13, subLevel: SUB_1_5_BASEMENT },
    ],
    dynamicHazards: [
      { kind: 'saw', col: 16, row: 12, patrolAxis: 'y', patrolMinRow: 10, patrolMaxRow: 14, speed: 70 },
      { kind: 'popSpike', col: 40, row: 14, cycleTicks: 110, phaseOffset: 15 },
    ],
    tileTags: [
      { colStart: 10, colEnd: 11, rowStart: 13, rowEnd: 14, tag: 'pipe1' },
      { colStart: 25, colEnd: 26, rowStart: 13, rowEnd: 14, tag: 'pipe2' },
      { colStart: 34, colEnd: 35, rowStart: 12, rowEnd: 14, tag: 'pipe3' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 8,
        do: [
          { type: 'slideTiles', tag: 'pipe1', vx: 45, vy: 0, ticks: 26 },
          { type: 'playSfx', sfx: 'flip' },
        ],
      },
      {
        when: 'xPast',
        col: 23,
        do: [
          { type: 'vanishTiles', tag: 'pipe2' },
          { type: 'playSfx', sfx: 'crumble' },
        ],
      },
      {
        when: 'xPast',
        col: 32,
        do: [
          { type: 'slideTiles', tag: 'pipe3', vx: 70, vy: 0, ticks: 28 },
          { type: 'spawnSpike', col: 41, row: 14, dir: 'up', vx: -145, moveTicks: 30 },
        ],
      },
    ],
  },

  // 1-6: Ceiling Has Trust Issues
  6: {
    levelNum: 6,
    harmlessRoasts: true,
    grid: buildGrid(54, (g) => {
      g.ground(0, 53);
      g.plat(9, 17, 9, 'B');
      g.gap(13, 14);
      g.plat(23, 33, 9, 'B');
      g.spikes(27, 28, 14, '^');
      g.plat(38, 45, 9, 'B');
      g.gap(41, 43);
      g.spawn(2, 14);
      g.goal(49, 14);
    }),
    dynamicHazards: [
      { kind: 'popSpike', col: 20, row: 14, cycleTicks: 108, phaseOffset: 0 },
      { kind: 'saw', col: 26, row: 13.7, patrolAxis: 'x', patrolMinCol: 24, patrolMaxCol: 31, speed: 72 },
      { kind: 'popSpike', col: 36, row: 14, cycleTicks: 108, phaseOffset: 54 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 11,
        do: [
          { type: 'spawnSpike', col: 13, row: 10, dir: 'down', vy: 110, gravity: 350 },
          { type: 'spawnSpike', col: 14, row: 10, dir: 'down', vy: 110, gravity: 350 },
        ],
      },
      {
        when: 'xPast',
        col: 24,
        do: [
          { type: 'spawnSpike', col: 26, row: 10, dir: 'down', vy: 130, gravity: 380 },
          { type: 'spawnSpike', col: 29, row: 10, dir: 'down', vy: 130, gravity: 380 },
        ],
      },
      {
        when: 'doubleJump',
        count: 1,
        do: [
          { type: 'spawnSpike', atPlayerX: true, row: 2, dir: 'down', vy: 240, gravity: 460 },
        ],
      },
      {
        when: 'xPast',
        col: 39,
        do: [
          { type: 'spawnSpike', col: 41, row: 10, dir: 'down', vy: 135, gravity: 380 },
          { type: 'spawnSpike', col: 43, row: 10, dir: 'down', vy: 135, gravity: 380 },
        ],
      },
    ],
  },

  // 1-7: Stairway To Oops
  7: {
    levelNum: 7,
    harmlessRoasts: true,
    grid: buildGrid(58, (g) => {
      g.ground(0, 18);
      g.stairs(10, 4, 1, 'C');
      g.ground(22, 36);
      g.stairs(24, 4, 1, 'B');
      g.stairs(29, 4, -1, 'C');
      g.ground(40, 57);
      g.stairs(42, 4, 1, 'B');
      g.spikes(46, 47, 14, '^');
      g.spawn(2, 14);
      g.goal(53, 14);
    }),
    dynamicHazards: [
      { kind: 'saw', col: 20, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 72 },
      { kind: 'popSpike', col: 35, row: 14, cycleTicks: 106, phaseOffset: 24 },
      { kind: 'saw', col: 49, row: 13.7, patrolAxis: 'x', patrolMinCol: 48, patrolMaxCol: 51, speed: 70 },
      { kind: 'trollCloud', col: 28, row: 2.4, patrolMinCol: 18, patrolMaxCol: 38, speed: 58, dropInterval: 115, payload: 'mushroom' },
    ],
    tileTags: [
      { colStart: 24, colEnd: 27, rowStart: 11, rowEnd: 14, tag: 'stairs2' },
      { colStart: 42, colEnd: 45, rowStart: 11, rowEnd: 14, tag: 'stairs3' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 25,
        do: [
          { type: 'vanishTiles', tag: 'stairs2', delayTicks: 18 },
          { type: 'playSfx', sfx: 'crumble', delayTicks: 18 },
        ],
      },
      {
        when: 'xPast',
        col: 43,
        do: [
          { type: 'vanishTiles', tag: 'stairs3', delayTicks: 16 },
          { type: 'playSfx', sfx: 'crumble', delayTicks: 16 },
        ],
      },
    ],
  },

  // 1-8: Flagpole Cardio
  8: {
    levelNum: 8,
    harmlessRoasts: true,
    grid: buildGrid(62, (g) => {
      g.ground(0, 61);
      g.gap(13, 15);
      g.spikes(22, 23, 14, '^');
      g.gap(31, 33);
      g.pipe(41, 2);
      g.gap(47, 49);
      g.spawn(2, 14);
      g.goal(26, 14);
    }),
    dynamicHazards: [
      { kind: 'saw', col: 19, row: 13.7, patrolAxis: 'x', patrolMinCol: 17, patrolMaxCol: 21, speed: 74 },
      { kind: 'popSpike', col: 35, row: 14, cycleTicks: 102, phaseOffset: 40 },
      { kind: 'saw', col: 48, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 76 },
    ],
    tileTags: [
      { colStart: 37, colEnd: 39, rowStart: 15, rowEnd: 16, tag: 'chaseTrap' },
    ],
    triggers: [
      {
        when: 'approachGoal',
        distTiles: 4,
        do: [
          { type: 'moveGoal', deltaTiles: 18, speed: 175, hop: true },
          { type: 'spawnSpike', col: 27, row: 14, dir: 'up', vx: -155, moveTicks: 26 },
          { type: 'playSfx', sfx: 'flip' },
        ],
      },
      {
        when: 'xPast',
        col: 35,
        do: [
          { type: 'vanishTiles', tag: 'chaseTrap' },
          { type: 'playSfx', sfx: 'crumble' },
        ],
      },
      {
        when: 'xPast',
        col: 42,
        do: [
          { type: 'moveGoal', deltaTiles: 13, speed: 190, hop: true },
          { type: 'playSfx', sfx: 'flip' },
        ],
      },
      {
        when: 'xPast',
        col: 53,
        do: [
          // Ankle-breaker juke back underneath the frog!
          { type: 'jukeGoal', deltaTiles: 6, speed: 235 },
          { type: 'spikyGoal', enabled: true },
        ],
      },
    ],
  },

  // 1-9: Double-Cross Meadow
  9: {
    levelNum: 9,
    harmlessRoasts: true,
    grid: buildGrid(60, (g) => {
      g.ground(0, 59);
      g.gap(10, 12);
      g.set(11, 12, 'K');
      g.plat(14, 17, 15, 'F');
      g.plat(14, 17, 16, 'F');
      g.plat(14, 16, 12, 'C');
      g.set(23, 11, '?');
      g.pipe(28, 3);
      g.gap(32, 34);
      g.spikes(39, 40, 14, '^');
      g.gap(45, 47);
      g.spawn(2, 14);
      g.goal(51, 14);
    }),
    dynamicHazards: [
      { kind: 'popSpike', col: 20, row: 14, cycleTicks: 100, phaseOffset: 10 },
      { kind: 'saw', col: 33, row: 12, patrolAxis: 'y', patrolMinRow: 10, patrolMaxRow: 14, speed: 76 },
      { kind: 'saw', col: 42, row: 13.7, patrolAxis: 'x', patrolMinCol: 41, patrolMaxCol: 44, speed: 74 },
      { kind: 'trollCloud', col: 32, row: 2.3, patrolMinCol: 22, patrolMaxCol: 44, speed: 60, dropInterval: 108, payload: 'spiny' },
    ],
    tileTags: [
      { col: 23, row: 11, tag: 'dcBlock' },
      { colStart: 28, colEnd: 29, rowStart: 12, rowEnd: 14, tag: 'dcPipe' },
      { colStart: 48, colEnd: 49, rowStart: 15, rowEnd: 16, tag: 'dcFloor' },
    ],
    triggers: [
      {
        when: 'tileBonk',
        tag: 'dcBlock',
        do: [
          { type: 'playSfx', sfx: 'coinFake' },
          { type: 'spawnSpike', col: 23, row: 10, dir: 'down', vy: 130, gravity: 400 },
        ],
      },
      {
        when: 'xPast',
        col: 26,
        do: [
          { type: 'slideTiles', tag: 'dcPipe', vx: -55, vy: 0, ticks: 24 },
          { type: 'playSfx', sfx: 'flip' },
        ],
      },
      {
        when: 'xPast',
        col: 44,
        do: [
          { type: 'vanishTiles', tag: 'dcFloor' },
          { type: 'playSfx', sfx: 'crumble' },
        ],
      },
      {
        when: 'approachGoal',
        distTiles: 3.5,
        do: [
          { type: 'moveGoal', deltaTiles: 5, speed: 170 },
          { type: 'toast', text: 'DOUBLE-CROSSED!', portrait: 'smugFrog' },
        ],
      },
    ],
  },

  // 1-10 (GAUNTLET): The Great Frog Betrayal
  10: {
    levelNum: 10,
    harmlessRoasts: true,
    grid: buildGrid(92, (g) => {
      g.ground(0, 91);
      // Section 1: widening pit + Kaizo block + crumble run
      g.gap(11, 13);
      g.coins(6, 8, 12, 'o');
      g.set(13, 12, 'K');
      g.gap(18, 25);
      g.plat(19, 21, 13, 'C');
      g.set(20, 11, 'o');
      g.plat(23, 25, 12, 'C');
      g.set(24, 10, '$'); // Greedy double-jump bait over the gap!
      // Section 2: fake coin + ceiling spikes + secret pipe
      g.pipe(27, 2);
      g.set(31, 11, '?');
      g.coins(32, 34, 12, 'o');
      g.set(34, 12, '%');
      g.plat(35, 43, 9, 'B');
      g.spikes(38, 39, 14, '^');
      // Section 3: sliding pipe + fake ground
      g.pipe(48, 3);
      g.gap(53, 56);
      g.plat(58, 60, 15, 'F');
      g.plat(58, 60, 16, 'F');
      g.plat(58, 60, 12, 'B');
      g.pipe(62, 2);
      // Section 4: collapsing staircase + King Ribbit-Trap mini-boss arena
      g.stairs(66, 4, 1, 'C');
      g.gap(71, 74);
      g.spawn(2, 14);
      g.goal(82, 14);
    }),
    boss: {
      name: 'KING RIBBIT-TRAP',
      style: 'toad',
      hp: 3,
      col: 83,
      row: 13,
      arenaMinCol: 75,
      arenaMaxCol: 90,
      floorRow: 15,
      speed: 68,
    },
    warpPipes: [
      { col: 27, row: 13, returnCol: 62, returnRow: 13, subLevel: SUB_1_10_SEWER },
    ],
    dynamicHazards: [
      { kind: 'saw', col: 22, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 76 },
      { kind: 'saw', col: 39, row: 13.7, patrolAxis: 'x', patrolMinCol: 36, patrolMaxCol: 42, speed: 78 },
      { kind: 'popSpike', col: 51, row: 14, cycleTicks: 96, phaseOffset: 20 },
      { kind: 'thwomp', col: 64, row: 6, floorRow: 13.3 },
      { kind: 'trollCloud', col: 44, row: 2.2, patrolMinCol: 32, patrolMaxCol: 58, speed: 62, dropInterval: 104, payload: 'spike' },
    ],
    tileTags: [
      { colStart: 14, colEnd: 15, rowStart: 15, rowEnd: 16, tag: 'g1Floor' },
      { col: 31, row: 11, tag: 'g1Coin' },
      { colStart: 48, colEnd: 49, rowStart: 12, rowEnd: 14, tag: 'g1Pipe' },
      { colStart: 81, colEnd: 82, rowStart: 15, rowEnd: 16, tag: 'g1EndDrop' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 9,
        do: [
          { type: 'vanishTiles', tag: 'g1Floor' },
          { type: 'playSfx', sfx: 'crumble' },
        ],
      },
      {
        when: 'tileBonk',
        tag: 'g1Coin',
        do: [
          { type: 'playSfx', sfx: 'coinFake' },
          { type: 'spawnSpike', col: 31, row: 10, dir: 'down', vy: 140, gravity: 420 },
        ],
      },
      {
        when: 'xPast',
        col: 36,
        do: [
          { type: 'spawnSpike', col: 37, row: 10, dir: 'down', vy: 140, gravity: 400 },
          { type: 'spawnSpike', col: 41, row: 10, dir: 'down', vy: 140, gravity: 400 },
        ],
      },
      {
        when: 'xPast',
        col: 46,
        do: [
          { type: 'slideTiles', tag: 'g1Pipe', vx: 65, vy: 0, ticks: 26 },
          { type: 'playSfx', sfx: 'flip' },
        ],
      },
      {
        when: 'doubleJump',
        count: 2,
        do: [
          { type: 'spawnSpike', atPlayerX: true, row: 2, dir: 'down', vy: 250, gravity: 480 },
        ],
      },
      {
        when: 'approachGoal',
        distTiles: 4,
        do: [
          { type: 'moveGoal', deltaTiles: 6, speed: 185, hop: true },
          { type: 'spikyGoal', enabled: true },
          { type: 'floatGoal', deltaTiles: 2.5, speed: 90, delayTicks: 24 },
          { type: 'vanishTiles', tag: 'g1EndDrop' },
          { type: 'spawnSpike', col: 86, row: 14, dir: 'up', vx: -165, moveTicks: 28 },
          { type: 'playSfx', sfx: 'flip' },
        ],
      },
    ],
  },
};
