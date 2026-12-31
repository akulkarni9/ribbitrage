import { buildGrid } from './levelBuilder.js';

/**
 * Handcrafted Super Mario-style secret & troll sub-levels accessed via
 * select enterable green warp pipes (pressing S / Down on top).
 * Every sub-level includes world-appropriate traps so shortcuts must be earned!
 */

export const SUB_1_1_BONUS = {
  subTitle: '1-1 SECRET PIPE SHORTCUT',
  grid: buildGrid(36, (g) => {
    g.ceiling(0, 35, 'B', 0);
    g.ground(0, 35);
    g.coins(8, 11, 13, 'o');
    g.set(12, 13, '$'); // Sneaky Fool's Gold right inside the classic Mario 1-1 coin vault!
    g.coins(13, 16, 13, 'o');
    g.plat(10, 17, 11, '?');
    g.gap(20, 21);
    g.set(21, 12, 'K');
    g.pipe(29, 2);
    g.spawn(3, 14);
  }),
  tileTags: [
    { col: 13, row: 11, tag: 'sub1CoinA' },
    { col: 15, row: 11, tag: 'sub1CoinB' },
    { colStart: 22, colEnd: 23, rowStart: 15, rowEnd: 16, tag: 'sub1Widen' },
  ],
  exitPipe: { col: 29, row: 13 },
  triggers: [
    {
      when: 'tileBonk',
      tag: 'sub1CoinA',
      do: [
        { type: 'playSfx', sfx: 'coinFake' },
        { type: 'spawnSpike', col: 13, row: 10, dir: 'down', vy: 115, gravity: 380 },
      ],
    },
    {
      when: 'tileBonk',
      tag: 'sub1CoinB',
      do: [
        { type: 'playSfx', sfx: 'coinFake' },
        { type: 'spawnSpike', col: 15, row: 10, dir: 'down', vy: 130, gravity: 400 },
      ],
    },
    {
      when: 'xPast',
      col: 18,
      do: [
        { type: 'vanishTiles', tag: 'sub1Widen' },
        { type: 'playSfx', sfx: 'crumble' },
      ],
    },
    {
      when: 'xPast',
      col: 24,
      do: [
        { type: 'spawnSpike', col: 27, row: 1, dir: 'down', vy: 130, gravity: 390 },
      ],
    },
  ],
};

export const SUB_1_5_BASEMENT = {
  subTitle: 'PIPE DREAM BASEMENT',
  grid: buildGrid(36, (g) => {
    g.ceiling(0, 35, 'B', 0);
    g.ground(0, 9);
    g.plat(12, 16, 14, 'C');
    g.plat(18, 20, 12, 'F');
    g.plat(19, 23, 14, 'C');
    g.ground(26, 35);
    g.pipe(30, 2);
    g.spawn(3, 14);
  }),
  tileTags: [
    { colStart: 26, colEnd: 27, rowStart: 15, rowEnd: 16, tag: 'sub15Drop' },
  ],
  exitPipe: { col: 30, row: 13 },
  triggers: [
    {
      when: 'xPast',
      col: 24,
      do: [
        { type: 'vanishTiles', tag: 'sub15Drop', delayTicks: 18 },
        { type: 'spawnSpike', col: 28, row: 1, dir: 'down', vy: 135, gravity: 390 },
      ],
    },
  ],
};

export const SUB_1_10_SEWER = {
  subTitle: 'FROG SEWER SHORTCUT',
  grid: buildGrid(36, (g) => {
    g.ceiling(0, 35, 'B', 0);
    g.ground(0, 35);
    g.spikes(11, 12, 14, '^');
    g.gap(17, 18);
    g.spikes(24, 24, 14, '^');
    g.pipe(30, 2);
    g.spawn(3, 14);
  }),
  tileTags: [
    { colStart: 19, colEnd: 20, rowStart: 15, rowEnd: 16, tag: 'sub110Gap' },
  ],
  exitPipe: { col: 30, row: 13 },
  triggers: [
    {
      when: 'xPast',
      col: 15,
      do: [
        { type: 'vanishTiles', tag: 'sub110Gap' },
        { type: 'playSfx', sfx: 'crumble' },
      ],
    },
    {
      when: 'xPast',
      col: 23,
      do: [
        { type: 'spawnSpike', col: 26, row: 1, dir: 'down', vy: 150, gravity: 420 },
        { type: 'spawnSpike', col: 28, row: 1, dir: 'down', vy: 150, gravity: 420, delayTicks: 10 },
        { type: 'toast', text: 'SEWER AMBUSH!', portrait: 'skull' },
      ],
    },
  ],
};

