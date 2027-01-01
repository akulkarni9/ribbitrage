import { buildGrid } from './levelBuilder.js';
import { SUB_5_5_GHOST_BASEMENT } from './subLevels.js';

/**
 * WORLD 5: Croak & Dagger Manor (Levels 41–50)
 * Ghost House. Control inversions, Boo-style shy/lunging memes, fake walls,
 * teleporting flagpoles, and lethal fake "COURSE CLEAR!" banners.
 */
export const WORLD_5_LEVELS = {
  // 5-1 (Lv 41): Left Is The New Right
  41: {
    levelNum: 41,
    grid: buildGrid(54, (g) => {
      g.ground(0, 53);
      g.gap(14, 16);
      g.spikes(23, 24, 14, '^');
      g.gap(31, 33);
      g.pipe(40, 2);
      g.gap(44, 46);
      g.spawn(2, 14);
      g.goal(50, 14);
    }),
    dynamicHazards: [
      { kind: 'thwomp', col: 19, row: 5, floorRow: 13.3 },
      { kind: 'popSpike', col: 27, row: 14, cycleTicks: 92, phaseOffset: 20 },
      { kind: 'saw', col: 45, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 84 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 9,
        do: [{ type: 'invertControls', enabled: true }],
      },
      {
        when: 'xPast',
        col: 42,
        do: [{ type: 'invertControls', enabled: false }],
      },
    ],
  },

  // 5-2 (Lv 42): Don't Turn Your Back
  42: {
    levelNum: 42,
    grid: buildGrid(50, (g) => {
      g.ground(0, 49);
      g.coins(6, 8, 12, 'o');
      g.set(9, 12, '%');
      g.plat(14, 17, 15, 'F');
      g.plat(14, 17, 16, 'F');
      g.plat(15, 16, 13, 'B');
      g.set(15, 11, 'o');
      g.set(27, 12, '$');
      g.gap(32, 33);
      g.spawn(2, 14);
      g.goal(45, 14);
    }),
    dynamicHazards: [
      { kind: 'thwomp', col: 25, row: 5, floorRow: 13.3 },
      { kind: 'rocket', col: 48, row: 11.5, vx: -125, minCol: 6 },
    ],
    initialMemes: [
      { behavior: 'booChase', col: 19, row: 9, w: 32, h: 22, speed: 68, caption: 'BOO!', portrait: 'boo' },
      { behavior: 'booChase', col: 35, row: 8, w: 32, h: 22, speed: 74, caption: 'GOTCHA!', portrait: 'boo' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 23,
        do: [{ type: 'invertControls', enabled: true }],
      },
      {
        when: 'xPast',
        col: 31,
        do: [{ type: 'invertControls', enabled: false }],
      },
      {
        when: 'doubleJump',
        count: 2,
        do: [
          { type: 'spawnSpike', atPlayerX: true, row: 2, dir: 'down', vy: 240, gravity: 460 },
        ],
      },
      {
        when: 'xPast',
        col: 36,
        do: [
          { type: 'playSfx', sfx: 'fakeClear' },
          {
            type: 'spawnMeme',
            behavior: 'fakeModal',
            col: 39,
            row: 4,
            w: 62,
            h: 26,
            caption: 'CLEAR!',
            subCaption: 'JK LOL',
            bgColor: '#14532d',
            accentColor: '#ffd43b',
            targetRow: 13.3,
          },
        ],
      },
    ],
  },

  // 5-3: Walk Through Walls (Or Not)
  43: {
    levelNum: 43,
    grid: buildGrid(56, (g) => {
      g.ground(0, 55);
      // Fake vertical wall you can walk straight through!
      g.fill(13, 10, 14, 14, 'F');
      g.gap(19, 21);
      g.set(20, 12, 'K');
      // Real brick wall you must jump over
      g.fill(26, 12, 27, 14, 'B');
      // Fake ground pit disguised as floor + safe upper brick
      g.fill(32, 15, 35, 16, 'F');
      g.plat(33, 34, 12, 'B');
      // Another fake wall hiding a spike right behind it!
      g.fill(42, 10, 43, 14, 'F');
      g.spikes(45, 45, 14, '^');
      g.spawn(2, 14);
      g.goal(51, 14);
    }),
    dynamicHazards: [
      { kind: 'popSpike', col: 16, row: 14, cycleTicks: 90, phaseOffset: 10 },
      { kind: 'saw', col: 29, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 84 },
      { kind: 'thwomp', col: 38, row: 5, floorRow: 13.3 },
    ],
    triggers: [],
  },

  // 5-4: Course Clear! ...Just Kidding
  44: {
    levelNum: 44,
    grid: buildGrid(58, (g) => {
      g.ground(0, 57);
      g.gap(18, 20);
      g.gap(34, 36);
      g.spikes(45, 46, 14, '^');
      g.spawn(2, 14);
      g.goal(53, 14);
    }),
    dynamicHazards: [
      { kind: 'thwomp', col: 22, row: 5, floorRow: 13.3 },
      { kind: 'popSpike', col: 39, row: 14, cycleTicks: 90, phaseOffset: 30 },
      { kind: 'rocket', col: 56, row: 11.5, vx: -130, minCol: 6 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 10,
        do: [
          { type: 'playSfx', sfx: 'fakeClear' },
          { type: 'spawnMeme', behavior: 'fakeModal', col: 13, row: 3, w: 62, h: 26, caption: 'CLEAR!', subCaption: 'NOT YET', bgColor: '#14532d', accentColor: '#ffd43b', targetRow: 13.3 },
        ],
      },
      {
        when: 'xPast',
        col: 25,
        do: [
          { type: 'playSfx', sfx: 'fakeClear' },
          { type: 'spawnMeme', behavior: 'fakeModal', col: 28, row: 3, w: 62, h: 26, caption: 'YOU WIN!', subCaption: 'PSYCH!', bgColor: '#14532d', accentColor: '#ffd43b', targetRow: 13.3 },
        ],
      },
      {
        when: 'xPast',
        col: 40,
        do: [
          { type: 'playSfx', sfx: 'fakeClear' },
          { type: 'spawnMeme', behavior: 'fakeModal', col: 48, row: 3, w: 62, h: 26, caption: 'VICTORY!', subCaption: 'JUMP IT!', bgColor: '#14532d', accentColor: '#ffd43b', targetRow: 13.3 },
        ],
      },
    ],
  },

  // 5-5: Schrodinger's Pipe
  45: {
    levelNum: 45,
    grid: buildGrid(56, (g) => {
      g.ground(0, 55);
      g.pipe(14, 2);
      g.gap(20, 22);
      g.pipe(28, 3);
      g.gap(34, 36);
      g.pipe(42, 2);
      g.spawn(2, 14);
      g.goal(49, 14);
    }),
    warpPipes: [
      { col: 28, row: 12, returnCol: 14, returnRow: 13, subLevel: SUB_5_5_GHOST_BASEMENT },
    ],
    dynamicHazards: [
      { kind: 'saw', col: 21, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 84 },
      { kind: 'saw', col: 35, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 86 },
      { kind: 'thwomp', col: 38, row: 5, floorRow: 13.3 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 13,
        do: [
          { type: 'spawnMeme', behavior: 'zoomExpand', col: 18, row: 4, targetCol: 14, targetRow: 9.5, w: 50, h: 20, caption: 'NOPE #1' },
        ],
      },
      {
        when: 'xPast',
        col: 27,
        do: [
          { type: 'spawnMeme', behavior: 'zoomExpand', col: 32, row: 4, targetCol: 28, targetRow: 8.5, w: 50, h: 20, caption: 'NOPE #2' },
        ],
      },
      {
        when: 'approachGoal',
        distTiles: 4,
        do: [
          { type: 'teleportGoal', col: 8, row: 14 },
          { type: 'toast', text: 'THE GOAL TELEPORTED BEHIND YOU!', portrait: 'boo' },
          { type: 'playSfx', sfx: 'flip' },
        ],
      },
    ],
  },

  // 5-6: Staring Contest
  46: {
    levelNum: 46,
    grid: buildGrid(58, (g) => {
      g.ground(0, 12);
      g.plat(15, 22, 14, 'C');
      g.ground(25, 34);
      g.plat(37, 44, 14, 'C');
      g.ground(47, 57);
      g.spawn(2, 14);
      g.goal(53, 14);
    }),
    dynamicHazards: [
      { kind: 'popSpike', col: 29, row: 14, cycleTicks: 88, phaseOffset: 15 },
      { kind: 'saw', col: 36, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 86 },
      { kind: 'rocket', col: 56, row: 11, vx: -132, minCol: 6 },
    ],
    initialMemes: [
      { behavior: 'booChase', col: 17, row: 9, w: 32, h: 22, speed: 74, caption: 'STARE!', portrait: 'boo' },
      { behavior: 'booChase', col: 31, row: 8, w: 32, h: 22, speed: 78, caption: 'BLINK!', portrait: 'boo' },
      { behavior: 'booChase', col: 45, row: 9, w: 32, h: 22, speed: 82, caption: 'BOO!', portrait: 'boo' },
    ],
    triggers: [
      {
        when: 'elapsed',
        ticks: 15,
        do: [{ type: 'toast', text: 'DON\'T BLINK! FACE THE GHOSTS!', portrait: 'boo' }],
      },
    ],
  },

  // 5-7: Brain-Melt Hallway
  47: {
    levelNum: 47,
    grid: buildGrid(62, (g) => {
      g.ground(0, 12);
      g.plat(15, 21, 14, 'C');
      g.ground(24, 33);
      g.spikes(28, 29, 14, '^');
      g.plat(36, 42, 14, 'C');
      g.ground(45, 61);
      g.spikes(51, 52, 14, '^');
      g.spawn(2, 14);
      g.goal(57, 14);
    }),
    dynamicHazards: [
      { kind: 'thwomp', col: 26, row: 5, floorRow: 13.3 },
      { kind: 'saw', col: 35, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 88 },
      { kind: 'thwomp', col: 48, row: 5, floorRow: 13.3 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 10,
        do: [
          { type: 'invertControls', enabled: true },
          { type: 'toast', text: 'FLIPPED!', portrait: 'clown' },
        ],
      },
      {
        when: 'xPast',
        col: 25,
        do: [
          { type: 'invertControls', enabled: false },
          { type: 'toast', text: 'NORMAL!', portrait: 'smugFrog' },
        ],
      },
      {
        when: 'xPast',
        col: 45,
        do: [
          { type: 'invertControls', enabled: true },
          { type: 'toast', text: 'FLIPPED AGAIN!', portrait: 'skull' },
        ],
      },
    ],
  },

  // 5-8: The Haunted Flagpole
  48: {
    levelNum: 48,
    grid: buildGrid(62, (g) => {
      g.ground(0, 61);
      g.gap(13, 15);
      g.gap(28, 30);
      g.spikes(39, 40, 14, '^');
      g.gap(47, 49);
      g.spawn(2, 14);
      g.goal(23, 14);
    }),
    goalConfig: {
      // Touching the purple haunted flagpole betrays you & relocates it to col 56!
      betrayTo: { col: 56, row: 14, sink: true, spawnBoo: true, spikyBase: true, toast: 'HAUNTED FLAGPOLE! CHASE IT!' },
    },
    dynamicHazards: [
      { kind: 'saw', col: 19, row: 13.7, patrolAxis: 'x', patrolMinCol: 17, patrolMaxCol: 22, speed: 86 },
      { kind: 'thwomp', col: 34, row: 5, floorRow: 13.3 },
      { kind: 'rocket', col: 60, row: 11.5, vx: -135, minCol: 6 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 42,
        do: [
          { type: 'spawnMeme', behavior: 'booChase', col: 36, row: 8, w: 32, h: 22, speed: 85, caption: 'BEHIND U!', portrait: 'boo' },
        ],
      },
    ],
  },

  // 5-9: Trust Nothing In Here
  49: {
    levelNum: 49,
    grid: buildGrid(64, (g) => {
      g.ground(0, 63);
      g.fill(12, 10, 13, 14, 'F');
      g.fill(18, 15, 21, 16, 'F');
      g.plat(19, 20, 12, 'B');
      g.gap(29, 31);
      g.set(30, 12, 'K');
      g.plat(35, 39, 13, 'C');
      g.gap(34, 41);
      g.spikes(47, 48, 14, '^');
      g.spawn(2, 14);
      g.goal(59, 14);
    }),
    dynamicHazards: [
      { kind: 'thwomp', col: 25, row: 5, floorRow: 13.3 },
      { kind: 'saw', col: 33, row: 11.5, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 88 },
      { kind: 'popSpike', col: 51, row: 14, cycleTicks: 86, phaseOffset: 20 },
    ],
    initialMemes: [
      { behavior: 'booChase', col: 27, row: 8, w: 32, h: 22, speed: 82, caption: 'TRUST?', portrait: 'boo' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 24,
        do: [
          { type: 'invertControls', enabled: true },
          { type: 'toast', text: 'TRUST NOTHING!', portrait: 'skull' },
        ],
      },
      {
        when: 'xPast',
        col: 43,
        do: [{ type: 'invertControls', enabled: false }],
      },
      {
        when: 'xPast',
        col: 50,
        do: [
          { type: 'playSfx', sfx: 'fakeClear' },
          { type: 'spawnMeme', behavior: 'fakeModal', col: 53, row: 3, w: 62, h: 26, caption: 'CLEAR!', subCaption: 'FAKE!', bgColor: '#14532d', accentColor: '#ffd43b', targetRow: 13.3 },
        ],
      },
    ],
  },

  // 5-10 (GAUNTLET): Mansion Of Pure Gaslighting
  50: {
    levelNum: 50,
    grid: buildGrid(96, (g) => {
      g.ground(0, 95);
      // Section 1: Fake wall + fake floor
      g.coins(6, 8, 12, 'o');
      g.set(9, 12, '$');
      g.fill(11, 10, 12, 14, 'F');
      g.fill(17, 15, 20, 16, 'F');
      g.plat(18, 19, 12, 'B');
      // Section 2: Control flip + spikes
      g.gap(28, 30);
      g.spikes(37, 38, 14, '^');
      // Section 3: Crumbling hall + Boo chase
      g.gap(45, 55);
      g.plat(46, 49, 14, 'C');
      g.plat(52, 54, 13, 'C');
      // Section 4: Fake clear + elevated boss platforms + Duke Gaslight mini-boss arena
      g.pipe(64, 3);
      g.gap(69, 72);
      g.spikes(74, 75, 14, '^');
      g.plat(74, 79, 11, 'B'); // Elevated platform above the slamming fake CLEAR! bonk
      g.plat(86, 89, 11, 'B'); // Arena high platform for stomping flying Duke Gaslight
      g.spawn(2, 14);
      g.goal(84, 14);
    }),
    boss: {
      name: 'DUKE GASLIGHT',
      style: 'ghost',
      hp: 4,
      col: 84,
      row: 9,
      flying: true,
      arenaMinCol: 76,
      arenaMaxCol: 94,
      floorRow: 15,
      speed: 76,
    },
    dynamicHazards: [
      { kind: 'thwomp', col: 23, row: 5, floorRow: 13.3 },
      { kind: 'saw', col: 50, row: 11, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 14, speed: 90 },
      { kind: 'popSpike', col: 60, row: 14, cycleTicks: 84, phaseOffset: 25 },
      { kind: 'rocket', col: 72, row: 11.5, vx: -145, minCol: 6 },
    ],
    initialMemes: [
      { behavior: 'booChase', col: 42, row: 8, w: 32, h: 22, speed: 84, caption: 'BOO!', portrait: 'boo' },
      { behavior: 'booChase', col: 88, row: 5.5, w: 32, h: 22, speed: 74, caption: 'GASLIT!', portrait: 'boo' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 25,
        do: [
          { type: 'invertControls', enabled: true },
          { type: 'toast', text: 'WELCOME TO GASLIGHT MANOR!', portrait: 'clown' },
        ],
      },
      {
        when: 'xPast',
        col: 43,
        do: [{ type: 'invertControls', enabled: false }],
      },
      {
        when: 'xPast',
        col: 66,
        do: [
          { type: 'playSfx', sfx: 'fakeClear' },
          { type: 'spawnMeme', behavior: 'fakeModal', col: 73, row: 3, w: 62, h: 26, caption: 'CLEAR!', subCaption: 'NOT EVEN CLOSE', bgColor: '#14532d', accentColor: '#ffd43b', targetRow: 13.3 },
        ],
      },
      {
        when: 'approachGoal',
        distTiles: 4,
        do: [
          { type: 'moveGoal', deltaTiles: 7, speed: 190 },
          { type: 'toast', text: 'WORLD 6 CASTLE IS NEXT!', portrait: 'skull' },
        ],
      },
    ],
  },
};
