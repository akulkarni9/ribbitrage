import { STATES, TILE_SIZE, VIRTUAL_HEIGHT, VIRTUAL_WIDTH } from '../core/constants.js';
import { ACHIEVEMENTS } from '../state/Achievements.js';
import { FROG_SKINS } from '../state/FrogSkins.js';
import { drawFrogSprite, drawMemePortrait, drawMysteryItem } from './Sprites.js';

export const WORLD_THEMES = {
  1: {
    skyTop: '#5C94FC',
    skyBottom: '#8AB6FF',
    hillColor: '#3AA637',
    hillDark: '#237A25',
    cloudColor: '#FFFFFF',
    groundTop: '#38B000',
    groundBody: '#C84C0C',
    groundShade: '#8C2F00',
    brick: '#C84C0C',
    brickDark: '#7C2900',
    brickLight: '#F4A261',
  },
  2: {
    skyTop: '#0E1324',
    skyBottom: '#1B2542',
    hillColor: '#1E3A5F',
    hillDark: '#13243B',
    cloudColor: '#2B3A67',
    groundTop: '#3B82A6',
    groundBody: '#22577A',
    groundShade: '#15344A',
    brick: '#2A6F97',
    brickDark: '#163D57',
    brickLight: '#61A5C2',
  },
  3: {
    skyTop: '#48A9FF',
    skyBottom: '#B8E4FF',
    hillColor: '#FFFFFF',
    hillDark: '#D5ECFA',
    cloudColor: '#FFFFFF',
    groundTop: '#FF70A6',
    groundBody: '#E05780',
    groundShade: '#9D2D53',
    brick: '#F4A261',
    brickDark: '#B8621B',
    brickLight: '#FFD6A5',
  },
  4: {
    skyTop: '#7EC8E3',
    skyBottom: '#DDF3FF',
    hillColor: '#B8E0F0',
    hillDark: '#86BFD6',
    cloudColor: '#FFFFFF',
    groundTop: '#E9FAFF',
    groundBody: '#5AA9E6',
    groundShade: '#2E6FA3',
    brick: '#7FC8F8',
    brickDark: '#3B82B8',
    brickLight: '#E0F7FF',
  },
  5: {
    skyTop: '#1A102B',
    skyBottom: '#311B4D',
    hillColor: '#2B1845',
    hillDark: '#1A0D2E',
    cloudColor: '#4A2C6B',
    groundTop: '#7B4FA3',
    groundBody: '#4B2E6B',
    groundShade: '#2C1842',
    brick: '#5C3A82',
    brickDark: '#331D4D',
    brickLight: '#9775B8',
  },
  6: {
    skyTop: '#1F0B0D',
    skyBottom: '#4A1215',
    hillColor: '#361012',
    hillDark: '#210809',
    cloudColor: '#7A2018',
    groundTop: '#9A9EA8',
    groundBody: '#595E6B',
    groundShade: '#343842',
    brick: '#6C707D',
    brickDark: '#3B3E47',
    brickLight: '#A5AAB8',
  },
};

const WORLD_TAB_COLORS = {
  1: { fill: '#38b000', light: '#80ed99', dark: '#1b6b19' },
  2: { fill: '#2a6f97', light: '#61a5c2', dark: '#14384f' },
  3: { fill: '#e05780', light: '#ff9ebb', dark: '#8c2246' },
  4: { fill: '#38bdf8', light: '#bae6fd', dark: '#0369a1' },
  5: { fill: '#7e22ce', light: '#d8b4fe', dark: '#4c1d95' },
  6: { fill: '#dc2626', light: '#fca5a5', dark: '#7f1d1d' },
};

const LOGO_COLORS = ['#ff595e', '#ffd43b', '#40c057', '#4dabf7', '#ff922b', '#f783ac', '#ffd43b', '#69db7c', '#4dabf7'];

const PIXEL_FONT = '"Press Start 2P", "Courier New", monospace';

/**
 * Pixel-crisp layered Canvas 2D renderer:
 * Sky/Parallax -> Tiles -> Goal -> Hazards -> Player & Particles -> Memes -> Mario HUD -> Overlays.
 */
