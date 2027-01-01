import { buildGrid } from './levelBuilder.js';
import { SUB_6_10_LAVA_VAULT } from './subLevels.js';

/**
 * WORLD 6: Crispy Frog Castle (Levels 51–60)
 * Lava Castle. Fourth-wall chaos: weaponized Mario HUD (TIME, WORLD, FROG, MEMES),
 * fake retro modals, lava pits, and the Level 60 Ultimate Ribbit Rage grand remix!
 */
export const WORLD_6_LEVELS = {
  // 6-1 (Lv 51): Watch The Clock... Literally
  51: {
    levelNum: 51,
    grid: buildGrid(54, (g) => {
      g.ground(0, 53);
      g.coins(6, 8, 12, 'o');
      g.lava(11, 13);
      g.set(16, 12, '$');
      g.lava(20, 22);
      g.plat(20, 22, 12, 'C');
      g.set(21, 10, 'o');
      g.lava(33, 35);
      g.set(34, 11, '%');
      g.plat(39, 40, 13, 'B');
      g.spawn(2, 14);
      g.goal(49, 14);
    }),
    dynamicHazards: [
      { kind: 'firebar', col: 28, row: 12, armCount: 4, orbitSpeed: 2.0 },
      { kind: 'rocket', col: 50, row: 12.5, vx: -145, minCol: 6 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 13,
        do: [
          { type: 'detachHud', slot: 'time', caption: 'TIME!' },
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
        when: 'xPast',
        col: 25,
        do: [
          { type: 'detachHud', slot: 'world', caption: 'W 6-1!' },
          { type: 'spawnSpike', col: 32, row: 14, dir: 'up', vx: -155, moveTicks: 24 },
        ],
      },
      {
        when: 'xPast',
        col: 38,
        do: [{ type: 'detachHud', slot: 'frog', caption: 'FROG!' }],
      },
    ],
  },

  // 6-2: Your Deaths Fight Back
  52: {
    levelNum: 52,
    grid: buildGrid(56, (g) => {
      g.ground(0, 55);
      g.lava(12, 14);
      g.spikes(22, 23, 14, '^');
      g.lava(29, 32);
      g.plat(30, 31, 13, 'C');
      g.lava(41, 43);
      g.spawn(2, 14);
      g.goal(51, 14);
    }),
    dynamicHazards: [
      { kind: 'firebar', col: 18, row: 12, armCount: 4, orbitSpeed: 2.0 },
      { kind: 'thwomp', col: 36, row: 5, floorRow: 13.3 },
      { kind: 'firebar', col: 46, row: 12, armCount: 4, orbitSpeed: -2.1 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 8,
        do: [
          { type: 'detachHud', slot: 'frog', caption: 'DEATHS!' },
        ],
      },
      {
        when: 'xPast',
        col: 24,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 26, row: 1, w: 58, h: 24, caption: 'RIP x999', targetRow: 13.5 },
        ],
      },
      {
        when: 'xPast',
        col: 36,
        do: [
          { type: 'detachHud', slot: 'memes', caption: 'MEMES!' },
        ],
      },
    ],
  },

  // 6-3: World Title Drop
  53: {
    levelNum: 53,
    grid: buildGrid(58, (g) => {
      g.ground(0, 57);
      g.lava(11, 14);
      g.plat(12, 13, 13, 'C');
      g.lava(24, 27);
      g.plat(25, 26, 13, 'C');
      g.lava(38, 41);
      g.plat(39, 40, 12, 'C');
      g.spawn(2, 14);
      g.goal(53, 14);
    }),
    dynamicHazards: [
      { kind: 'firebar', col: 18, row: 12, armCount: 4, orbitSpeed: 2.1 },
      { kind: 'firebar', col: 33, row: 12, armCount: 4, orbitSpeed: -2.2 },
      { kind: 'rocket', col: 56, row: 11.5, vx: -145, minCol: 6 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 15,
        do: [
          { type: 'detachHud', slot: 'world', caption: 'CRISPY!' },
        ],
      },
      {
        when: 'xPast',
        col: 29,
        do: [
          { type: 'spawnMeme', behavior: 'slamDown', col: 33, row: 1, w: 56, h: 24, caption: 'TITLE', subCaption: 'DROP!', targetRow: 13.5 },
        ],
      },
      {
        when: 'xPast',
        col: 43,
        do: [
          { type: 'detachHud', slot: 'time', caption: 'TIME UP!' },
        ],
      },
    ],
  },

  // 6-4: Are You Sure? [OK]
  54: {
    levelNum: 54,
    grid: buildGrid(58, (g) => {
      g.ground(0, 57);
      g.lava(16, 18);
      g.lava(32, 34);
      g.spikes(43, 44, 14, '^');
      g.spawn(2, 14);
      g.goal(53, 14);
    }),
    dynamicHazards: [
      { kind: 'firebar', col: 24, row: 11, armCount: 4, orbitSpeed: 2.1 },
      { kind: 'thwomp', col: 38, row: 5, floorRow: 13.3 },
      { kind: 'popSpike', col: 47, row: 14, cycleTicks: 84, phaseOffset: 20 },
    ],
    initialMemes: [
      { behavior: 'slideBounce', col: 24, row: 13.6, w: 58, h: 22, vx: -105, targetX: 19 * 16, targetY: 31 * 16 - 58, caption: '[ OK ]', bgColor: '#1e3a8a', accentColor: '#93c5fd' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 8,
        do: [
          { type: 'spawnMeme', behavior: 'fakeModal', col: 11, row: 3, w: 66, h: 26, caption: 'QUIT?', subCaption: '[OK] [OK]', bgColor: '#1e3a8a', accentColor: '#93c5fd', targetRow: 13.3 },
        ],
      },
      {
        when: 'xPast',
        col: 35,
        do: [
          { type: 'spawnMeme', behavior: 'fakeModal', col: 38, row: 3, w: 66, h: 26, caption: 'ERROR 404', subCaption: 'SKILL NOT FOUND', bgColor: '#7f1d1d', accentColor: '#fca5a5', targetRow: 13.3 },
        ],
      },
      {
        when: 'xPast',
        col: 46,
        do: [
          { type: 'detachHud', slot: 'memes', caption: '[CANCEL]' },
        ],
      },
    ],
  },

  // 6-5: Lava Floor Is Also A Lie
  55: {
    levelNum: 55,
    grid: buildGrid(60, (g) => {
      g.ground(0, 9);
      g.lava(10, 49);
      g.plat(12, 16, 14, 'B');
      g.plat(20, 24, 13, 'C');
      g.plat(28, 32, 14, 'B');
      g.plat(36, 40, 13, 'C');
      g.plat(44, 47, 14, 'B');
      g.ground(50, 59);
      g.spawn(2, 14);
      g.goal(55, 14);
    }),
    dynamicHazards: [
      { kind: 'firebar', col: 18, row: 11, armCount: 4, orbitSpeed: 2.1 },
      { kind: 'firebar', col: 34, row: 11, armCount: 4, orbitSpeed: -2.2 },
      { kind: 'rocket', col: 58, row: 11, vx: -148, minCol: 6 },
    ],
    tileTags: [
      { colStart: 12, colEnd: 16, rowStart: 14, rowEnd: 14, tag: 'lavaB1' },
      { colStart: 28, colEnd: 32, rowStart: 14, rowEnd: 14, tag: 'lavaB2' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 13,
        do: [
          { type: 'vanishTiles', tag: 'lavaB1', delayTicks: 22 },
          { type: 'playSfx', sfx: 'crumble', delayTicks: 22 },
        ],
      },
      {
        when: 'xPast',
        col: 29,
        do: [
          { type: 'vanishTiles', tag: 'lavaB2', delayTicks: 22 },
          { type: 'spawnMeme', behavior: 'zoomExpand', col: 36, row: 14, targetCol: 33, targetRow: 10, w: 50, h: 20, caption: 'TOASTY!' },
        ],
      },
      {
        when: 'xPast',
        col: 46,
        do: [{ type: 'detachHud', slot: 'time', caption: 'CRISPY!' }],
      },
    ],
  },

  // 6-6: HUD Ambush (All 4 HUD slots detach!)
  56: {
    levelNum: 56,
    grid: buildGrid(64, (g) => {
      g.ground(0, 63);
      g.lava(14, 16);
      g.lava(28, 30);
      g.lava(42, 44);
      g.spikes(51, 52, 14, '^');
      g.spawn(2, 14);
      g.goal(59, 14);
    }),
    dynamicHazards: [
      { kind: 'firebar', col: 21, row: 12, armCount: 4, orbitSpeed: 2.2 },
      { kind: 'firebar', col: 36, row: 12, armCount: 4, orbitSpeed: -2.2 },
      { kind: 'thwomp', col: 48, row: 5, floorRow: 13.3 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 8,
        do: [{ type: 'detachHud', slot: 'frog', caption: 'FROG!' }],
      },
      {
        when: 'xPast',
        col: 20,
        do: [{ type: 'detachHud', slot: 'world', caption: 'WORLD 6!' }],
      },
      {
        when: 'xPast',
        col: 34,
        do: [{ type: 'detachHud', slot: 'time', caption: 'TIME!' }],
      },
      {
        when: 'xPast',
        col: 46,
        do: [{ type: 'detachHud', slot: 'memes', caption: 'MEMES!' }],
      },
    ],
  },

  // 6-7: Greatest Hits Remix
  57: {
    levelNum: 57,
    grid: buildGrid(66, (g) => {
      g.ground(0, 8);
      g.ground(9, 22, 'I');
      g.lava(23, 25);
      g.ground(26, 40);
      g.spikes(33, 34, 14, '^');
      g.lava(41, 44);
      g.plat(42, 43, 13, 'C');
      g.ground(45, 65);
      g.spawn(2, 14);
      g.goal(56, 14);
    }),
    dynamicHazards: [
      { kind: 'firebar', col: 15, row: 12, armCount: 4, orbitSpeed: 2.2 },
      { kind: 'saw', col: 42, row: 11, patrolAxis: 'y', patrolMinRow: 8.5, patrolMaxRow: 13.5, speed: 88 },
      { kind: 'rocket', col: 64, row: 11.5, vx: -150, minCol: 6 },
    ],
    initialMemes: [
      { behavior: 'booChase', col: 36, row: 8, w: 32, h: 22, speed: 86, caption: 'REMIX!', portrait: 'boo' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 26,
        do: [
          { type: 'invertControls', enabled: true },
          { type: 'toast', text: 'GREATEST HITS REMIX!', portrait: 'clown' },
        ],
      },
      {
        when: 'xPast',
        col: 44,
        do: [
          { type: 'invertControls', enabled: false },
          { type: 'detachHud', slot: 'time', caption: 'TIME!' },
        ],
      },
      {
        when: 'approachGoal',
        distTiles: 4,
        do: [
          { type: 'moveGoal', deltaTiles: 6, speed: 195 },
          { type: 'playSfx', sfx: 'flip' },
        ],
      },
    ],
  },

  // 6-8: The Game Is Cheating Now
  58: {
    levelNum: 58,
    grid: buildGrid(66, (g) => {
      g.ground(0, 14);
      g.lava(15, 36);
      g.plat(12, 39, 2, 'B');
      g.spikes(21, 22, 3, 'v');
      g.spikes(30, 31, 3, 'v');
      g.ground(37, 65);
      g.lava(49, 51);
      g.spawn(2, 14);
      g.goal(61, 14);
    }),
    dynamicHazards: [
      { kind: 'saw', col: 26, row: 5.5, patrolAxis: 'y', patrolMinRow: 3.5, patrolMaxRow: 8, speed: 88 },
      { kind: 'firebar', col: 44, row: 12, armCount: 4, orbitSpeed: 2.3 },
      { kind: 'thwomp', col: 55, row: 5, floorRow: 13.3 },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 13,
        do: [
          { type: 'flipGravity', dir: -1 },
          { type: 'toast', text: 'CEILING OVER LAVA!', portrait: 'skull' },
        ],
      },
      {
        when: 'xPast',
        col: 38,
        do: [
          { type: 'flipGravity', dir: 1 },
        ],
      },
      {
        when: 'xPast',
        col: 42,
        do: [
          { type: 'spawnMeme', behavior: 'fakeModal', col: 45, row: 3, w: 66, h: 26, caption: 'PAUSED', subCaption: '...JUST KIDDING!', bgColor: '#1e1b4b', accentColor: '#c084fc', targetRow: 13.3 },
        ],
      },
      {
        when: 'xPast',
        col: 52,
        do: [
          { type: 'detachHud', slot: 'world', caption: 'CHEATING!' },
        ],
      },
    ],
  },

  // 6-9: One Pixel From Victory
  59: {
    levelNum: 59,
    grid: buildGrid(68, (g) => {
      g.ground(0, 9);
      g.lava(10, 26);
      g.plat(12, 15, 14, 'C');
      g.plat(19, 23, 13, 'C');
      g.ground(27, 42);
      g.spikes(34, 35, 14, '^');
      g.lava(43, 46);
      g.ground(47, 67);
      g.spawn(2, 14);
      g.goal(57, 14);
    }),
    dynamicHazards: [
      { kind: 'firebar', col: 17, row: 11, armCount: 4, orbitSpeed: 2.3 },
      { kind: 'thwomp', col: 31, row: 5, floorRow: 13.3 },
      { kind: 'firebar', col: 51, row: 12, armCount: 4, orbitSpeed: -2.4 },
      { kind: 'rocket', col: 66, row: 11, vx: -155, minCol: 6 },
    ],
    initialMemes: [
      { behavior: 'booChase', col: 36, row: 8, w: 32, h: 22, speed: 90, caption: 'SO CLOSE!', portrait: 'boo' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 28,
        do: [
          { type: 'invertControls', enabled: true },
          { type: 'detachHud', slot: 'frog', caption: 'FROG!' },
        ],
      },
      {
        when: 'xPast',
        col: 42,
        do: [{ type: 'invertControls', enabled: false }],
      },
      {
        when: 'xPast',
        col: 49,
        do: [
          { type: 'playSfx', sfx: 'fakeClear' },
          { type: 'spawnMeme', behavior: 'fakeModal', col: 52, row: 3, w: 62, h: 26, caption: 'CLEAR!', subCaption: 'NOT YET!', bgColor: '#14532d', accentColor: '#ffd43b', targetRow: 13.3 },
        ],
      },
      {
        when: 'approachGoal',
        distTiles: 3.5,
        do: [
          { type: 'moveGoal', deltaTiles: 6.5, speed: 205, hop: true },
          { type: 'spikyGoal', enabled: true },
          { type: 'floatGoal', deltaTiles: 2.5, speed: 95, delayTicks: 24 },
          { type: 'detachHud', slot: 'time', caption: 'ONE PIXEL!' },
        ],
      },
    ],
  },

  // 6-10 (FINAL GAUNTLET — LEVEL 60): Ultimate Ribbit Rage
  60: {
    levelNum: 60,
    carryoverEnabled: true,
    timeLimitSec: 120,
    grid: buildGrid(116, (g) => {
      // Act 1 (World 1–2): Vanishing ground + Kaizo block + meme slam + secret vault pipe
      g.ground(0, 22);
      g.coins(5, 7, 12, 'o');
      g.set(8, 12, '$');
      g.lava(10, 12);
      g.set(11, 12, 'K');
      g.pipe(19, 2);
      // Act 2 (World 3): Crumble sky-over-lava bridge
      g.lava(23, 39);
      g.plat(25, 28, 14, 'C');
      g.coins(26, 27, 12, 'o');
      g.plat(32, 35, 13, 'C');
      g.set(34, 11, '%');
      // Act 3 (World 4): Ice + gravity flip over lava
      g.ground(40, 52, 'I');
      g.pipe(43, 2);
      g.lava(53, 69);
      g.plat(50, 72, 2, 'I');
      g.spikes(58, 59, 3, 'v');
      g.spikes(65, 66, 3, 'v');
      // Act 4 (World 5): Control flip + Boo-meme + fake clear
      g.ground(70, 88);
      g.spikes(78, 79, 14, '^');
      g.lava(89, 92);
      // Act 5 (World 6): Emperor Ribbit Mega-Boss Throne Room + battle platforms + crown flagpole
      g.ground(93, 115);
      g.plat(96, 99, 11, 'B');   // Left throne platform (above fake CLEAR! bonk)
      g.plat(102, 105, 8, 'B');  // Center high-ground perch for dive-stomps
      g.plat(108, 111, 11, 'B'); // Right throne platform
      g.spawn(2, 14);
      g.goal(106, 14);
    }),
    checkpoint: { col: 73, row: 14 },
    boss: {
      name: 'EMPEROR RIBBIT',
      style: 'mega',
      isMega: true,
      hp: 6,
      w: 42,
      h: 40,
      col: 104,
      row: 12,
      arenaMinCol: 95,
      arenaMaxCol: 114,
      floorRow: 15,
      speed: 78,
    },
    warpPipes: [
      { col: 19, row: 13, returnCol: 43, returnRow: 13, subLevel: SUB_6_10_LAVA_VAULT },
    ],
    goalConfig: {
      betrayTo: { col: 112, row: 14, sink: false, spikyBase: true, floatTiles: 2.5, toast: 'ONE LAST JUMP FOR VICTORY!' },
    },
    dynamicHazards: [
      { kind: 'thwomp', col: 16, row: 6, floorRow: 13.3 },
      { kind: 'firebar', col: 46, row: 12, armCount: 4, orbitSpeed: 2.2 },
      { kind: 'saw', col: 78, row: 11, patrolAxis: 'y', patrolMinRow: 9, patrolMaxRow: 13.5, speed: 78 },
      { kind: 'firebar', col: 84, row: 12, armCount: 4, orbitSpeed: -2.4 },
      { kind: 'rocket', col: 91, row: 11.5, vx: -158, minCol: 8 },
      { kind: 'trollCloud', col: 30, row: 2.2, patrolMinCol: 22, patrolMaxCol: 44, speed: 68, dropInterval: 94, payload: 'spiny' },
    ],
    initialMemes: [
      { behavior: 'slideBounce', col: 48, row: 13.6, w: 52, h: 22, vx: -120, targetX: 40 * 16, targetY: 52 * 16 - 52, caption: 'ICE BOSS' },
      { behavior: 'booChase', col: 82, row: 8, w: 32, h: 22, speed: 92, caption: 'FINAL BOO!', portrait: 'boo' },
    ],
    tileTags: [
      { colStart: 13, colEnd: 14, rowStart: 15, rowEnd: 16, tag: 'f1Drop' },
    ],
    triggers: [
      {
        when: 'xPast',
        col: 9,
        do: [
          { type: 'vanishTiles', tag: 'f1Drop' },
          { type: 'spawnMeme', behavior: 'slamDown', col: 17, row: 1, w: 56, h: 24, caption: 'WELCOME!', targetRow: 13.5 },
        ],
      },
      {
        when: 'doubleJump',
        count: 3,
        do: [
          { type: 'spawnSpike', atPlayerX: true, row: 2, dir: 'down', vy: 265, gravity: 500 },
        ],
      },
      {
        when: 'xPast',
        col: 28,
        do: [{ type: 'detachHud', slot: 'frog', caption: 'FROG!' }],
      },
      {
        when: 'xPast',
        col: 51,
        do: [
          { type: 'flipGravity', dir: -1 },
          { type: 'toast', text: 'GRAVITY FLIP OVER LAVA!', portrait: 'smugFrog' },
        ],
      },
      {
        when: 'xPast',
        col: 71,
        do: [
          { type: 'flipGravity', dir: 1 },
          { type: 'invertControls', enabled: true },
          { type: 'detachHud', slot: 'world', caption: 'W 6-10!' },
        ],
      },
      {
        when: 'xPast',
        col: 87,
        do: [
          { type: 'invertControls', enabled: false },
          { type: 'detachHud', slot: 'time', caption: 'TIME!' },
        ],
      },
      {
        when: 'xPast',
        col: 93,
        do: [
          { type: 'playSfx', sfx: 'fakeClear' },
          { type: 'spawnMeme', behavior: 'fakeModal', col: 95, row: 3, w: 62, h: 26, caption: 'CLEAR!', subCaption: 'ONE MORE!', bgColor: '#14532d', accentColor: '#ffd43b', targetRow: 13.3 },
          { type: 'detachHud', slot: 'memes', caption: 'FINAL HUD!' },
        ],
      },
      {
        when: 'approachGoal',
        distTiles: 4,
        do: [
          { type: 'moveGoal', deltaTiles: 6.5, speed: 210 },
          { type: 'toast', text: 'CATCH THE FINAL FLAGPOLE!', portrait: 'clown' },
        ],
      },
    ],
  },
};
