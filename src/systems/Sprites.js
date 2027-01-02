import { getFrogSkin } from '../state/FrogSkins.js';

/**
 * Procedural pixel-art sprite matrices & tile painters.
 * Drawn directly to Canvas 2D with crisp integer pixels (zero external images).
 */

const FROG_PALETTE = {
  '.': null,
  k: '#132612', // dark outline
  g: '#43c44b', // bright frog green
  d: '#278a35', // shade green
  l: '#9ef06c', // highlight belly/brow
  w: '#ffffff', // eye white
  b: '#111111', // pupil
  r: '#ff6b6b', // blush / tongue
  y: '#ffd43b', // crown / stripe accent
};

const FROG_IDLE = [
  '....kkkk..kkkk..',
  '...kwwwwkkwwwwk.',
  '...kwwbkkwwbwwk.',
  '..kkggggggggggk.',
  '.kgggggggggggggk',
  '.kgglggggggglggk',
  '.kgrgggggggggrgk',
  '.kggkkkkkkkkkggk',
  '..kgggglglggggk.',
  '..kgglllllllggk.',
  '..kdgggggggggdk.',
  '..kddgggggggddk.',
  '.kddkdddddddKddk'.replace('K', 'k'),
  '.kkk.kk...kk.kkk',
];

const FROG_WALK = [
  '....kkkk..kkkk..',
  '...kwwwwkkwwwwk.',
  '...kwwbkkwwbwwk.',
  '..kkggggggggggk.',
  '.kgggggggggggggk',
  '.kgglggggggglggk',
  '.kgrgggggggggrgk',
  '.kggkkkkkkkkkggk',
  '..kgggglglggggk.',
  '..kgglllllllggk.',
  '.kddgggggggggdk.',
  '.kk.kdddddddgdk.',
  '....kk.....kkdk.',
  '............kkk.',
];

const FROG_JUMP = [
  '....kkkk..kkkk..',
  '...kwwwwkkwwwwk.',
  '...kwwbkkwwbwwk.',
  '..kkggggggggggk.',
  '.kgggggggggggggk',
  '.kgglggggggglggk',
  '.kgrgggggrrrrgk.',
  '.kggkkkkkkkkkggk',
  '..kgglllllllggk.',
  '.kddgggggggggddk',
  'kddk.kddddddkddk',
  'kkk..kk....kkkk.',
  '................',
  '................',
];

const FROG_DEAD = [
  '....kkkk..kkkk..',
  '...kwwwwkkwwwwk.',
  '...kwbkwkkwbkwk.',
  '..kkggggggggggk.',
  '.kgggggggggggggk',
  '.kggkkkkkkkkkggk',
  '.kggkrrrrrrrkggk',
  '..kggkrrrrrkggk.',
  '..kgglllllllggk.',
  '.kddgggggggggddk',
  '.kkk.kddddddkkk.',
  '.....kk....kk...',
  '................',
  '................',
];

const MEME_PALETTE = {
  '.': null,
  k: '#111111',
  w: '#ffffff',
  g: '#58c948',
  d: '#2c7d2c',
  r: '#ff4d4d',
  y: '#ffd43b',
  b: '#4dabf7',
  p: '#e599f7',
  s: '#d8dee9',
  o: '#ff922b',
};

const SMUG_FROG = [
  '..kkkk....kkkk..',
  '.kggggkkkkggggk.',
  'kggggggggggggggk',
  'kgkkkwwggkkkwwgk',
  'kgkbbwwggkbbwwgk',
  'kggggggggggggggk',
  'kggddddddddddggk',
  'kgggkkkkkkkkgggk',
  '.kggggggggggggk.',
  '..kkkkkkkkkkkk..',
];

const CLOWN_FACE = [
  '..rrrkkkkkkrrr..',
  '.rrrrwwwwwwrrrr.',
  '.rrwwwwwwwwwwrr.',
  '.kkwwkkwwkkwwkk.',
  '..kwwwwrrwwwwk..',
  '..kwwwrrrrwwwk..',
  '..kwwkwwwwkwwk..',
  '..kwwkkkkkkwwk..',
  '...kwwwwwwwwk...',
  '....kkkkkkkk....',
];