export class RenderSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.scaleX = 1;
    this.scaleY = 1;
    this.resize();
  }

  /**
   * Match the canvas backing buffer to the displayed size x devicePixelRatio
   * so all pixel-art geometry, HUD fonts, and map UI stay razor-sharp in fullscreen.
   */
  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const cssW = rect.width > 0 ? rect.width : VIRTUAL_WIDTH;
    const cssH = rect.height > 0 ? rect.height : VIRTUAL_HEIGHT;
    const targetW = Math.max(VIRTUAL_WIDTH, Math.round(cssW * dpr));
    const targetH = Math.max(VIRTUAL_HEIGHT, Math.round(cssH * dpr));

    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
    this.scaleX = this.canvas.width / VIRTUAL_WIDTH;
    this.scaleY = this.canvas.height / VIRTUAL_HEIGHT;
  }

  render(game) {
    const ctx = this.ctx;
    ctx.setTransform(this.scaleX, 0, 0, this.scaleY, 0, 0);
    ctx.imageSmoothingEnabled = false;

    if (game.state.is(STATES.TITLE)) {
      this._renderTitle(ctx, game);
      if (game.activeAchievementBanner) this._renderAchievementBanner(ctx, game.activeAchievementBanner);
      return;
    }

    if (game.state.is(STATES.OVERWORLD)) {
      this._renderOverworldMap(ctx, game);
      if (game.activeAchievementBanner) this._renderAchievementBanner(ctx, game.activeAchievementBanner);
      return;
    }

    if (game.state.is(STATES.WORLD_MAP)) {
      this._renderWorldProgressMap(ctx, game);
      if (game.activeAchievementBanner) this._renderAchievementBanner(ctx, game.activeAchievementBanner);
      return;
    }

    if (game.state.is(STATES.SHOP)) {
      this._renderShop(ctx, game);
      if (game.activeAchievementBanner) this._renderAchievementBanner(ctx, game.activeAchievementBanner);
      return;
    }

    if (game.state.is(STATES.TROPHIES)) {
      this._renderTrophies(ctx, game);
      if (game.activeAchievementBanner) this._renderAchievementBanner(ctx, game.activeAchievementBanner);
      return;
    }

    if (game.state.is(STATES.INTRO)) {
      this._renderIntroCard(ctx, game);
      if (game.activeAchievementBanner) this._renderAchievementBanner(ctx, game.activeAchievementBanner);
      return;
    }

    const level = game.currentLevel;
    if (!level) return;

    const theme = level.isSubLevel
      ? WORLD_THEMES[2]
      : WORLD_THEMES[level.world] || WORLD_THEMES[1];
    const camX = game.camera.renderX;
    const camY = game.camera.renderY;

    // 1. Sky & Parallax Background
    this._renderBackdrop(ctx, theme, level.isSubLevel ? 2 : level.world, camX, game.tickCount);

    // 2. Draw sinking/rising frog BEHIND pipe tiles during a Mario warp transition!
    const inPipeAnim = Boolean(game.pipeTransition);
    if (inPipeAnim && game.player) {
      this._drawPipeClippedFrog(ctx, game, camX, camY);
    }

    // 2b. Emerging mystery-box items draw BEHIND the ?-block tile while rising!
    for (const h of level.hazards) {
      if (!h.active || !h.physicsItem || h.riseTicks <= 0) continue;
      const sx = Math.round(h.x - camX);
      const sy = Math.round(h.y - camY);
      drawMysteryItem(ctx, h.kind, sx, sy);
    }

    // 3. Tiles
    for (const tile of level.tiles) {
      if (!tile.active) continue;
      const sx = Math.round(tile.x - camX);
      const sy = Math.round(tile.y - camY + tile.bonkOffset);
      if (sx + tile.w < -16 || sx > VIRTUAL_WIDTH + 16) continue;
      this._drawTile(ctx, tile, sx, sy, theme, game.tickCount);
    }

    // 3b. Sub-level EXIT pipe signpost
    if (level.exitPipe) {
      const ex = Math.round((level.exitPipe.col + 1) * TILE_SIZE - camX);
      const ey = Math.round(level.exitPipe.row * TILE_SIZE - camY - 14);
      this._drawPill(ctx, ex - 20, ey, 40, 11, '#14532d', '#86efac', 'EXIT');
    }

    // 3c. Midway Checkpoint Mini-Flag
    if (level.checkpoint) {
      this._drawCheckpoint(ctx, level.checkpoint, camX, camY, game.tickCount);
    }

    // 4. Goal Flagpole / Castle (with pulsing barrier shield while Boss is alive!)
    if (level.goal && level.goal.active) {
      this._drawGoal(ctx, level.goal, camX, camY, game.tickCount, Boolean(level.boss && level.boss.alive));
    }

    // 4b. Mini-Boss / Level 60 Mega-Boss & Projectiles
    if (level.boss && level.boss.alive) {
      this._drawBoss(ctx, level.boss, camX, camY, game.tickCount);
    }

    // 5. Hazards & Spinning Coins
    for (const h of level.hazards) {
      if (!h.active) continue;
      if (h.physicsItem && h.riseTicks > 0) continue; // already drawn behind ?-block
      const sx = Math.round(h.x - camX);
      const sy = Math.round(h.y - camY);
      if (h.kind !== 'firebar' && h.kind !== 'saw' && (sx + h.w < -24 || sx > VIRTUAL_WIDTH + 24)) {
        continue;
      }
      this._drawHazard(ctx, h, sx, sy, game.tickCount, camX, camY);
    }

    if (level.coins) {
      for (const coin of level.coins) {
        if (!coin.active) continue;
        const sx = Math.round(coin.x - camX);
        const sy = Math.round(coin.y - camY);
        if (sx + coin.w < -16 || sx > VIRTUAL_WIDTH + 16) continue;
        this._drawCoin(ctx, sx, sy, game.tickCount, coin.col);
      }
    }

    // 6. Player Frog (normal layer, rendered with equipped skin!)
    if (!inPipeAnim && game.player) {
      const px = game.player.x - camX;
      const py = game.player.y - camY;
      drawFrogSprite(ctx, game.player, px, py, game.saveManager.data.equippedSkin);

      // Subtle floating [DOWN] prompt when standing on an enterable warp pipe
      if (game.activeWarpPrompt) {
        const bob = Math.floor(Math.sin(game.tickCount * 0.2) * 2);
        this._drawPill(
          ctx,
          Math.round(px - 22),
          Math.round(py - 18 + bob),
          58,
          12,
          'rgba(10, 15, 30, 0.88)',
          '#ffd43b',
          'S / DOWN'
        );
      }
    }

    // 6. Particles & Floating Score Popups
    for (const p of game.particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x - camX), Math.round(p.y - camY), p.size, p.size);
    }

    if (game.floatingTexts) {
      ctx.font = `6px ${PIXEL_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const ft of game.floatingTexts) {
        const fx = Math.round(ft.x - camX);
        const fy = Math.round(ft.y - camY);
        ctx.fillStyle = '#000';
        ctx.fillText(ft.text, fx + 1, fy + 1);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, fx, fy);
      }
    }

    // 7. Lethal & Carryover Memes
    for (const m of level.memes) {
      if (!m.active) continue;
      this._drawMeme(ctx, m, camX, camY, game.tickCount);
    }

    // 8. Classic On-Canvas Mario Top HUD
    this._renderMarioHud(ctx, game, level);

    // 8b. Boss Health Bar when engaged in a Mini-Boss or Mega-Boss fight
    if (level.boss && level.boss.alive && level.boss.engaged) {
      this._renderBossHud(ctx, level.boss);
    }

    // 9. Harmless World 1 Death Roast Popup / In-Level Toast
    if (game.toast && game.toast.ticks > 0) {
      this._renderToast(ctx, game.toast);
    }

    // 10. Control-Flip / Gravity-Flip Subtle Indicator
    if (game.input.invertHorizontal) {
      this._drawPill(ctx, VIRTUAL_WIDTH - 134, 28, 126, 14, '#701a75', '#f5d0fe', 'L <-> R FLIPPED!');
    } else if (game.player && game.player.gravityDir < 0) {
      this._drawPill(ctx, VIRTUAL_WIDTH - 132, 28, 124, 14, '#0c4a6e', '#bae6fd', 'GRAVITY FLIPPED!');
    }

    // 11. Paused / Frog Out / Course Clear Overlays
    if (game.state.is(STATES.PAUSED)) {
      this._renderPausedOverlay(ctx, game, level);
    } else if (game.state.is(STATES.DYING) && game.dyingTicks >= 34) {
      this._renderDyingOverlay(ctx, game, level);
    } else if (game.state.is(STATES.CLEAR)) {
      this._renderClearOverlay(ctx, game, level);
    }

    // 12. Floating Achievement Unlocked Banner
    if (game.activeAchievementBanner) {
      this._renderAchievementBanner(ctx, game.activeAchievementBanner);
    }
  }

  _renderBackdrop(ctx, theme, world, camX, tick) {
    const grad = ctx.createLinearGradient(0, 0, 0, VIRTUAL_HEIGHT);
    grad.addColorStop(0, theme.skyTop);
    grad.addColorStop(1, theme.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    // Parallax clouds / stalactites / ghosts
    const cloudParallax = Math.floor(camX * 0.25);
    for (let i = -1; i < 7; i++) {
      const cx = i * 110 - (cloudParallax % 110);
      const cy = 44 + ((i * 29) % 38);
      if (world === 1 || world === 3 || world === 4) {
        ctx.fillStyle = theme.cloudColor;
        ctx.fillRect(cx + 8, cy, 28, 10);
        ctx.fillRect(cx, cy + 5, 44, 9);
        ctx.fillRect(cx + 14, cy - 5, 16, 6);
      } else if (world === 2) {
        // Cave ceiling stalactites
        ctx.fillStyle = theme.cloudColor;
        ctx.fillRect(cx + 10, 26, 12, 16);
        ctx.fillRect(cx + 13, 42, 6, 10);
      } else if (world === 5) {
        // Haunted gothic windows
        ctx.fillStyle = '#3d2563';
        ctx.fillRect(cx + 14, 72, 22, 34);
        ctx.fillStyle = '#f8e16c';
        ctx.fillRect(cx + 17, 76, 6, 12);
        ctx.fillRect(cx + 27, 76, 6, 12);
        ctx.fillRect(cx + 17, 91, 6, 12);
        ctx.fillRect(cx + 27, 91, 6, 12);
      } else if (world === 6) {
        // Castle torch glow pillars
        ctx.fillStyle = '#2d0c0e';
        ctx.fillRect(cx + 16, 36, 16, VIRTUAL_HEIGHT - 60);
        const flicker = (tick + i * 7) % 12 < 6 ? '#ff922b' : '#ff4d4d';
        ctx.fillStyle = flicker;
        ctx.fillRect(cx + 21, 88, 6, 8);
      }
    }

    // Parallax rolling hills (0.45x)
    if (world === 1 || world === 4) {
      const hillParallax = Math.floor(camX * 0.45);
      const baseHillY = VIRTUAL_HEIGHT - 66;
      for (let i = -1; i < 6; i++) {
        const hx = i * 160 - (hillParallax % 160);
        ctx.fillStyle = theme.hillColor;
        ctx.fillRect(hx + 16, baseHillY, 76, 40);
        ctx.fillRect(hx + 28, baseHillY - 14, 52, 16);
        ctx.fillRect(hx + 40, baseHillY - 24, 28, 12);
        ctx.fillStyle = theme.hillDark;
        ctx.fillRect(hx + 52, baseHillY - 2, 6, 10);
        ctx.fillRect(hx + 66, baseHillY + 8, 6, 10);
      }
    }
  }

  _drawTile(ctx, tile, sx, sy, theme, tick) {
    const s = TILE_SIZE;
    let shakeX = 0;
    if (tile.kind === 'crumble' && tile.crumbleTicks > 0) {
      shakeX = tile.crumbleTicks % 2 === 0 ? -1 : 1;
    }
    const x = sx + shakeX;
    const y = sy;

    switch (tile.kind) {
      case 'ground':
      case 'fakeSolid': {
        ctx.fillStyle = theme.groundBody;
        ctx.fillRect(x, y, s, s);
        ctx.fillStyle = theme.groundTop;
        ctx.fillRect(x, y, s, 4);
        ctx.fillStyle = theme.groundShade;
        ctx.fillRect(x, y + s - 2, s, 2);
        ctx.fillRect(x + 2, y + 8, 4, 3);
        ctx.fillRect(x + 10, y + 10, 4, 3);
        break;
      }

      case 'brick':
      case 'crumble': {
        ctx.fillStyle = tile.kind === 'crumble' ? '#b86f28' : theme.brick;
        ctx.fillRect(x, y, s, s);
        ctx.fillStyle = theme.brickDark;
        ctx.fillRect(x, y + 7, s, 1);
        ctx.fillRect(x, y + 15, s, 1);
        ctx.fillRect(x + 7, y, 1, 7);
        ctx.fillRect(x + 15, y + 8, 1, 7);
        ctx.fillStyle = theme.brickLight;
        ctx.fillRect(x + 1, y + 1, 5, 1);
        ctx.fillRect(x + 9, y + 1, 5, 1);
        if (tile.kind === 'crumble') {
          // Subtle crack detail
          ctx.fillStyle = '#2b1a0c';
          ctx.fillRect(x + 4, y + 4, 2, 2);
          ctx.fillRect(x + 6, y + 6, 2, 3);
          ctx.fillRect(x + 10, y + 10, 3, 2);
        }
        break;
      }

      case 'question': {
        const pulse = Math.floor(tick / 12) % 2 === 0;
        if (tile.used) {
          ctx.fillStyle = '#8d6e63';
          ctx.fillRect(x, y, s, s);
          ctx.fillStyle = '#4e342e';
          ctx.strokeStyle = '#3e2723';
          ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
        } else {
          ctx.fillStyle = pulse ? '#ffd43b' : '#fab005';
          ctx.fillRect(x, y, s, s);
          ctx.fillStyle = '#7a3e00';
          ctx.fillRect(x, y, s, 1);
          ctx.fillRect(x, y + s - 1, s, 1);
          ctx.fillRect(x, y, 1, s);
          ctx.fillRect(x + s - 1, y, 1, s);
          // Bolts
          ctx.fillRect(x + 2, y + 2, 1, 1);
          ctx.fillRect(x + s - 3, y + 2, 1, 1);
          ctx.fillRect(x + 2, y + s - 3, 1, 1);
          ctx.fillRect(x + s - 3, y + s - 3, 1, 1);
          // Pixel '?'
          ctx.fillStyle = '#5c2b00';
          ctx.fillRect(x + 6, y + 4, 5, 2);
          ctx.fillRect(x + 9, y + 6, 2, 2);
          ctx.fillRect(x + 7, y + 8, 2, 2);
          ctx.fillRect(x + 7, y + 11, 2, 2);
        }
        break;
      }

      case 'invisible': {
        if (!tile.revealed) return;
        // Revealed Kaizo troll block: bright smug red-orange '!' block
        ctx.fillStyle = '#f97316';
        ctx.fillRect(x, y, s, s);
        ctx.fillStyle = '#7c2d12';
        ctx.fillRect(x, y, s, 1);
        ctx.fillRect(x, y + s - 1, s, 1);
        ctx.fillRect(x, y, 1, s);
        ctx.fillRect(x + s - 1, y, 1, s);
        ctx.fillStyle = '#fed7aa';
        ctx.fillRect(x + 1, y + 1, s - 2, 2);
        // Pixel '!'
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + 7, y + 3, 2, 6);
        ctx.fillRect(x + 7, y + 11, 2, 2);
        break;
      }

      case 'ice': {
        ctx.fillStyle = '#a5f3fc';
        ctx.fillRect(x, y, s, s);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(x, y, s, 4);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(x, y + s - 3, s, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + 3, y + 5, 4, 2);
        ctx.fillRect(x + 9, y + 9, 4, 2);
        break;
      }

      case 'conveyor': {
        ctx.fillStyle = '#374151';
        ctx.fillRect(x, y, s, s);
        ctx.fillStyle = '#111827';
        ctx.fillRect(x, y, s, 2);
        ctx.fillRect(x, y + s - 2, s, 2);
        const dir = tile.conveyorSpeed >= 0 ? 1 : -1;
        const offset = Math.floor((tick * 0.4 * dir) % 8 + 8) % 8;
        ctx.fillStyle = '#facc15';
        ctx.fillRect(x + offset, y + 6, 4, 4);
        ctx.fillRect(x + ((offset + 8) % s), y + 6, 3, 4);
        break;
      }

      case 'moving': {
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(x, y, s, 8);
        ctx.fillStyle = '#b07d19';
        ctx.fillRect(x, y + 6, s, 3);
        ctx.fillStyle = '#fff3b0';
        ctx.fillRect(x + 2, y + 1, s - 4, 2);
        break;
      }

      case 'pipeTop':
      case 'pipeBody': {
        const isTop = tile.kind === 'pipeTop';
        ctx.fillStyle = '#1f9d3a';
        ctx.fillRect(x, y, s, s);
        ctx.fillStyle = '#5ee663';
        ctx.fillRect(x + 3, y, 4, s);
        ctx.fillStyle = '#0f5c1f';
        ctx.fillRect(x + s - 4, y, 4, s);
        ctx.fillStyle = '#0b2e13';
        ctx.fillRect(x, y, 1, s);
        ctx.fillRect(x + s - 1, y, 1, s);
        if (isTop) {
          ctx.fillRect(x, y, s, 2);
          ctx.fillRect(x, y + s - 2, s, 2);
        }
        break;
      }

      case 'lava': {
        const wave = Math.sin(tick * 0.15 + tile.col) > 0 ? 0 : 2;
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(x, y + 2, s, s - 2);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(x, y + wave, s, 4);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(x + 3, y + wave + 1, 4, 2);
        ctx.fillRect(x + 10, y + wave + 2, 3, 2);
        break;
      }

      default:
        ctx.fillStyle = theme.brick;
        ctx.fillRect(x, y, s, s);
    }
  }

  _drawCheckpoint(ctx, cp, camX, camY, tick) {
    const sx = Math.round(cp.x - camX);
    const sy = Math.round(cp.y - camY);
    if (sx + 28 < -16 || sx > VIRTUAL_WIDTH + 16) return;

    const poleTop = sy + 4;
    const baseY = sy + cp.h;

    // Compact stone pedestal
    ctx.fillStyle = cp.activated ? '#2f9e44' : '#475569';
    ctx.fillRect(sx + 4, baseY - 6, 8, 6);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1;
    ctx.strokeRect(sx + 4.5, baseY - 5.5, 7, 5);

    // Slim white mini-pole + finial orb
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(sx + 7, poleTop + 3, 2, cp.h - 13);
    ctx.fillStyle = cp.activated ? '#ffd43b' : '#94a3b8';
    ctx.fillRect(sx + 6, poleTop, 4, 4);

    // Mini pennant: half-mast gray before touch, raised neon-green & gold when reached!
    const flagY = cp.activated ? poleTop + 4 : poleTop + 13;
    const wave = cp.activated ? Math.floor(tick / 8) % 2 : 0;
    ctx.fillStyle = cp.activated ? '#40c057' : '#94a3b8';
    ctx.fillRect(sx + 9, flagY, 11, 7);
    ctx.fillRect(sx + 20, flagY + 1 + wave, 3, 5);
    ctx.fillStyle = cp.activated ? '#ffd43b' : '#e2e8f0';
    ctx.fillRect(sx + 12, flagY + 2, 3, 3);

    // Subtle celebration twinkle above activated checkpoint
    if (cp.activated && tick % 24 < 12) {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(sx + 3, poleTop - 3, 2, 2);
      ctx.fillRect(sx + 13, poleTop - 2, 2, 2);
    }
  }

  _drawGoal(ctx, goal, camX, camY, tick, bossLocked = false) {
    const sx = Math.round(goal.x - camX);
    const sy = Math.round(goal.y - camY);

    if (bossLocked) {
      // Shimmering red boss shield locking the flagpole until the boss falls
      ctx.fillStyle = tick % 10 < 5 ? 'rgba(239, 68, 68, 0.25)' : 'rgba(250, 204, 21, 0.22)';
      ctx.fillRect(sx - 4, sy - 4, goal.w + 18, goal.h + 8);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(sx - 3, sy - 3, goal.w + 16, goal.h + 6);
    }

    // Flagpole base block (flashes red during betrayal, sprouts metallic spikes if spikyBase!)
    ctx.fillStyle = goal.betrayFlashTicks > 0 ? '#ef4444' : '#38b000';
    ctx.fillRect(sx + 2, sy + goal.h - 10, 10, 10);
    ctx.fillStyle = '#1b4332';
    ctx.strokeStyle = '#081c15';
    ctx.strokeRect(sx + 2.5, sy + goal.h - 9.5, 9, 9);

    if (goal.spikyBase) {
      // Crisp metallic warning spikes right around the base block!
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      for (const ox of [-2, 10]) {
        ctx.beginPath();
        ctx.moveTo(sx + ox + 1, sy + goal.h);
        ctx.lineTo(sx + ox + 5, sy + goal.h);
        ctx.lineTo(sx + ox + 3, sy + goal.h - 11);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(sx + 3, sy + goal.h - 9, 8, 3);
    }

    // Pole
    ctx.fillStyle = goal.betrayFlashTicks > 0 ? '#fca5a5' : '#f1f5f9';
    ctx.fillRect(sx + 6, sy + 4, 3, goal.h - 14);
    // Gold finial orb
    ctx.fillStyle = '#ffd43b';
    ctx.fillRect(sx + 4, sy, 7, 7);

    // Tiny flapping pixel wings when airborne/winged!
    if (goal.winged) {
      const flap = Math.floor(tick / 6) % 2 === 0 ? -3 : 1;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx - 6, sy + 2 + flap, 9, 4);
      ctx.fillRect(sx - 9, sy + 1 + flap, 5, 3);
      ctx.fillRect(sx + 11, sy + 2 + flap, 9, 4);
      ctx.fillRect(sx + 16, sy + 1 + flap, 5, 3);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(sx - 6, sy + 5 + flap, 7, 1);
      ctx.fillRect(sx + 11, sy + 5 + flap, 7, 1);
    }

    // Waving pennant flag
    const wave = Math.floor(tick / 10) % 2;
    ctx.fillStyle = goal.betrayConfig ? '#a855f7' : '#ff595e';
    ctx.fillRect(sx + 9, sy + 6, 14, 9);
    ctx.fillRect(sx + 23, sy + 8 + wave, 5, 5);
    ctx.fillStyle = '#fff';
    ctx.fillRect(sx + 13, sy + 8, 4, 4);

    // Funny running/hopping legs when flagpole flees!
    if (goal.runningAway) {
      const stride = Math.sin(goal.legTimer) * 4;
      ctx.fillStyle = '#111';
      ctx.fillRect(sx + 3 + stride, sy + goal.h, 3, 6);
      ctx.fillRect(sx + 9 - stride, sy + goal.h, 3, 6);
    }
  }

  _drawBoss(ctx, boss, camX, camY, tick) {
    const sx = Math.round(boss.x - camX);
    const sy = Math.round(boss.y - camY);
    const hurtFlash = boss.hurtTicks > 0 && Math.floor(tick / 3) % 2 === 0;

    const paletteByStyle = {
      toad: { body: '#2f9e44', dark: '#14532d', accent: '#ffd43b', eye: '#ffffff' },
      bonk: { body: '#475569', dark: '#1e293b', accent: '#f97316', eye: '#ef4444' },
      sky: { body: '#e05780', dark: '#8c2246', accent: '#fef08a', eye: '#ffffff' },
      frost: { body: '#0284c7', dark: '#0c4a6e', accent: '#bae6fd', eye: '#fef08a' },
      ghost: { body: '#7e22ce', dark: '#3b0764', accent: '#f5d0fe', eye: '#ff595e' },
      mega: {
        body: boss.phase === 3 ? '#dc2626' : boss.phase === 2 ? '#b91c1c' : '#991b1b',
        dark: '#450a0a',
        accent: '#ffd43b',
        eye: '#fef08a',
      },
    };
    const pal = paletteByStyle[boss.style] || paletteByStyle.toad;

    // Boss shadow on floor
    if (!boss.flying) {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(sx + 4, Math.round(boss.floorY + boss.h - camY - 2), boss.w - 8, 4);
    }

    // Main chunky pixel boss silhouette
    ctx.fillStyle = '#090b14';
    ctx.fillRect(sx - 1, sy - 1, boss.w + 2, boss.h + 2);
    ctx.fillStyle = hurtFlash ? '#ffffff' : pal.body;
    ctx.fillRect(sx, sy, boss.w, boss.h);
    ctx.fillStyle = hurtFlash ? '#fef08a' : pal.dark;
    ctx.fillRect(sx, sy + boss.h - 8, boss.w, 8);

    // Golden Crown on top (visual cue: STOMP HERE!)
    const cw = Math.min(22, boss.w - 10);
    const cx = sx + Math.floor((boss.w - cw) * 0.5);
    ctx.fillStyle = '#ffd43b';
    ctx.fillRect(cx, sy - 7, cw, 7);
    ctx.fillRect(cx, sy - 11, 4, 4);
    ctx.fillRect(cx + Math.floor(cw * 0.5) - 2, sy - 12, 4, 5);
    ctx.fillRect(cx + cw - 4, sy - 11, 4, 4);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(cx + Math.floor(cw * 0.5) - 1, sy - 5, 2, 2);

    // Horns for Mega-Boss Emperor Ribbit
    if (boss.isMega) {
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(sx - 5, sy + 2, 6, 4);
      ctx.fillRect(sx - 7, sy - 2, 4, 4);
      ctx.fillRect(sx + boss.w - 1, sy + 2, 6, 4);
      ctx.fillRect(sx + boss.w + 3, sy - 2, 4, 4);
    }

    // Angry glowing eyes & mouth
    const eyeOff = boss.facing > 0 ? 4 : -2;
    ctx.fillStyle = '#090b14';
    ctx.fillRect(sx + 6 + eyeOff, sy + 9, 7, 6);
    ctx.fillRect(sx + boss.w - 14 + eyeOff, sy + 9, 7, 6);
    ctx.fillStyle = pal.eye;
    ctx.fillRect(sx + 8 + eyeOff, sy + 11, 3, 3);
    ctx.fillRect(sx + boss.w - 12 + eyeOff, sy + 11, 3, 3);

    // Grumpy fangs
    ctx.fillStyle = '#090b14';
    ctx.fillRect(sx + 7, sy + boss.h - 14, boss.w - 14, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx + 9, sy + boss.h - 13, 3, 3);
    ctx.fillRect(sx + boss.w - 12, sy + boss.h - 13, 3, 3);

    // Draw boss projectiles
    for (const p of boss.projectiles) {
      if (!p.active) continue;
      const px = Math.round(p.x - camX);
      const py = Math.round(p.y - camY);
      ctx.fillStyle = '#090b14';
      ctx.fillRect(px - 1, py - 1, p.w + 2, p.h + 2);
      ctx.fillStyle = tick % 6 < 3 ? p.color : '#ffffff';
      ctx.fillRect(px, py, p.w, p.h);
    }
  }

  _renderBossHud(ctx, boss) {
    const bw = 276;
    const bh = 28;
    const bx = Math.round((VIRTUAL_WIDTH - bw) * 0.5);
    const by = VIRTUAL_HEIGHT - 36;

    ctx.fillStyle = 'rgba(9, 12, 24, 0.9)';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = boss.isMega ? '#ef4444' : '#ffd43b';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);

    ctx.font = `6px ${PIXEL_FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = boss.isMega ? '#fca5a5' : '#ffd43b';
    const prefix = boss.isMega ? `MEGA BOSS (P${boss.phase}): ` : 'MINI-BOSS: ';
    ctx.fillText(this._clipText(`${prefix}${boss.name}`, 36), bx + 8, by + 5);

    // Segmented HP blocks
    const segGap = 4;
    const barW = bw - 16;
    const segW = Math.floor((barW - (boss.maxHp - 1) * segGap) / boss.maxHp);
    for (let i = 0; i < boss.maxHp; i++) {
      const sx = bx + 8 + i * (segW + segGap);
      ctx.fillStyle = i < boss.hp ? (boss.isMega ? '#ef4444' : '#40c057') : '#1e293b';
      ctx.fillRect(sx, by + 16, segW, 7);
      ctx.strokeStyle = '#090b14';
      ctx.lineWidth = 1;
      ctx.strokeRect(sx + 0.5, by + 16.5, segW - 1, 6);
    }
  }

  _drawHazard(ctx, h, sx, sy, tick, camX = 0, camY = 0) {
    if (h.kind === 'trollCloud') {
      const jitterX = h.cloudState === 'telegraph' ? (tick % 4 < 2 ? -1 : 1) : 0;
      const cx = sx + jitterX;
      const cy = sy;
      const puffFill = h.cloudState === 'telegraph' && tick % 6 < 3 ? '#fef08a' : '#ffffff';
      const underFill = h.cloudState === 'telegraph' ? '#fca5a5' : '#dbeafe';

      // Puffy classic Mario-style cloud silhouette
      ctx.fillStyle = puffFill;
      ctx.fillRect(cx + 8, cy, 28, 12);
      ctx.fillRect(cx + 2, cy + 5, 40, 12);
      ctx.fillRect(cx + 14, cy - 3, 16, 6);
      // Soft bottom shadow
      ctx.fillStyle = underFill;
      ctx.fillRect(cx + 4, cy + 14, 36, 4);

      if (h.cloudState !== 'innocent') {
        // Mischievous trolling eyes + evil brows + smug grin!
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cx + 12, cy + 4, 5, 2);
        ctx.fillRect(cx + 27, cy + 4, 5, 2);
        ctx.fillRect(cx + 13, cy + 6, 3, 4);
        ctx.fillRect(cx + 28, cy + 6, 3, 4);
        ctx.fillStyle = h.cloudState === 'telegraph' ? '#ef4444' : '#ffffff';
        ctx.fillRect(cx + 14, cy + 7, 1, 2);
        ctx.fillRect(cx + 29, cy + 7, 1, 2);

        // Cheeky smirk
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cx + 17, cy + 12, 10, 2);
        ctx.fillRect(cx + 16, cy + 11, 2, 1);
        ctx.fillRect(cx + 26, cy + 11, 2, 1);

        // Warning lightning / peek-out trap during telegraph!
        if (h.cloudState === 'telegraph') {
          ctx.fillStyle = tick % 4 < 2 ? '#facc15' : '#ef4444';
          ctx.fillRect(cx + 20, cy + 18, 4, 4);
          ctx.fillRect(cx + 18, cy + 21, 3, 3);
        }
      }
      return;
    }

    if (h.kind === 'saw') {
      // Draw dashed rail track behind the spinning buzzsaw
      ctx.save();
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.45)';
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (h.patrolAxis === 'y') {
        const rx = sx + h.w * 0.5;
        ctx.moveTo(rx, Math.round(h.patrolMin - camY + h.h * 0.5));
        ctx.lineTo(rx, Math.round(h.patrolMax - camY + h.h * 0.5));
      } else {
        const ry = sy + h.h * 0.5;
        ctx.moveTo(Math.round(h.patrolMin - camX + h.w * 0.5), ry);
        ctx.lineTo(Math.round(h.patrolMax - camX + h.w * 0.5), ry);
      }
      ctx.stroke();
      ctx.restore();

      const cx = sx + h.w * 0.5;
      const cy = sy + h.h * 0.5;
      const r = h.w * 0.5;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(h.angle);
      // 8 metallic saw teeth
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(-3, -r + 3);
        ctx.lineTo(0, -r - 2);
        ctx.lineTo(3, -r + 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Hub disc
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(0, 0, r - 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    if (h.kind === 'firebar') {
      // Stone pivot block
      ctx.fillStyle = '#475569';
      ctx.fillRect(sx, sy, 16, 16);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      ctx.strokeRect(sx + 0.5, sy + 0.5, 15, 15);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(sx + 5, sy + 5, 6, 6);

      // Rotating glowing fireballs
      for (const orb of h.getFirebarOrbs()) {
        const ox = Math.round(orb.x - camX);
        const oy = Math.round(orb.y - camY);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(ox - 1, oy - 1, 10, 10);
        ctx.fillStyle = tick % 6 < 3 ? '#f97316' : '#facc15';
        ctx.fillRect(ox + 1, oy + 1, 6, 6);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(ox + 3, oy + 3, 2, 2);
      }
      return;
    }

    if (h.kind === 'thwomp') {
      const angry = h.thwompState === 'slam' || h.thwompState === 'rest';
      ctx.fillStyle = '#334155';
      ctx.fillRect(sx, sy, h.w, h.h);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(sx + 2, sy + 2, h.w - 4, h.h - 4);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.strokeRect(sx + 1, sy + 1, h.w - 2, h.h - 2);
      // Spiky outer edges
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(sx - 2, sy + 4, 2, 5);
      ctx.fillRect(sx - 2, sy + h.h - 9, 2, 5);
      ctx.fillRect(sx + h.w, sy + 4, 2, 5);
      ctx.fillRect(sx + h.w, sy + h.h - 9, 2, 5);
      // Angry pixel face
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(sx + 5, sy + 7, 5, 5);
      ctx.fillRect(sx + h.w - 10, sy + 7, 5, 5);
      ctx.fillStyle = angry ? '#ef4444' : '#ffffff';
      ctx.fillRect(sx + 7, sy + 9, 2, 2);
      ctx.fillRect(sx + h.w - 9, sy + 9, 2, 2);
      // Furrowed brows & grimace
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(sx + 5, sy + 5, 6, 2);
      ctx.fillRect(sx + h.w - 11, sy + 5, 6, 2);
      ctx.fillRect(sx + 6, sy + h.h - 8, h.w - 12, 4);
      ctx.fillStyle = '#f8fafc';
      for (let tx = sx + 7; tx < sx + h.w - 8; tx += 4) {
        ctx.fillRect(tx, sy + h.h - 7, 2, 2);
      }
      return;
    }

    if (h.kind === 'popSpike') {
      // Base slot in floor
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(sx + 1, sy + h.h - 3, h.w - 2, 3);
      if (h.popPhase === 'warn') {
        // Flashing warning glint just before spike shoots up!
        ctx.fillStyle = tick % 6 < 3 ? '#facc15' : '#ef4444';
        ctx.fillRect(sx + 3, sy + h.h - 5, h.w - 6, 3);
        return;
      }
      if (h.popPhase !== 'out') return;
      // Extended metallic spikes
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      for (let i = 0; i < 2; i++) {
        const bx = sx + i * 8;
        ctx.beginPath();
        ctx.moveTo(bx + 1, sy + h.h - 2);
        ctx.lineTo(bx + 7, sy + h.h - 2);
        ctx.lineTo(bx + 4, sy + 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      return;
    }

    if (h.kind === 'rocket') {
      if (h.rocketPause > 0) return;
      const facingLeft = h.vx < 0;
      // Exhaust flame
      const flameX = facingLeft ? sx + h.w : sx - 6;
      ctx.fillStyle = tick % 4 < 2 ? '#f97316' : '#facc15';
      ctx.fillRect(flameX, sy + 4, 6, 6);
      // Bullet body
      ctx.fillStyle = '#111827';
      ctx.fillRect(sx, sy + 1, h.w, h.h - 2);
      ctx.fillStyle = '#374151';
      ctx.fillRect(sx + 2, sy + 2, h.w - 4, 3);
      // Angry eye
      const eyeX = facingLeft ? sx + 4 : sx + h.w - 9;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(eyeX, sy + 4, 5, 4);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(facingLeft ? eyeX : eyeX + 3, sy + 5, 2, 2);
      return;
    }

    if (h.kind === 'spike') {
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      const count = Math.max(1, Math.round(h.w / 8));
      const sw = h.w / count;
      for (let i = 0; i < count; i++) {
        const bx = sx + i * sw;
        ctx.beginPath();
        if (h.dir === 'down') {
          ctx.moveTo(bx + 1, sy);
          ctx.lineTo(bx + sw - 1, sy);
          ctx.lineTo(bx + sw * 0.5, sy + h.h - 1);
        } else {
          ctx.moveTo(bx + 1, sy + h.h);
          ctx.lineTo(bx + sw - 1, sy + h.h);
          ctx.lineTo(bx + sw * 0.5, sy + 2);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      return;
    }

    if (h.kind === 'lava') {
      const wave = Math.floor(tick / 8) % 2;
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(sx, sy + wave, h.w, h.h);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(sx, sy + wave, h.w, 3);
      return;
    }

    if (h.kind === 'mushroom' || h.kind === 'homingMushroom' || h.kind === 'trollStar') {
      drawMysteryItem(ctx, h.kind, sx, sy);
      return;
    }

    // Generic hazard block fallback
    ctx.fillStyle = '#ff595e';
    ctx.fillRect(sx, sy, h.w, h.h);
  }

  _drawCoin(ctx, sx, sy, tick, colSeed = 0) {
    // Classic 4-frame spinning golden Mario coin! (Trap coins look identical!)
    const phase = Math.floor((tick + colSeed * 5) / 8) % 4;
    const widths = [10, 6, 3, 6];
    const w = widths[phase];
    const ox = sx + Math.floor((10 - w) * 0.5);
    const bob = Math.round(Math.sin(tick * 0.1 + colSeed * 0.7) * 1.5);
    const y = sy + bob;

    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(ox - 1, y, w + 2, 12);
    ctx.fillStyle = '#ffd43b';
    ctx.fillRect(ox, y + 1, w, 10);
    if (w >= 6) {
      ctx.fillStyle = '#fff3bf';
      ctx.fillRect(ox + 1, y + 2, 2, 7);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(ox + w - 2, y + 2, 1, 8);
    }
  }

  _drawMeme(ctx, m, camX, camY, tick) {
    const sx = Math.round(m.x - camX);
    const sy = Math.round(m.y - camY);

    ctx.save();
    const cx = sx + m.w * 0.5;
    const cy = sy + m.h * 0.5;
    ctx.translate(cx, cy);
    ctx.scale(m.scale, m.scale);
    const ox = -m.w * 0.5;
    const oy = -m.h * 0.5;

    if (m.behavior === 'booChase') {
      // Draw floating pixel Boo-meme with caption tag
      drawMemePortrait(ctx, 'boo', ox + (m.w - 32) * 0.5, oy + 2, 2, m.shy);
      ctx.font = `6px ${PIXEL_FONT}`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000';
      ctx.fillText(m.shy ? 'NOT LOOKING...' : m.caption, 1, oy + m.h + 1);
      ctx.fillStyle = m.shy ? '#cbd5e1' : '#ff6b6b';
      ctx.fillText(m.shy ? 'NOT LOOKING...' : m.caption, 0, oy + m.h);
      ctx.restore();
      return;
    }

    if (m.behavior === 'hudDrop') {
      const flash = m.warningTicks > 0 && tick % 6 < 3;
      ctx.fillStyle = flash ? '#ef4444' : '#111827';
      ctx.fillRect(ox, oy, m.w, m.h);
      ctx.strokeStyle = flash ? '#fef08a' : '#ff595e';
      ctx.lineWidth = 2;
      ctx.strokeRect(ox + 1, oy + 1, m.w - 2, m.h - 2);
      ctx.font = `8px ${PIXEL_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(m.caption, 0, 1);
      ctx.restore();
      return;
    }

    // Impact-style Meme Card / Fake Modal / Carryover Roast Block
    const borderCol = m.solid && !m.lethal ? '#40c057' : m.accentColor;
    ctx.fillStyle = m.bgColor;
    ctx.fillRect(ox, oy, m.w, m.h);
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 2;
    ctx.strokeRect(ox + 1, oy + 1, m.w - 2, m.h - 2);

    // Optional reaction portrait on left if tall enough
    let textOffsetX = 0;
    if (m.portrait && m.h >= 24 && m.w >= 76) {
      drawMemePortrait(ctx, m.portrait, ox + 4, oy + Math.floor((m.h - 20) * 0.5), 1.5);
      textOffsetX = 12;
    }

    // Bold Impact-style stroked caption
    ctx.font = `7px ${PIXEL_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textY = m.subCaption ? -4 : 0;
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#000000';
    ctx.strokeText(m.caption, textOffsetX, textY);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(m.caption, textOffsetX, textY);

    if (m.subCaption) {
      ctx.font = `5px ${PIXEL_FONT}`;
      ctx.fillStyle = m.solid && !m.lethal ? '#a7f3d0' : '#ffd43b';
      ctx.fillText(m.subCaption, textOffsetX, 7);
    }

    ctx.restore();
  }

  _renderMarioHud(ctx, game, level) {
    // Sleek classic retro arcade top HUD bar rendered on Canvas (weaponized in World 6!)
    const grad = ctx.createLinearGradient(0, 0, 0, 26);
    grad.addColorStop(0, 'rgba(8, 11, 22, 0.86)');
    grad.addColorStop(1, 'rgba(14, 18, 34, 0.62)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, 26);
    ctx.fillStyle = 'rgba(255, 212, 59, 0.35)';
    ctx.fillRect(0, 25, VIRTUAL_WIDTH, 1);

    ctx.font = `7px ${PIXEL_FONT}`;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';

    const detached = level.detachedHudSlots || new Set();
    const deaths = String(game.saveManager.data.totalDeaths).padStart(3, '0');
    const scoreStr = String(game.saveManager.data.score || 0).padStart(6, '0');
    const timeSecNum = Math.max(0, Math.ceil((game.remainingTicks ?? 0) / 60));
    const timeSec = String(Math.min(999, timeSecNum)).padStart(3, '0');
    const lowTime = timeSecNum <= 10;
    const timeColor = lowTime
      ? Math.floor(game.tickCount / 10) % 2 === 0
        ? '#ff595e'
        : '#fde047'
      : '#ffffff';
    const activeMemes = String(level.memes.filter((m) => m.active).length).padStart(2, '0');

    if (!detached.has('frog')) {
      this._drawHudIconFrog(ctx, 8, 7);
      this._drawHudCell(ctx, 22, 4, 'FROG', `x${deaths}`, '#86efac');
    }
    if (!detached.has('score')) {
      this._drawHudIconCoin(ctx, 78, 7);
      this._drawHudCell(ctx, 90, 4, 'SCORE', scoreStr, '#ffd43b');
    }
    if (!detached.has('world')) {
      this._drawHudIconStar(ctx, 166, 7);
      this._drawHudWorldAndLevel(ctx, 180, 4, level);
    }
    if (!detached.has('time')) {
      this._drawHudIconClock(ctx, 380, 7);
      this._drawHudCell(ctx, 394, 4, 'TIME', timeSec, timeColor);
    }
    if (!detached.has('memes')) {
      this._drawHudIconSkull(ctx, 456, 7);
      this._drawHudCell(ctx, 470, 4, 'MEMES', activeMemes, '#ff8787');
    }

    // Subtle double-jump ready double-chevron indicator on far right
    if (game.player && game.player.alive) {
      const hasDouble = game.player.airJumpsLeft > 0;
      const bx = 548;
      const by = 5;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(bx, by, 18, 16);
      ctx.strokeStyle = hasDouble ? '#ffd43b' : '#475569';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 0.5, by + 0.5, 17, 15);

      // Draw crisp pixel double-up chevrons (top & bottom)
      const col = hasDouble ? '#ffd43b' : '#475569';
      const hi = hasDouble ? '#fff3bf' : '#64748b';
      for (const oy of [3, 9]) {
        ctx.fillStyle = hi;
        ctx.fillRect(bx + 8, by + oy, 2, 1);
        ctx.fillStyle = col;
        ctx.fillRect(bx + 6, by + oy + 1, 6, 1);
        ctx.fillRect(bx + 4, by + oy + 2, 3, 1);
        ctx.fillRect(bx + 11, by + oy + 2, 3, 1);
        ctx.fillRect(bx + 3, by + oy + 3, 2, 1);
        ctx.fillRect(bx + 13, by + oy + 3, 2, 1);
      }
    }
  }

  _drawHudIconFrog(ctx, x, y) {
    ctx.fillStyle = '#132612';
    ctx.fillRect(x, y + 2, 11, 8);
    ctx.fillStyle = '#43c44b';
    ctx.fillRect(x + 1, y + 3, 9, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 1, y, 4, 4);
    ctx.fillRect(x + 6, y, 4, 4);
    ctx.fillStyle = '#111111';
    ctx.fillRect(x + 3, y + 1, 2, 2);
    ctx.fillRect(x + 8, y + 1, 2, 2);
  }

  _drawHudIconStar(ctx, x, y) {
    ctx.fillStyle = '#ffd43b';
    ctx.fillRect(x + 4, y, 3, 10);
    ctx.fillRect(x, y + 3, 11, 3);
    ctx.fillRect(x + 2, y + 2, 7, 6);
    ctx.fillStyle = '#fff3bf';
    ctx.fillRect(x + 4, y + 3, 2, 2);
  }

  _drawHudIconCoin(ctx, x, y) {
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(x + 1, y, 7, 10);
    ctx.fillStyle = '#ffd43b';
    ctx.fillRect(x + 2, y + 1, 5, 8);
    ctx.fillStyle = '#fff3bf';
    ctx.fillRect(x + 3, y + 2, 2, 5);
  }

  _drawHudIconClock(ctx, x, y) {
    ctx.fillStyle = '#93c5fd';
    ctx.fillRect(x + 1, y + 1, 9, 9);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + 2, y + 2, 7, 7);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 5, y + 3, 1, 3);
    ctx.fillRect(x + 5, y + 5, 3, 1);
  }

  _drawHudIconSkull(ctx, x, y) {
    ctx.fillStyle = '#ff8787';
    ctx.fillRect(x + 1, y, 9, 7);
    ctx.fillRect(x + 2, y + 7, 7, 3);
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(x + 2, y + 2, 2, 2);
    ctx.fillRect(x + 7, y + 2, 2, 2);
    ctx.fillRect(x + 4, y + 8, 1, 2);
    ctx.fillRect(x + 6, y + 8, 1, 2);
  }

  _drawLockIcon(ctx, x, y) {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x + 2, y, 5, 1);
    ctx.fillRect(x + 1, y + 1, 1, 3);
    ctx.fillRect(x + 7, y + 1, 1, 3);
    ctx.fillStyle = '#ffd43b';
    ctx.fillRect(x, y + 4, 9, 6);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + 4, y + 6, 1, 2);
  }

  _drawHudCell(ctx, x, y, label, value, valueColor) {
    ctx.font = `7px ${PIXEL_FONT}`;
    ctx.fillStyle = '#000';
    ctx.fillText(label, x + 1, y + 1);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(label, x, y);

    ctx.fillStyle = '#000';
    ctx.fillText(value, x + 1, y + 11);
    ctx.fillStyle = valueColor;
    ctx.fillText(value, x, y + 10);
  }

  _drawPipeClippedFrog(ctx, game, camX, camY) {
    const pt = game.pipeTransition;
    const clipBottomY = Math.round(pt.pipeTopY - camY);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, VIRTUAL_WIDTH, Math.max(0, clipBottomY));
    ctx.clip();
    drawFrogSprite(
      ctx,
      game.player,
      game.player.x - camX,
      game.player.y - camY,
      game.saveManager.data.equippedSkin
    );
    ctx.restore();
  }

  _drawHudWorldAndLevel(ctx, x, y, level) {
    const worldLine = level.isSubLevel
      ? this._clipText(`${level.world}-${level.stage} SECRET PIPE SUB-LEVEL`, 28)
      : this._clipText(`${level.world}-${level.stage} ${level.worldName.toUpperCase()}`, 28);
    const levelLine = level.isSubLevel && level.subTitle
      ? this._clipText(level.subTitle.toUpperCase(), 28)
      : this._clipText(level.name.toUpperCase(), 28);

    ctx.font = `6px ${PIXEL_FONT}`;
    ctx.fillStyle = '#000';
    ctx.fillText(worldLine, x + 1, y + 1);
    ctx.fillStyle = '#ffd43b';
    ctx.fillText(worldLine, x, y);

    ctx.fillStyle = '#000';
    ctx.fillText(levelLine, x + 1, y + 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(levelLine, x, y + 11);
  }

  _clipText(str, maxChars) {
    if (str.length <= maxChars) return str;
    return `${str.slice(0, maxChars - 1)}…`;
  }

  _wrapLines(str, maxCharsPerLine, maxLines = 2) {
    const words = str.split(' ');
    const lines = [];
    let current = '';
    for (const w of words) {
      const candidate = current ? `${current} ${w}` : w;
      if (candidate.length <= maxCharsPerLine) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = w;
        if (lines.length === maxLines - 1) break;
      }
    }
    if (current && lines.length < maxLines) {
      lines.push(current);
    }
    // If remaining words didn't fit, trim last line cleanly
    const joined = lines.join(' ');
    if (joined.length < str.length && lines.length > 0) {
      lines[lines.length - 1] = this._clipText(lines[lines.length - 1], maxCharsPerLine);
    } else if (lines.length > 0 && lines[lines.length - 1].length > maxCharsPerLine) {
      lines[lines.length - 1] = this._clipText(lines[lines.length - 1], maxCharsPerLine);
    }
    return lines;
  }

  _renderToast(ctx, toast) {
    const w = Math.min(VIRTUAL_WIDTH - 40, Math.max(210, toast.text.length * 7 + 52));
    const h = toast.portrait ? 36 : 26;
    const x = Math.round((VIRTUAL_WIDTH - w) * 0.5);
    const popOffset = toast.ticks > 96 ? Math.max(0, (toast.ticks - 96) * 1.2) : 0;
    const y = Math.round(32 - popOffset);
    const accent = toast.color || '#ffd43b';

    // Drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(x + 3, y + 3, w, h);

    // Card body
    ctx.fillStyle = '#111629';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = accent;
    ctx.fillRect(x, y, w, 3);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);

    let tx = VIRTUAL_WIDTH * 0.5;
    if (toast.portrait) {
      ctx.fillStyle = '#1e2540';
      ctx.fillRect(x + 6, y + 6, 26, 24);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 6.5, y + 6.5, 25, 23);
      drawMemePortrait(ctx, toast.portrait, x + 7, y + 10, 1.5);
      tx += 15;
    }

    ctx.font = `7px ${PIXEL_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#000';
    ctx.fillText(toast.text, tx + 1, y + h * 0.5 + 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(toast.text, tx, y + h * 0.5 + 1);
  }

  _drawBevelBox(ctx, x, y, w, h, fill, light, dark, border = '#0b0e18') {
    ctx.fillStyle = border;
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = light;
    ctx.fillRect(x, y, w, 2);
    ctx.fillRect(x, y, 2, h);
    ctx.fillStyle = dark;
    ctx.fillRect(x, y + h - 2, w, 2);
    ctx.fillRect(x + w - 2, y, 2, h);
  }

  _drawPill(ctx, x, y, w, h, bg, fg, text) {
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.font = `6px ${PIXEL_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = fg;
    ctx.fillText(text, x + w * 0.5, y + h * 0.5 + 1);
  }

  _renderPausedOverlay(ctx, game, level) {
    ctx.fillStyle = 'rgba(6, 9, 20, 0.68)';
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    const bx = 128;
    const by = 78;
    const bw = 320;
    const bh = 166;
    this._drawBevelBox(ctx, bx, by, bw, bh, '#13192e', '#3a4978', '#090d1a', '#ffd43b');

    // Retro blue header ribbon
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(bx + 4, by + 4, bw - 8, 34);
    ctx.fillStyle = '#60a5fa';
    ctx.fillRect(bx + 4, by + 4, bw - 8, 2);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `15px ${PIXEL_FONT}`;
    ctx.fillStyle = '#090d1a';
    ctx.fillText('PAUSED', VIRTUAL_WIDTH * 0.5 + 2, by + 23);
    ctx.fillStyle = '#ffd43b';
    ctx.fillText('PAUSED', VIRTUAL_WIDTH * 0.5, by + 21);

    ctx.font = `7px ${PIXEL_FONT}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(
      this._clipText(`W${level.world}-${level.stage}: ${level.name.toUpperCase()}`, 34),
      VIRTUAL_WIDTH * 0.5,
      by + 58
    );

    const timeLeft = Math.max(0, Math.ceil((game.remainingTicks || 0) / 60));
    const hasCp = Boolean(
      game.activeCheckpoint && game.activeCheckpoint.levelNum === level.levelNum
    );
    ctx.font = `6px ${PIXEL_FONT}`;
    ctx.fillStyle = hasCp ? '#86efac' : '#cbd5e1';
    ctx.fillText(
      `TIME: ${String(timeLeft).padStart(3, '0')}  |  ${hasCp ? 'CHECKPOINT ACTIVE' : `DEATHS: ${game.saveManager.getDeathsForLevel(level.levelNum)}`}`,
      VIRTUAL_WIDTH * 0.5,
      by + 78
    );

    // 3 clickable beveled buttons: RESUME, RESET, MAP
    const px = game.input.pointer.x;
    const py = game.input.pointer.y;
    const resumeHover = px >= 146 && px <= 244 && py >= 178 && py <= 208;
    const resetHover = px >= 252 && px <= 338 && py >= 178 && py <= 208;
    const mapHover = px >= 346 && px <= 430 && py >= 178 && py <= 208;

    this._drawBevelBox(
      ctx,
      146,
      178,
      98,
      30,
      resumeHover ? '#51cf66' : '#2f9e44',
      '#b2f2bb',
      '#14532d'
    );
    ctx.font = `6px ${PIXEL_FONT}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText('RESUME [P]', 195, 194);

    this._drawBevelBox(
      ctx,
      252,
      178,
      86,
      30,
      resetHover ? '#3b82f6' : '#1d4ed8',
      '#93c5fd',
      '#1e3a8a'
    );
    ctx.fillStyle = '#ffffff';
    ctx.fillText('RESET [R]', 295, 194);

    this._drawBevelBox(
      ctx,
      346,
      178,
      84,
      30,
      mapHover ? '#3b4a78' : '#232c4a',
      '#64748b',
      '#0f172a'
    );
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('MAP [ESC]', 388, 194);

    ctx.font = `5px ${PIXEL_FONT}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('PRESS P OR SPACE TO RESUME', VIRTUAL_WIDTH * 0.5, by + 150);
  }

  _renderDyingOverlay(ctx, game, level) {
    // Keep frozen world dimly visible behind the card and leave top-right clear for Laughing GIF
    ctx.fillStyle = 'rgba(6, 9, 20, 0.54)';
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    const bx = 54;
    const by = 104;
    const bw = 344;
    const bh = 140;
    const cx = bx + bw * 0.5;
    this._drawBevelBox(ctx, bx, by, bw, bh, '#13192e', '#475569', '#090d1a', '#ff595e');

    // Crimson header ribbon
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(bx + 4, by + 4, bw - 8, 30);
    ctx.fillStyle = '#f87171';
    ctx.fillRect(bx + 4, by + 4, bw - 8, 2);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `13px ${PIXEL_FONT}`;
    ctx.fillStyle = '#2b0909';
    ctx.fillText('FROG OUT!', cx + 2, by + 21);
    ctx.fillStyle = '#fef08a';
    ctx.fillText('FROG OUT!', cx, by + 19);

    // Cause roast line
    ctx.font = `6px ${PIXEL_FONT}`;
    ctx.fillStyle = '#ffffff';
    const roastLine = (game.lastDeathRoast || 'OUCH! TRY AGAIN!').toUpperCase();
    ctx.fillText(this._clipText(roastLine, 42), cx, by + 50);

    // Respawn destination status (Midway Flag vs Start)
    const hasCp = Boolean(
      game.activeCheckpoint && game.activeCheckpoint.levelNum === level.levelNum
    );
    ctx.font = `6px ${PIXEL_FONT}`;
    ctx.fillStyle = hasCp ? '#86efac' : '#93c5fd';
    ctx.fillText(
      hasCp
        ? 'RESPAWN: MIDWAY FLAG  |  KEEP GOING!'
        : `W${level.world}-${level.stage}  |  DEATHS: ${game.saveManager.getDeathsForLevel(level.levelNum)}`,
      cx,
      by + 68
    );

    // Pulsing instruction prompt
    const pulse = Math.floor(game.tickCount / 18) % 2 === 0;
    ctx.font = `6px ${PIXEL_FONT}`;
    ctx.fillStyle = pulse ? '#ffd43b' : '#fde047';
    ctx.fillText('HIT RESET (R) OR SPACE TO RESUME', cx, by + 86);

    // Clickable RESET / MAP buttons
    const px = game.input.pointer.x;
    const py = game.input.pointer.y;
    const retryHover = px >= 72 && px <= 252 && py >= 202 && py <= 230;
    const mapHover = px >= 266 && px <= 380 && py >= 202 && py <= 230;

    this._drawBevelBox(
      ctx,
      72,
      202,
      180,
      28,
      retryHover ? '#51cf66' : '#2f9e44',
      '#b2f2bb',
      '#14532d'
    );
    ctx.font = `7px ${PIXEL_FONT}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText('RESET / PLAY [R]', 162, 217);

    this._drawBevelBox(
      ctx,
      266,
      202,
      114,
      28,
      mapHover ? '#3b4a78' : '#232c4a',
      '#64748b',
      '#0f172a'
    );
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('MAP [ESC]', 323, 217);
  }

  _renderClearOverlay(ctx, game, level) {
    // Dim backdrop + animated celebratory stars
    ctx.fillStyle = 'rgba(6, 9, 20, 0.65)';
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    for (let i = 0; i < 16; i++) {
      const sx = ((i * 73 + game.tickCount * 1.4) % VIRTUAL_WIDTH);
      const sy = ((i * 41 + game.tickCount * 1.8) % VIRTUAL_HEIGHT);
      ctx.fillStyle = i % 2 === 0 ? '#ffd43b' : '#69db7c';
      ctx.fillRect(Math.round(sx), Math.round(sy), 3, 3);
    }

    const bx = 98;
    const by = 68;
    const bw = VIRTUAL_WIDTH - 196;
    const bh = 182;
    this._drawBevelBox(ctx, bx, by, bw, bh, '#13192e', '#3a4978', '#090d1a', '#ffd43b');

    // Gold ribbon header
    ctx.fillStyle = '#15803d';
    ctx.fillRect(bx + 4, by + 4, bw - 8, 34);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(bx + 4, by + 4, bw - 8, 2);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const isFinalClear = level.levelNum === 60;
    ctx.font = `15px ${PIXEL_FONT}`;
    ctx.fillStyle = '#052e16';
    ctx.fillText(isFinalClear ? 'YOU BEAT RIBBIT RAGE!' : 'COURSE CLEAR!', VIRTUAL_WIDTH * 0.5 + 2, by + 23);
    ctx.fillStyle = '#fef08a';
    ctx.fillText(isFinalClear ? 'YOU BEAT RIBBIT RAGE!' : 'COURSE CLEAR!', VIRTUAL_WIDTH * 0.5, by + 21);

    ctx.font = `8px ${PIXEL_FONT}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${level.world}-${level.stage}: ${level.name.toUpperCase()}`, VIRTUAL_WIDTH * 0.5, by + 62);

    const lvlDeaths = game.saveManager.getDeathsForLevel(level.levelNum);
    const rank = isFinalClear
      ? { label: `TOTAL DEATHS: ${game.saveManager.data.totalDeaths} - LEGEND!`, color: '#ffd43b' }
      : lvlDeaths === 0
        ? { label: 'RANK: FROG GOD', color: '#ffd43b' }
        : lvlDeaths <= 5
          ? { label: 'RANK: LUCKY HOPPER', color: '#69db7c' }
          : { label: 'RANK: CERTIFIED TROLLED', color: '#ff8787' };

    ctx.font = `7px ${PIXEL_FONT}`;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(
      `SCORE: ${game.saveManager.data.score || 0} (+${game.lastClearBonus || 0})  |  DEATHS: ${lvlDeaths}`,
      VIRTUAL_WIDTH * 0.5,
      by + 84
    );

    const timeStr = `${(game.lastClearTimeSec || 0).toFixed(1)}s`;
    const bestLabel = game.lastClearIsNewBest ? ' (NEW BEST!)' : '';
    ctx.font = `6px ${PIXEL_FONT}`;
    ctx.fillStyle = game.lastClearIsNewBest ? '#4ade80' : '#93c5fd';
    ctx.fillText(`CLEAR TIME: ${timeStr}${bestLabel}`, VIRTUAL_WIDTH * 0.5, by + 100);

    if (game.lastClearWasDeathless) {
      this._drawMiniCrown(ctx, VIRTUAL_WIDTH * 0.5 - 92, by + 111);
      ctx.font = `7px ${PIXEL_FONT}`;
      ctx.fillStyle = '#ffd43b';
      ctx.fillText('DEATHLESS CROWN EARNED!', VIRTUAL_WIDTH * 0.5 + 8, by + 116);
    } else {
      ctx.font = `7px ${PIXEL_FONT}`;
      ctx.fillStyle = rank.color;
      ctx.fillText(rank.label, VIRTUAL_WIDTH * 0.5, by + 116);
    }

    // Clickable Next / Map buttons
    const nextHover =
      game.input.pointer.x >= 134 &&
      game.input.pointer.x <= 306 &&
      game.input.pointer.y >= 198 &&
      game.input.pointer.y <= 228;
    const mapHover =
      game.input.pointer.x >= 322 &&
      game.input.pointer.x <= 442 &&
      game.input.pointer.y >= 198 &&
      game.input.pointer.y <= 228;

    this._drawBevelBox(
      ctx,
      134,
      198,
      172,
      30,
      nextHover ? '#51cf66' : '#2f9e44',
      '#b2f2bb',
      '#14532d'
    );
    ctx.font = `7px ${PIXEL_FONT}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(isFinalClear ? 'WORLD MAP [ENTER]' : 'NEXT LEVEL [ENTER]', 220, 214);

    this._drawBevelBox(
      ctx,
      322,
      198,
      120,
      30,
      mapHover ? '#3b4a78' : '#232c4a',
      '#64748b',
      '#0f172a'
    );
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('MAP [ESC]', 382, 214);
  }

  _renderTitle(ctx, game) {
    const theme = WORLD_THEMES[1];
    this._renderBackdrop(ctx, theme, 1, game.tickCount * 0.55, game.tickCount);

    // Classic Mario ground strip at bottom
    const cols = Math.ceil(VIRTUAL_WIDTH / TILE_SIZE);
    for (let col = 0; col < cols; col++) {
      this._drawTile(
        ctx,
        { kind: 'ground', crumbleTicks: 0 },
        col * TILE_SIZE,
        VIRTUAL_HEIGHT - 32,
        theme,
        game.tickCount
      );
      this._drawTile(
        ctx,
        { kind: 'brick', crumbleTicks: 0 },
        col * TILE_SIZE,
        VIRTUAL_HEIGHT - 16,
        theme,
        game.tickCount
      );
    }

    // Decorative green warp pipe on right with smug meme peeking out
    const peek = Math.max(0, Math.sin(game.tickCount * 0.045) * 16);
    drawMemePortrait(ctx, 'smugFrog', 452, VIRTUAL_HEIGHT - 64 - peek, 1.5);
    this._drawTile(ctx, { kind: 'pipeTop', crumbleTicks: 0 }, 448, VIRTUAL_HEIGHT - 64, theme, game.tickCount);
    this._drawTile(ctx, { kind: 'pipeTop', crumbleTicks: 0 }, 464, VIRTUAL_HEIGHT - 64, theme, game.tickCount);
    this._drawTile(ctx, { kind: 'pipeBody', crumbleTicks: 0 }, 448, VIRTUAL_HEIGHT - 48, theme, game.tickCount);
    this._drawTile(ctx, { kind: 'pipeBody', crumbleTicks: 0 }, 464, VIRTUAL_HEIGHT - 48, theme, game.tickCount);

    // Floating decorative ?-blocks on left
    const bounce = Math.abs(Math.sin(game.tickCount * 0.08)) > 0.9 ? -3 : 0;
    this._drawTile(ctx, { kind: 'brick', crumbleTicks: 0 }, 86, 214, theme, game.tickCount);
    this._drawTile(ctx, { kind: 'question', used: false, crumbleTicks: 0 }, 102, 214 + bounce, theme, game.tickCount);
    this._drawTile(ctx, { kind: 'brick', crumbleTicks: 0 }, 118, 214, theme, game.tickCount);

    // Classic Mario-inspired beveled wooden/terracotta title plaque
    const px = 76;
    const py = 28;
    const pw = VIRTUAL_WIDTH - 152;
    const ph = 104;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(px + 5, py + 6, pw, ph);
    this._drawBevelBox(ctx, px, py, pw, ph, '#c84c0c', '#f4a261', '#6b1f00', '#2b0d00');
    ctx.strokeStyle = '#ffd43b';
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 5, py + 5, pw - 10, ph - 10);

    // Corner gold bolts
    ctx.fillStyle = '#ffd43b';
    ctx.fillRect(px + 9, py + 9, 4, 4);
    ctx.fillRect(px + pw - 13, py + 9, 4, 4);
    ctx.fillRect(px + 9, py + ph - 13, 4, 4);
    ctx.fillRect(px + pw - 13, py + ph - 13, 4, 4);

    // Multicolor retro extruded pixel title "RIBBIT RAGE"
    const letters = 'RIBBIT RAGE';
    ctx.font = `26px ${PIXEL_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const spacing = 31;
    const startLetterX = VIRTUAL_WIDTH * 0.5 - ((letters.length - 1) * spacing) * 0.5;
    let colorIdx = 0;
    for (let i = 0; i < letters.length; i++) {
      if (letters[i] === ' ') continue;
      const lx = startLetterX + i * spacing;
      const ly = py + 44 + Math.round(Math.sin(game.tickCount * 0.08 + i * 0.6) * 2);
      ctx.fillStyle = '#1c0800';
      ctx.fillText(letters[i], lx + 3, ly + 3);
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#1c0800';
      ctx.strokeText(letters[i], lx, ly);
      ctx.fillStyle = LOGO_COLORS[colorIdx % LOGO_COLORS.length];
      ctx.fillText(letters[i], lx, ly);
      colorIdx += 1;
    }

    // Subtitle badge inside plaque
    ctx.fillStyle = '#3d1300';
    ctx.fillRect(px + 34, py + 76, pw - 68, 18);
    ctx.font = `7px ${PIXEL_FONT}`;
    ctx.fillStyle = '#ffd43b';
    ctx.fillText('6 WORLDS • 60 LEVELS • LETHAL MEMES', VIRTUAL_WIDTH * 0.5, py + 86);

    // Hopping demo frog hitting the ?-block
    const hopY = Math.abs(Math.sin(game.tickCount * 0.08)) * 36;
    drawFrogSprite(
      ctx,
      { alive: true, grounded: hopY < 3, vx: 60, facing: 1, gravityDir: 1, scaleX: 1, scaleY: 1, w: 13, h: 14, animTimer: game.tickCount * 0.2 },
      103,
      VIRTUAL_HEIGHT - 46 - hopY,
      game.saveManager.data.equippedSkin
    );

    // Raised clickable PLAY button
    const btnX = 178;
    const btnY = 160;
    const btnW = 220;
    const btnH = 38;
    const hover =
      game.input.pointer.x >= btnX &&
      game.input.pointer.x <= btnX + btnW &&
      game.input.pointer.y >= btnY &&
      game.input.pointer.y <= btnY + btnH;

    const pulse = Math.floor(game.tickCount / 22) % 2 === 0;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(btnX + 3, btnY + 4, btnW, btnH);
    this._drawBevelBox(
      ctx,
      btnX,
      btnY,
      btnW,
      btnH,
      hover ? '#51cf66' : '#2f9e44',
      '#b2f2bb',
      '#14532d',
      pulse ? '#ffd43b' : '#0b2e13'
    );

    ctx.font = `10px ${PIXEL_FONT}`;
    ctx.fillStyle = '#07240d';
    ctx.fillText('> START GAME', VIRTUAL_WIDTH * 0.5 + 1, btnY + 21);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('> START GAME', VIRTUAL_WIDTH * 0.5, btnY + 19);

    ctx.font = `7px ${PIXEL_FONT}`;
    ctx.fillStyle = '#0f172a';
    ctx.fillText('PRESS ENTER / SPACE OR CLICK', VIRTUAL_WIDTH * 0.5, 218);

    // Stats pill if player already has deaths/clears
    const totalDeaths = game.saveManager.data.totalDeaths;
    const clears = Object.keys(game.saveManager.data.clearedLevels || {}).length;
    if (totalDeaths > 0 || clears > 0) {
      this._drawPill(
        ctx,
        186,
        234,
        204,
        18,
        'rgba(15, 23, 42, 0.78)',
        '#ffd43b',
        `CLEARED: ${clears}/60  •  DEATHS: ${totalDeaths}`
      );
    }
  }

  _renderOverworldMap(ctx, game) {
    const map = game.worldMap;
    const camX = Math.round(map.cameraX);
    const activeNode = map.getNode(map.selectedLevelNum);
    const activeWorld = activeNode.world;
    const worldTheme = WORLD_THEMES[activeWorld] || WORLD_THEMES[1];
    const tabColor = WORLD_TAB_COLORS[activeWorld] || WORLD_TAB_COLORS[1];

    // 1. Scenic Biome Backdrop Regions along the scrolling map
    ctx.fillStyle = worldTheme.skyTop;
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    for (const region of map.worldRegions) {
      const rx = Math.round(region.startX - camX);
      const rw = Math.round(region.endX - region.startX);
      if (rx + rw < -40 || rx > VIRTUAL_WIDTH + 40) continue;

      const rt = WORLD_THEMES[region.world];
      const grad = ctx.createLinearGradient(0, 44, 0, 260);
      grad.addColorStop(0, rt.skyTop);
      grad.addColorStop(1, rt.skyBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(rx, 44, rw + 48, 216);

      // Decorative biome terrain ribbon at bottom of map region
      ctx.fillStyle = rt.hillColor;
      ctx.fillRect(rx, 224, rw + 48, 36);
      ctx.fillStyle = rt.groundTop;
      ctx.fillRect(rx, 224, rw + 48, 5);

      // Scenic hills / spires / arches per biome
      for (let i = 0; i < 4; i++) {
        const dx = rx + 24 + i * 124;
        if (region.world === 1 || region.world === 4) {
          ctx.fillStyle = rt.hillDark;
          ctx.fillRect(dx + 12, 204, 48, 20);
          ctx.fillRect(dx + 22, 192, 28, 12);
        } else if (region.world === 2) {
          ctx.fillStyle = rt.cloudColor;
          ctx.fillRect(dx + 16, 48, 18, 22);
          ctx.fillRect(dx + 20, 70, 10, 12);
        } else if (region.world === 3) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(dx + 8, 76 + (i % 2) * 14, 46, 10);
          ctx.fillRect(dx + 18, 70 + (i % 2) * 14, 24, 8);
        } else if (region.world === 5) {
          ctx.fillStyle = '#3d2563';
          ctx.fillRect(dx + 16, 70, 24, 34);
          ctx.fillStyle = '#f8e16c';
          ctx.fillRect(dx + 20, 75, 6, 10);
          ctx.fillRect(dx + 30, 75, 6, 10);
        } else if (region.world === 6) {
          ctx.fillStyle = '#7f1d1d';
          ctx.fillRect(dx + 12, 208, 44, 16);
          ctx.fillStyle = '#f97316';
          ctx.fillRect(dx + 24, 204, 20, 6);
        }
      }

      // World Banner Signpost painted directly in the biome sky
      ctx.font = `7px ${PIXEL_FONT}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const label = `W${region.world}: ${region.name.toUpperCase()}`;
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(rx + 12, 54, label.length * 7 + 14, 16);
      ctx.fillStyle = WORLD_TAB_COLORS[region.world].light;
      ctx.fillText(label, rx + 19, 59);
    }

    // 2. Winding Mario Path Connectors between all 60 nodes
    for (let i = 0; i < map.nodes.length - 1; i++) {
      const a = map.nodes[i];
      const b = map.nodes[i + 1];
      const ax = Math.round(a.x - camX);
      const bx = Math.round(b.x - camX);
      if (bx < -40 || ax > VIRTUAL_WIDTH + 40) continue;

      const pathUnlocked = game.isLevelUnlocked(b.levelNum);
      const isWorldBridge = a.world !== b.world;

      // Dark road outline
      ctx.strokeStyle = '#090d1a';
      ctx.lineWidth = isWorldBridge ? 9 : 7;
      ctx.beginPath();
      ctx.moveTo(ax, a.y);
      ctx.lineTo(bx, b.y);
      ctx.stroke();

      // Inner road fill (golden paved road when unlocked, dashed slate when locked)
      ctx.save();
      if (!pathUnlocked) {
        ctx.setLineDash([4, 4]);
      }
      ctx.strokeStyle = pathUnlocked
        ? isWorldBridge
          ? '#ffd43b'
          : '#f8e16c'
        : '#475569';
      ctx.lineWidth = isWorldBridge ? 5 : 3;
      ctx.beginPath();
      ctx.moveTo(ax, a.y);
      ctx.lineTo(bx, b.y);
      ctx.stroke();
      ctx.restore();
    }

    // 3. World Gates between World W and World W+1 (require all 10 levels in W cleared!)
    for (const gate of map.gates) {
      const gx = Math.round(gate.x - camX);
      if (gx < -32 || gx > VIRTUAL_WIDTH + 32) continue;
      const open = game.isWorldUnlocked(gate.toWorld);

      // Gate archway pillars
      ctx.fillStyle = open ? '#2f9e44' : '#7f1d1d';
      ctx.fillRect(gx - 12, gate.y - 22, 24, 26);
      ctx.strokeStyle = open ? '#b2f2bb' : '#fca5a5';
      ctx.lineWidth = 2;
      ctx.strokeRect(gx - 11, gate.y - 21, 22, 24);

      if (open) {
        ctx.fillStyle = '#fef08a';
        ctx.font = `6px ${PIXEL_FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`W${gate.toWorld}`, gx, gate.y - 9);
      } else {
        this._drawLockIcon(ctx, gx - 4, gate.y - 14);
      }
    }

    // 4. Stage Nodes (1-1 through 6-10)
    for (const node of map.nodes) {
      const nx = Math.round(node.x - camX);
      const ny = Math.round(node.y);
      if (nx < -24 || nx > VIRTUAL_WIDTH + 24) continue;

      const unlocked = game.isLevelUnlocked(node.levelNum);
      const cleared = game.saveManager.isCleared(node.levelNum);
      const playable = game.hasLevelImplementation(node.levelNum);
      const selected = node.levelNum === map.selectedLevelNum;

      if (node.isBoss) {
        // Boss Castle / Gauntlet Tower Node for every X-10
        const cw = 24;
        const ch = 22;
        ctx.fillStyle = '#090b14';
        ctx.fillRect(nx - 13, ny - 15, cw + 2, ch + 2);
        ctx.fillStyle = cleared ? '#15803d' : unlocked ? '#dc2626' : '#334155';
        ctx.fillRect(nx - 12, ny - 14, cw, ch);
        // Battlements
        ctx.fillStyle = cleared ? '#4ade80' : unlocked ? '#fca5a5' : '#64748b';
        ctx.fillRect(nx - 12, ny - 18, 6, 4);
        ctx.fillRect(nx - 3, ny - 18, 6, 4);
        ctx.fillRect(nx + 6, ny - 18, 6, 4);
        // Arch doorway
        ctx.fillStyle = '#090b14';
        ctx.fillRect(nx - 4, ny - 2, 8, 10);
      } else {
        // Classic Mario Stage Circle Node
        const r = selected ? 10 : 8;
        ctx.fillStyle = '#090b14';
        ctx.beginPath();
        ctx.arc(nx, ny, r + 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = cleared
          ? '#2f9e44'
          : unlocked
            ? playable
              ? '#ef4444'
              : '#f59e0b'
            : '#334155';
        ctx.beginPath();
        ctx.arc(nx, ny, r, 0, Math.PI * 2);
        ctx.fill();

        // Inner highlight dot or star
        ctx.fillStyle = cleared ? '#fef08a' : unlocked ? '#ffffff' : '#64748b';
        ctx.fillRect(nx - 2, ny - 2, 4, 4);
      }

      // Deathless Gold Crown floating above zero-death cleared stages!
      if (game.saveManager.isDeathless(node.levelNum)) {
        this._drawMiniCrown(ctx, nx - 6, ny - (node.isBoss ? 28 : 20));
      }

      // Pulsing golden ring on selected node
      if (selected) {
        const pulse = Math.floor(game.tickCount / 14) % 2 === 0;
        ctx.strokeStyle = pulse ? '#ffd43b' : '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(nx, ny, node.isBoss ? 17 : 13, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Stage number tag under node (clear of pulsing ring)
      ctx.font = `6px ${PIXEL_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const tagY = ny + (node.isBoss ? 15 : 15);
      ctx.fillStyle = '#000';
      ctx.fillText(`${node.world}-${node.stage}`, nx + 1, tagY + 1);
      ctx.fillStyle = unlocked ? '#ffffff' : '#cbd5e1';
      ctx.fillText(`${node.world}-${node.stage}`, nx, tagY);
    }

    // 5. The Hopping Pixel Frog on the Overworld Path!
    const fx = Math.round(map.frogX - camX - 6);
    const fy = Math.round(map.frogY - 22 - map.hopArc);
    // Tiny shadow on path below frog
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(Math.round(map.frogX - camX - 5), Math.round(map.frogY - 4), 10, 3);
    drawFrogSprite(
      ctx,
      {
        alive: true,
        grounded: map.hopProgress >= 1,
        vx: map.hopProgress < 1 ? 80 : 0,
        facing: map.frogFacing,
        gravityDir: 1,
        scaleX: 1,
        scaleY: 1,
        w: 13,
        h: 14,
        animTimer: game.tickCount * 0.15,
      },
      fx,
      fy,
      game.saveManager.data.equippedSkin
    );

    // 6. Top Overworld Header Strip (Current World Name + 6-World Progress Track)
    ctx.fillStyle = 'rgba(9, 12, 24, 0.92)';
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, 44);
    ctx.fillStyle = tabColor.fill;
    ctx.fillRect(0, 42, VIRTUAL_WIDTH, 2);

    const worldCleared = game.getWorldClearedCount(activeWorld);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = `9px ${PIXEL_FONT}`;
    ctx.fillStyle = '#ffd43b';
    ctx.fillText(`WORLD ${activeWorld}: ${activeNode.worldName.toUpperCase()}`, 14, 9);

    ctx.font = `6px ${PIXEL_FONT}`;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(
      `BIOME: ${activeNode.biome.toUpperCase()}  •  WORLD PROGRESS: ${worldCleared}/10 CLEARED`,
      14,
      26
    );

    // Mini 6-World Journey Indicator (top-right)
    for (let w = 1; w <= 6; w++) {
      const px = 420 + (w - 1) * 25;
      const py = 14;
      if (w < 6) {
        ctx.fillStyle = game.isWorldUnlocked(w + 1) ? '#ffd43b' : '#334155';
        ctx.fillRect(px + 14, py + 7, 11, 2);
      }
      const wOpen = game.isWorldUnlocked(w);
      const wDone = game.getWorldClearedCount(w) === 10;
      const isCurrent = w === activeWorld;
      ctx.fillStyle = wDone
        ? '#2f9e44'
        : isCurrent
          ? WORLD_TAB_COLORS[w].fill
          : wOpen
            ? '#3b82f6'
            : '#1e293b';
      ctx.fillRect(px, py, 16, 16);
      ctx.strokeStyle = isCurrent ? '#ffd43b' : '#475569';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 0.5, py + 0.5, 15, 15);
      ctx.textAlign = 'center';
      ctx.font = `6px ${PIXEL_FONT}`;
      ctx.fillStyle = wOpen ? '#ffffff' : '#64748b';
      ctx.fillText(String(w), px + 8, py + 5);
    }

    // 7. Bottom Stage Info & Play Bar
    ctx.fillStyle = 'rgba(9, 12, 24, 0.94)';
    ctx.fillRect(0, 260, VIRTUAL_WIDTH, 60);
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 260, VIRTUAL_WIDTH, 2);

    const nodeUnlocked = game.isLevelUnlocked(activeNode.levelNum);
    const nodePlayable = game.hasLevelImplementation(activeNode.levelNum);
    const nodeCleared = game.saveManager.isCleared(activeNode.levelNum);
    const nodeDeathless = game.saveManager.isDeathless(activeNode.levelNum);
    const nodeBest = game.saveManager.getBestTime(activeNode.levelNum);
    const nodeDeaths = game.saveManager.getDeathsForLevel(activeNode.levelNum);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = `9px ${PIXEL_FONT}`;
    ctx.fillStyle = '#a7f3d0';
    ctx.fillText(
      this._clipText(`${activeNode.world}-${activeNode.stage}: ${activeNode.name.toUpperCase()}`, 26),
      14,
      272
    );

    ctx.font = `6px ${PIXEL_FONT}`;
    ctx.fillStyle = nodeDeathless ? '#ffd43b' : '#e2e8f0';
    const bestChunk = nodeBest !== null ? ` | BEST ${nodeBest.toFixed(1)}s` : '';
    const statusText = nodeCleared
      ? `${nodeDeathless ? '* CROWN' : '* CLEARED'}${bestChunk} | D:${nodeDeaths}`
      : nodeUnlocked && nodePlayable
        ? `UNLOCKED | DEATHS: ${nodeDeaths} | COINS: ${game.saveManager.data.coinsBalance || 0}`
        : 'LOCKED - CLEAR PREVIOUS LEVEL';
    ctx.fillText(this._clipText(statusText, 40), 14, 294);

    // Clickable SKINS, TROPHY, and PLAY buttons on bottom-right
    const px = game.input.pointer.x;
    const py = game.input.pointer.y;
    const skinsHover = px >= 288 && px <= 364 && py >= 272 && py <= 308;
    const trophyHover = px >= 370 && px <= 446 && py >= 272 && py <= 308;

    this._drawBevelBox(
      ctx,
      288,
      272,
      76,
      36,
      skinsHover ? '#9333ea' : '#6b21a8',
      '#d8b4fe',
      '#3b0764'
    );
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `7px ${PIXEL_FONT}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText('SKINS', 326, 285);
    ctx.font = `5px ${PIXEL_FONT}`;
    ctx.fillStyle = '#fef08a';
    ctx.fillText(`${game.saveManager.data.coinsBalance || 0}c [K]`, 326, 299);

    this._drawBevelBox(
      ctx,
      370,
      272,
      76,
      36,
      trophyHover ? '#d97706' : '#92400e',
      '#fde68a',
      '#451a03'
    );
    ctx.font = `6px ${PIXEL_FONT}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText('TROPHY', 408, 285);
    ctx.font = `5px ${PIXEL_FONT}`;
    ctx.fillStyle = '#fef08a';
    ctx.fillText(`${game.saveManager.getUnlockedAchievementCount()}/12 [T]`, 408, 299);

    const canPlay = nodeUnlocked && nodePlayable;
    this._drawBevelBox(
      ctx,
      VIRTUAL_WIDTH - 124,
      272,
      110,
      36,
      canPlay ? '#2f9e44' : '#334155',
      canPlay ? '#8ce99a' : '#475569',
      canPlay ? '#14532d' : '#1e293b'
    );
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `8px ${PIXEL_FONT}`;
    ctx.fillStyle = canPlay ? '#ffffff' : '#cbd5e1';
    ctx.fillText(canPlay ? '> PLAY' : nodeUnlocked ? 'SOON' : 'LOCKED', VIRTUAL_WIDTH - 69, 290);

    // Show toast over Overworld Map if frog bumps a locked gate/node
    if (game.toast && game.toast.ticks > 0) {
      this._renderToast(ctx, game.toast);
    }
  }

  _renderWorldProgressMap(ctx, game) {
    // Deep retro sea/parchment sky backdrop for full 6-world overview
    const bg = ctx.createLinearGradient(0, 0, 0, VIRTUAL_HEIGHT);
    bg.addColorStop(0, '#0f1c3d');
    bg.addColorStop(0.55, '#172b59');
    bg.addColorStop(1, '#0d1833');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    // Subtle animated ocean/star sparkles
    for (let i = 0; i < 24; i++) {
      const sx = (i * 59 + Math.floor(game.tickCount * 0.2)) % VIRTUAL_WIDTH;
      const sy = 52 + ((i * 37) % 210);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(147,197,253,0.35)' : 'rgba(255,255,255,0.18)';
      ctx.fillRect(sx, sy, 3, 2);
    }

    // 1. Top Overall Progress Bar
    const totalClears = game.getTotalClearedCount();
    const pct = Math.round((totalClears / 60) * 100);
    const unlockedWorlds = game.getUnlockedWorldCount();

    ctx.fillStyle = 'rgba(7, 10, 22, 0.94)';
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, 48);
    ctx.fillStyle = '#ffd43b';
    ctx.fillRect(0, 46, VIRTUAL_WIDTH, 2);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = `10px ${PIXEL_FONT}`;
    ctx.fillStyle = '#ffd43b';
    ctx.fillText('WORLD MAP - OVERALL PROGRESS', 14, 9);

    ctx.font = `7px ${PIXEL_FONT}`;
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(
      `LEVELS: ${totalClears}/60 (${pct}%) | SCORE: ${game.saveManager.data.score || 0} | DEATHS: ${game.saveManager.data.totalDeaths}`,
      14,
      27
    );

    // Mini completion progress gauge top-right
    const barX = 434;
    const barY = 10;
    const barW = 128;
    const barH = 12;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = '#40c057';
    ctx.fillRect(barX + 1, barY + 1, Math.round((barW - 2) * (totalClears / 60)), barH - 2);
    ctx.strokeStyle = '#ffd43b';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX + 0.5, barY + 0.5, barW - 1, barH - 1);

    // 2. Winding 6-World Island Positions (S-curve: W1->W2->W3 top, W4->W5->W6 bottom)
    const stops = [
      { world: 1, x: 102, y: 112 },
      { world: 2, x: 288, y: 102 },
      { world: 3, x: 474, y: 116 },
      { world: 4, x: 474, y: 214 },
      { world: 5, x: 288, y: 224 },
      { world: 6, x: 102, y: 214 },
    ];

    // Connect worlds with classic Mario dashed/paved roads
    for (let i = 0; i < stops.length - 1; i++) {
      const a = stops[i];
      const b = stops[i + 1];
      const open = game.isWorldUnlocked(b.world);

      ctx.strokeStyle = '#070a14';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      ctx.save();
      if (!open) ctx.setLineDash([5, 5]);
      ctx.strokeStyle = open ? '#ffd43b' : '#475569';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.restore();
    }

    const currentWorld = Math.ceil((game.worldMap.selectedLevelNum || 1) / 10);

    // 3. Render each World Island Card + 10-level progress pips
    for (const stop of stops) {
      const w = stop.world;
      const meta = game.catalog.worlds[w - 1];
      const c = WORLD_TAB_COLORS[w];
      const clearedCount = game.getWorldClearedCount(w);
      const unlocked = game.isWorldUnlocked(w);
      const complete = clearedCount === 10;
      const isHere = w === currentWorld;

      const cardW = 152;
      const cardH = 74;
      const cx = Math.round(stop.x - cardW * 0.5);
      const cy = Math.round(stop.y - cardH * 0.5);

      const hover =
        game.input.pointer.x >= cx &&
        game.input.pointer.x <= cx + cardW &&
        game.input.pointer.y >= cy &&
        game.input.pointer.y <= cy + cardH;

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(cx + 3, cy + 4, cardW, cardH);

      // Island Card Frame
      this._drawBevelBox(
        ctx,
        cx,
        cy,
        cardW,
        cardH,
        unlocked ? (hover ? c.fill : c.dark) : '#181e30',
        unlocked ? c.light : '#334155',
        '#090c18',
        isHere ? '#ffd43b' : unlocked ? c.light : '#334155'
      );

      // Header strip inside card
      ctx.fillStyle = unlocked ? c.fill : '#252d45';
      ctx.fillRect(cx + 3, cy + 3, cardW - 6, 17);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = `7px ${PIXEL_FONT}`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`WORLD ${w}`, cx + 8, cy + 8);

      ctx.textAlign = 'right';
      ctx.font = `6px ${PIXEL_FONT}`;
      if (complete) {
        ctx.fillStyle = '#bbf7d0';
        ctx.fillText('10/10 *', cx + cardW - 8, cy + 9);
      } else if (unlocked) {
        ctx.fillStyle = '#fef08a';
        ctx.fillText(`${clearedCount}/10`, cx + cardW - 8, cy + 9);
      } else {
        this._drawLockIcon(ctx, cx + cardW - 16, cy + 6);
      }

      // World Name
      ctx.textAlign = 'center';
      ctx.font = `6px ${PIXEL_FONT}`;
      ctx.fillStyle = unlocked ? '#ffffff' : '#94a3b8';
      ctx.fillText(this._clipText(meta.name.toUpperCase(), 21), stop.x, cy + 27);

      // Biome Subtitle + Deathless Crown count
      const worldCrowns = game.saveManager.getWorldDeathlessCount(w);
      ctx.font = `5px ${PIXEL_FONT}`;
      ctx.fillStyle = worldCrowns > 0 ? '#ffd43b' : unlocked ? c.light : '#64748b';
      ctx.fillText(
        worldCrowns > 0 ? `${meta.biome.toUpperCase()} • ${worldCrowns} CROWNS` : meta.biome.toUpperCase(),
        stop.x,
        cy + 40
      );

      // 10 Individual Stage Progress Pips (stages 1..10)
      const pipStartX = cx + 11;
      const pipY = cy + 54;
      for (let s = 1; s <= 10; s++) {
        const lvlNum = (w - 1) * 10 + s;
        const px = pipStartX + (s - 1) * 13;
        const lvlCleared = game.saveManager.isCleared(lvlNum);
        const lvlOpen = game.isLevelUnlocked(lvlNum);
        ctx.fillStyle = lvlCleared
          ? '#40c057'
          : lvlOpen
            ? '#ffd43b'
            : '#1e293b';
        ctx.fillRect(px, pipY, 10, 10);
        ctx.strokeStyle = s === 10 ? '#f43f5e' : '#090c18';
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 0.5, pipY + 0.5, 9, 9);
      }

      // Standing pixel Frog on player's active World!
      if (isHere) {
        const bob = Math.abs(Math.sin(game.tickCount * 0.12)) * 4;
        drawFrogSprite(
          ctx,
          {
            alive: true,
            grounded: bob < 1,
            vx: 0,
            facing: w <= 3 ? 1 : -1,
            gravityDir: 1,
            scaleX: 1,
            scaleY: 1,
            w: 13,
            h: 14,
            animTimer: game.tickCount * 0.15,
          },
          cx + 58,
          cy - 13 - bob,
          game.saveManager.data.equippedSkin
        );
      }
    }

    // 4. Bottom Action Hint Strip
    ctx.fillStyle = 'rgba(7, 10, 22, 0.94)';
    ctx.fillRect(0, 282, VIRTUAL_WIDTH, 38);
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 282, VIRTUAL_WIDTH, 2);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `7px ${PIXEL_FONT}`;
    ctx.fillStyle = '#fde047';
    ctx.fillText('CLICK AN UNLOCKED WORLD TO JUMP THERE  |  ESC / MAP: BACK', VIRTUAL_WIDTH * 0.5, 301);

    if (game.toast && game.toast.ticks > 0) {
      this._renderToast(ctx, game.toast);
    }
  }

  _renderIntroCard(ctx, game) {
    const level = game.currentLevel;
    const c = WORLD_TAB_COLORS[level.world] || WORLD_TAB_COLORS[1];
    ctx.fillStyle = '#070912';
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    // Biome accent stripes
    ctx.fillStyle = c.fill;
    ctx.fillRect(0, 74, VIRTUAL_WIDTH, 4);
    ctx.fillRect(0, 240, VIRTUAL_WIDTH, 4);
    ctx.fillStyle = c.dark;
    ctx.fillRect(0, 78, VIRTUAL_WIDTH, 162);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `14px ${PIXEL_FONT}`;
    ctx.fillStyle = '#000';
    ctx.fillText(`WORLD ${level.world}-${level.stage}`, VIRTUAL_WIDTH * 0.5 + 2, 108);
    ctx.fillStyle = '#ffd43b';
    ctx.fillText(`WORLD ${level.world}-${level.stage}`, VIRTUAL_WIDTH * 0.5, 106);

    ctx.font = `8px ${PIXEL_FONT}`;
    ctx.fillStyle = c.light;
    ctx.fillText(level.worldName.toUpperCase(), VIRTUAL_WIDTH * 0.5, 134);

    ctx.font = `11px ${PIXEL_FONT}`;
    ctx.fillStyle = '#000';
    ctx.fillText(`"${level.name.toUpperCase()}"`, VIRTUAL_WIDTH * 0.5 + 2, 168);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`"${level.name.toUpperCase()}"`, VIRTUAL_WIDTH * 0.5, 166);

    drawFrogSprite(
      ctx,
      { alive: true, grounded: true, vx: 0, facing: 1, gravityDir: 1, scaleX: 1, scaleY: 1, w: 13, h: 14, animTimer: 0 },
      VIRTUAL_WIDTH * 0.5 - 46,
      198,
      game.saveManager.data.equippedSkin
    );

    ctx.font = `8px ${PIXEL_FONT}`;
    ctx.fillStyle = '#fef08a';
    ctx.fillText(`x ${game.saveManager.data.totalDeaths} DEATHS`, VIRTUAL_WIDTH * 0.5 + 24, 206);

    ctx.font = `6px ${PIXEL_FONT}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('PRESS SPACE TO SKIP', VIRTUAL_WIDTH * 0.5, 272);
  }

  _drawMiniCrown(ctx, x, y) {
    const cx = Math.round(x);
    const cy = Math.round(y);
    ctx.fillStyle = '#422006';
    ctx.fillRect(cx - 1, cy + 2, 14, 7);
    ctx.fillStyle = '#ffd43b';
    ctx.fillRect(cx, cy + 3, 12, 5);
    ctx.fillRect(cx, cy, 3, 3);
    ctx.fillRect(cx + 4, cy - 1, 4, 4);
    ctx.fillRect(cx + 9, cy, 3, 3);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(cx + 5, cy + 4, 2, 2);
  }

  _renderAchievementBanner(ctx, banner) {
    const { ach, ticks } = banner;
    const slide = ticks > 150 ? (ticks - 150) * 3 : ticks < 15 ? (15 - ticks) * 3 : 0;
    const bw = 290;
    const bh = 32;
    const bx = Math.round((VIRTUAL_WIDTH - bw) * 0.5);
    const by = 6 - slide;

    this._drawBevelBox(ctx, bx, by, bw, bh, '#1e1b4b', '#ffd43b', '#090d1a', '#ffd43b');
    this._drawMiniCrown(ctx, bx + 10, by + 11);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = `5px ${PIXEL_FONT}`;
    ctx.fillStyle = '#ffd43b';
    ctx.fillText('TROPHY UNLOCKED!', bx + 30, by + 6);

    ctx.font = `7px ${PIXEL_FONT}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(this._clipText(ach.title.toUpperCase(), 26), bx + 30, by + 17);
  }

  _renderShop(ctx, game) {
    // Rich dark arcade velvet backdrop
    ctx.fillStyle = '#0c1024';
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    // Top Header Strip
    ctx.fillStyle = '#181e3a';
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, 44);
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(0, 42, VIRTUAL_WIDTH, 2);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `11px ${PIXEL_FONT}`;
    ctx.fillStyle = '#ffd43b';
    ctx.fillText('FROG SKINS SHOP', 16, 22);

    const balance = game.saveManager.data.coinsBalance || 0;
    this._drawPill(ctx, 250, 12, 134, 20, '#2e1065', '#ffd43b', `COINS: ${balance}`);

    const px = game.input.pointer.x;
    const py = game.input.pointer.y;
    const backHover = px >= 472 && px <= 562 && py >= 10 && py <= 34;
    this._drawBevelBox(
      ctx,
      472,
      10,
      90,
      24,
      backHover ? '#3b4a78' : '#232c4a',
      '#64748b',
      '#0f172a'
    );
    ctx.textAlign = 'center';
    ctx.font = `6px ${PIXEL_FONT}`;
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('BACK [ESC]', 517, 23);

    // 4x2 Skin Cards Grid
    const equipped = game.saveManager.data.equippedSkin || 'classic';
    for (let i = 0; i < FROG_SKINS.length; i++) {
      const skin = FROG_SKINS[i];
      const col = i % 4;
      const row = Math.floor(i / 4);
      const cx = 17 + col * 138;
      const cy = 58 + row * 102;
      const cw = 128;
      const ch = 92;

      const unlocked = game.saveManager.isSkinUnlocked(skin.id);
      const isEquipped = equipped === skin.id;
      const selected = game.shopIndex === i;
      const hover = px >= cx && px <= cx + cw && py >= cy && py <= cy + ch;

      this._drawBevelBox(
        ctx,
        cx,
        cy,
        cw,
        ch,
        isEquipped ? '#14532d' : hover || selected ? '#1f294d' : '#13192e',
        isEquipped ? '#4ade80' : selected ? '#ffd43b' : '#334155',
        '#070a14',
        selected ? '#ffd43b' : isEquipped ? '#4ade80' : '#334155'
      );

      // Animated frog skin preview (2x scaled!)
      const hop = selected || isEquipped ? Math.abs(Math.sin(game.tickCount * 0.12)) * 5 : 0;
      ctx.save();
      ctx.translate(cx + cw * 0.5, cy + 34 - hop);
      ctx.scale(2, 2);
      drawFrogSprite(
        ctx,
        {
          alive: true,
          grounded: hop < 1,
          vx: selected ? 40 : 0,
          facing: 1,
          gravityDir: 1,
          scaleX: 1,
          scaleY: 1,
          w: 13,
          h: 14,
          animTimer: game.tickCount * 0.15,
        },
        -6.5,
        -7,
        skin.id
      );
      ctx.restore();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `6px ${PIXEL_FONT}`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(this._clipText(skin.name.toUpperCase(), 16), cx + cw * 0.5, cy + 62);

      // Status / Buy pill
      let badgeBg = '#7f1d1d';
      let badgeFg = '#fca5a5';
      let badgeText = `${skin.cost} COINS`;
      if (isEquipped) {
        badgeBg = '#15803d';
        badgeFg = '#bbf7d0';
        badgeText = 'EQUIPPED';
      } else if (unlocked) {
        badgeBg = '#1d4ed8';
        badgeFg = '#bfdbfe';
        badgeText = 'EQUIP';
      } else if (balance >= skin.cost) {
        badgeBg = '#ca8a04';
        badgeFg = '#fef9c3';
        badgeText = `BUY ${skin.cost}c`;
      } else if (skin.freeCondition) {
        badgeText = skin.tag;
      }

      this._drawPill(ctx, cx + 10, cy + 72, cw - 20, 14, badgeBg, badgeFg, badgeText);
    }

    // Bottom hint strip
    ctx.fillStyle = 'rgba(7, 10, 22, 0.94)';
    ctx.fillRect(0, 282, VIRTUAL_WIDTH, 38);
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 282, VIRTUAL_WIDTH, 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `6px ${PIXEL_FONT}`;
    ctx.fillStyle = '#fde047';
    ctx.fillText('CLICK OR PRESS ENTER TO BUY / EQUIP  •  COLLECT COINS IN LEVELS!', VIRTUAL_WIDTH * 0.5, 301);

    if (game.toast && game.toast.ticks > 0) {
      this._renderToast(ctx, game.toast);
    }
  }

  _renderTrophies(ctx, game) {
    ctx.fillStyle = '#0c1024';
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    // Top Header Strip
    ctx.fillStyle = '#181e3a';
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, 44);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 42, VIRTUAL_WIDTH, 2);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `10px ${PIXEL_FONT}`;
    ctx.fillStyle = '#ffd43b';
    ctx.fillText('TROPHY CABINET', 16, 22);

    const unlockedCount = game.saveManager.getUnlockedAchievementCount();
    const crownCount = game.saveManager.getDeathlessCount();
    this._drawPill(
      ctx,
      206,
      12,
      248,
      20,
      '#1e293b',
      '#fde047',
      `TROPHIES ${unlockedCount}/12 • CROWNS ${crownCount}/60`
    );

    const px = game.input.pointer.x;
    const py = game.input.pointer.y;
    const backHover = px >= 472 && px <= 562 && py >= 10 && py <= 34;
    this._drawBevelBox(
      ctx,
      472,
      10,
      90,
      24,
      backHover ? '#3b4a78' : '#232c4a',
      '#64748b',
      '#0f172a'
    );
    ctx.textAlign = 'center';
    ctx.font = `6px ${PIXEL_FONT}`;
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('BACK [ESC]', 517, 23);

    // 2 columns x 6 rows of Achievements
    for (let i = 0; i < ACHIEVEMENTS.length; i++) {
      const ach = ACHIEVEMENTS[i];
      const col = i % 2;
      const row = Math.floor(i / 2);
      const cx = 16 + col * 276;
      const cy = 54 + row * 37;
      const cw = 268;
      const ch = 32;
      const done = game.saveManager.isAchievementUnlocked(ach.id);

      this._drawBevelBox(
        ctx,
        cx,
        cy,
        cw,
        ch,
        done ? '#172554' : '#111629',
        done ? '#ffd43b' : '#28324d',
        '#070a14',
        done ? '#ffd43b' : '#1e293b'
      );

      if (done) {
        this._drawMiniCrown(ctx, cx + 8, cy + 12);
      } else {
        this._drawLockIcon(ctx, cx + 10, cy + 11);
      }

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = `6px ${PIXEL_FONT}`;
      ctx.fillStyle = done ? '#ffd43b' : '#94a3b8';
      ctx.fillText(ach.title.toUpperCase(), cx + 28, cy + 6);

      ctx.font = `5px ${PIXEL_FONT}`;
      ctx.fillStyle = done ? '#e2e8f0' : '#64748b';
      ctx.fillText(this._clipText(ach.desc.toUpperCase(), 38), cx + 28, cy + 19);
    }

    // Bottom hint strip
    ctx.fillStyle = 'rgba(7, 10, 22, 0.94)';
    ctx.fillRect(0, 282, VIRTUAL_WIDTH, 38);
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 282, VIRTUAL_WIDTH, 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `6px ${PIXEL_FONT}`;
    ctx.fillStyle = '#fde047';
    ctx.fillText('CLEAR STAGES WITH 0 DEATHS TO EARN GOLD CROWNS!  •  ESC: BACK', VIRTUAL_WIDTH * 0.5, 301);
  }
}