export const SUB_2_5_MEME_VAULT = {
  subTitle: 'THE MEME VAULT (WRONG PIPE!)',
  grid: buildGrid(36, (g) => {
    g.ceiling(0, 35, 'B', 0);
    g.ground(0, 35);
    g.gap(13, 15);
    g.pipe(29, 2);
    g.spawn(3, 14);
  }),
  exitPipe: { col: 29, row: 13 },
  triggers: [
    {
      when: 'xPast',
      col: 7,
      do: [
        {
          type: 'spawnMeme',
          behavior: 'slamDown',
          col: 17,
          row: 1,
          w: 56,
          h: 24,
          caption: 'WRONG',
          subCaption: 'PIPE LOL',
          targetRow: 13.5,
        },
        { type: 'toast', text: 'SURVIVE THE VAULT FOR A SHORTCUT!', portrait: 'clown' },
      ],
    },
    {
      when: 'xPast',
      col: 21,
      do: [
        { type: 'playSfx', sfx: 'vineBoom' },
        {
          type: 'spawnMeme',
          behavior: 'zoomExpand',
          col: 33,
          row: 2,
          targetCol: 24,
          targetRow: 13.5,
          w: 54,
          h: 24,
          caption: 'NO FREE',
          subCaption: 'SHORTCUTS',
        },
      ],
    },
  ],
};

export const SUB_3_9_CLOUD_VAULT = {
  subTitle: 'SECRET CLOUD VAULT',
  grid: buildGrid(36, (g) => {
    g.ceiling(0, 35, 'B', 0);
    g.ground(0, 8);
    g.set(12, 13, 'M');
    g.plat(17, 19, 12, 'F');
    g.plat(17, 22, 14, 'C');
    g.ground(26, 35);
    g.pipe(30, 2);
    g.spawn(3, 14);
  }),
  exitPipe: { col: 30, row: 13 },
  triggers: [
    {
      when: 'idle',
      ticks: 100,
      repeatable: true,
      cooldownTicks: 120,
      do: [
        { type: 'spawnMeme', behavior: 'slamDown', atPlayerX: true, row: 1, w: 54, h: 22, caption: 'MOVE IT!', targetRow: 13.6 },
      ],
    },
    {
      when: 'xPast',
      col: 23,
      do: [
        { type: 'spawnMeme', behavior: 'slamDown', col: 26, row: 1, w: 52, h: 22, caption: 'CLOUD TRAP', targetRow: 13.5 },
      ],
    },
  ],
};

export const SUB_5_5_GHOST_BASEMENT = {
  subTitle: 'SCHRODINGER BASEMENT',
  grid: buildGrid(36, (g) => {
    g.ceiling(0, 35, 'B', 0);
    g.ground(0, 35);
    g.fill(11, 10, 12, 14, 'F');
    g.spikes(14, 14, 14, '^');
    g.gap(19, 21);
    g.pipe(29, 2);
    g.spawn(3, 14);
  }),
  initialMemes: [
    { behavior: 'booChase', col: 22, row: 8, w: 32, h: 22, speed: 78, caption: 'BOO PIPE!', portrait: 'boo' },
  ],
  exitPipe: { col: 29, row: 13 },
  triggers: [
    {
      when: 'xPast',
      col: 15,
      do: [
        { type: 'invertControls', enabled: true },
        { type: 'toast', text: 'FLIPPED IN THE BASEMENT!', portrait: 'boo' },
      ],
    },
  ],
};

export const SUB_6_10_LAVA_VAULT = {
  subTitle: 'SECRET CASTLE VAULT',
  grid: buildGrid(36, (g) => {
    g.ceiling(0, 35, 'B', 0);
    g.ground(0, 9);
    g.lava(10, 24);
    g.plat(12, 15, 14, 'B');
    g.plat(19, 22, 13, 'C');
    g.ground(25, 35);
    g.pipe(30, 2);
    g.spawn(3, 14);
  }),
  tileTags: [
    { colStart: 12, colEnd: 15, rowStart: 14, rowEnd: 14, tag: 'sub610Bridge' },
  ],
  initialMemes: [
    { behavior: 'slideBounce', col: 26, row: 11.4, w: 50, h: 20, vx: -100, targetX: 16 * 16, targetY: 29 * 16 - 50, caption: 'SECRET?!' },
  ],
  exitPipe: { col: 30, row: 13 },
  triggers: [
    {
      when: 'elapsed',
      ticks: 10,
      do: [{ type: 'toast', text: 'BOLD MOVE TESTING LEVEL 60 PIPES!', portrait: 'skull' }],
    },
    {
      when: 'xPast',
      col: 13,
      do: [
        { type: 'vanishTiles', tag: 'sub610Bridge', delayTicks: 20 },
        { type: 'playSfx', sfx: 'crumble', delayTicks: 20 },
      ],
    },
    {
      when: 'xPast',
      col: 21,
      do: [
        { type: 'detachHud', slot: 'time', caption: 'VAULT TIME!' },
      ],
    },
  ],
};