const SKULL_FACE = [
  '...kkkkkkkkkk...',
  '..kwwwwwwwwwwk..',
  '.kwwwwwwwwwwwwk.',
  '.kwwkkkwwkkkwwk.',
  '.kwwkkkwwkkkwwk.',
  '.kwwwwwwwwwwwwk.',
  '..kwwwwkkwwwwk..',
  '..kwwkwkwkwkwwk.',
  '...kwwwwwwwwk...',
  '....kkkkkkkk....',
];

const BOO_CHASE = [
  '...kkkkkkkkkk...',
  '..kwwwwwwwwwwk..',
  '.kwwwwwwwwwwwwk.',
  '.kwwkkwwwwkkwwk.',
  '.kwwrkwwwwrkwwk.',
  '.kwwwwwwwwwwwwk.',
  '.kwwkrrrrrrkwwk.',
  '.kwwkrwrrwrkwwk.',
  '..kwwkkkkkkwwk..',
  '...kkkkkkkkkk...',
];

const BOO_SHY = [
  '...kkkkkkkkkk...',
  '..kwwwwwwwwwwk..',
  '.kwwwwwwwwwwwwk.',
  '.kwwkkkkkkkkwwk.',
  '.kwwkwwwwwwkwwk.',
  '.kwrwwwwwwwwrwk.',
  '.kwwwwwwwwwwwwk.',
  '..kwwwwwwwwwwk..',
  '..kwwwwwwwwwwk..',
  '...kkkkkkkkkk...',
];

const MUSHROOM_PALETTE = {
  '.': null,
  k: '#1a1216',
  r: '#e63946', // classic bright red cap
  p: '#9333ea', // angry chasing purple cap
  w: '#ffffff', // spots
  c: '#fde68a', // cream stem
  b: '#111111', // eyes
  e: '#ff4d4d', // glowing red evil eyes
};

const TROLL_MUSHROOM = [
  '....kkkkkkkk....',
  '..kkrrwwwwrrkk..',
  '.krrrwwwwwwrrrk.',
  'krrwwrrrrrrwwrrk',
  'krwwwrrrrrrwwwrk',
  'krrrrrrrrrrrrrrk',
  'krrrrrrrrrrrrrrk',
  '.kkkkkkkkkkkkkk.',
  '...kcccccccck...',
  '...kccbccbcck...',
  '...kccbccbcck...',
  '...kcccccccck...',
  '....kkkkkkkk....',
];

const EVIL_MUSHROOM = [
  '....kkkkkkkk....',
  '..kkppwwwwppkk..',
  '.kpppwwwwwwpppk.',
  'kppwwppppppwwppk',
  'kpwwwppppppwwwpk',
  'kppppppppppppppk',
  'kppppppppppppppk',
  '.kkkkkkkkkkkkkk.',
  '...kcccccccck...',
  '...kccekkceck...',
  '...kcccccccck...',
  '...kcckkkkcck...',
  '....kkkkkkkk....',
];

const TROLL_STAR_PALETTE = {
  '.': null,
  k: '#3d1e00',
  y: '#ffd43b',
  l: '#fff3bf',
  o: '#f59e0b',
  b: '#111111',
};

const TROLL_STAR = [
  '......kkkk......',
  '.....kylyyk.....',
  '....kylyyyyk....',
  'kkkkylyyyyyykkkk',
  'kylyyyyyyyyyyyok',
  '.kkyyybyybyyykk.',
  '..kyyybyybyyok..',
  '..kyyyyyyyyyok..',
  '.kyyyyyyyyyyyok.',
  '.kyyyyk..kyyyok.',
  'kyyykk....kkyyok',
  'kkkk........kkkk',
];

function drawMatrix(ctx, matrix, palette, x, y, pixelSize = 1, flipX = false, flipY = false) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  for (let r = 0; r < rows; r++) {
    const rowStr = matrix[r];
    for (let c = 0; c < cols; c++) {
      const ch = rowStr[c];
      const color = palette[ch];
      if (!color) continue;
      const dx = flipX ? cols - 1 - c : c;
      const dy = flipY ? rows - 1 - r : r;
      ctx.fillStyle = color;
      ctx.fillRect(x + dx * pixelSize, y + dy * pixelSize, pixelSize, pixelSize);
    }
  }
}

function drawSkinAccessory(ctx, accessory, flipX, flipY) {
  if (!accessory) return;
  ctx.save();
  if (flipX) ctx.scale(-1, 1);
  if (flipY) ctx.scale(1, -1);

  if (accessory === 'crown') {
    ctx.fillStyle = '#ffd43b';
    ctx.fillRect(-4, -10, 8, 3);
    ctx.fillRect(-4, -12, 2, 2);
    ctx.fillRect(-1, -12, 2, 2);
    ctx.fillRect(2, -12, 2, 2);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-1, -9, 2, 1);
  } else if (accessory === 'headband') {
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-6, -4, 12, 2);
    ctx.fillRect(-9, -4, 3, 2);
    ctx.fillRect(-10, -2, 2, 2);
  } else if (accessory === 'clown') {
    // Red hair puffs + clown nose
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-8, -6, 3, 3);
    ctx.fillRect(5, -6, 3, 3);
    ctx.fillRect(-1, -3, 3, 2);
  } else if (accessory === 'beanie') {
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-4, -10, 8, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-5, -8, 10, 1);
    ctx.fillRect(-1, -12, 2, 2);
  } else if (accessory === 'halo') {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-4, -11, 8, 1);
    ctx.fillRect(-5, -10, 2, 1);
    ctx.fillRect(3, -10, 2, 1);
  } else if (accessory === 'horns') {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-5, -10, 2, 3);
    ctx.fillRect(3, -10, 2, 3);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-5, -11, 1, 1);
    ctx.fillRect(4, -11, 1, 1);
  } else if (accessory === 'shades') {
    ctx.fillStyle = '#090d16';
    ctx.fillRect(-5, -6, 5, 3);
    ctx.fillRect(1, -6, 5, 3);
    ctx.fillRect(0, -5, 1, 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-4, -5, 1, 1);
    ctx.fillRect(2, -5, 1, 1);
  }

  ctx.restore();
}

export function drawFrogSprite(ctx, player, screenX, screenY, skinId = 'classic') {
  let mat = FROG_IDLE;
  if (!player.alive) {
    mat = FROG_DEAD;
  } else if (!player.grounded) {
    mat = FROG_JUMP;
  } else if (Math.abs(player.vx) > 12 && Math.floor(player.animTimer) % 2 === 1) {
    mat = FROG_WALK;
  }

  const skin = getFrogSkin(skinId);
  const palette = skin?.palette || FROG_PALETTE;

  ctx.save();
  const cx = Math.round(screenX + player.w * 0.5);
  const cy = Math.round(screenY + player.h * 0.5);
  ctx.translate(cx, cy);
  if (!player.alive) {
    ctx.rotate(player.deathSpin);
  }
  ctx.scale(player.scaleX, player.scaleY);

  const flipX = player.facing < 0;
  const flipY = player.gravityDir < 0;
  drawMatrix(ctx, mat, palette, -8, -7, 1, flipX, flipY);
  if (skin?.accessory) {
    drawSkinAccessory(ctx, skin.accessory, flipX, flipY);
  }
  ctx.restore();
}

export function drawMemePortrait(ctx, kind, x, y, pixelSize = 2, shy = false) {
  let mat = SMUG_FROG;
  if (kind === 'clown') mat = CLOWN_FACE;
  else if (kind === 'skull') mat = SKULL_FACE;
  else if (kind === 'boo') mat = shy ? BOO_SHY : BOO_CHASE;

  drawMatrix(ctx, mat, MEME_PALETTE, Math.round(x), Math.round(y), pixelSize, false, false);
}

export function drawMysteryItem(ctx, kind, x, y) {
  if (kind === 'homingMushroom') {
    drawMatrix(ctx, EVIL_MUSHROOM, MUSHROOM_PALETTE, Math.round(x), Math.round(y + 2), 1);
  } else if (kind === 'trollStar') {
    drawMatrix(ctx, TROLL_STAR, TROLL_STAR_PALETTE, Math.round(x), Math.round(y + 2), 1);
  } else {
    drawMatrix(ctx, TROLL_MUSHROOM, MUSHROOM_PALETTE, Math.round(x), Math.round(y + 2), 1);
  }
}
