import { Entity } from './Entity.js';

/**
 * First-class Canvas Meme Entity with real hitboxes and troll behaviors:
 * - slamDown: Impact-font block slams downward like a Thwomp
 * - zoomExpand: Pixel reaction portrait zooms into play
 * - booChase: World 5 Boo-style meme (freezes when faced, lunges when turned away)
 * - slideBounce: World 4 icy ricochet meme
 * - fakeModal: Lethal fake "COURSE CLEAR!" or dialog popup
 * - hudDrop: World 6 detached HUD text plummeting from the top bar
 * - carryover: World 3 persistent death roast (hazard or solid stepping stone)
 */
export class LethalMeme extends Entity {
  constructor({
    x = 0,
    y = 0,
    w = 72,
    h = 26,
    behavior = 'slamDown',
    caption = 'SKILL ISSUE',
    subCaption = '',
    portrait = 'smugFrog',
    bgColor = '#1b1d2b',
    accentColor = '#ff595e',
    lethal = true,
    solid = false,
    persistOnRespawn = false,
    speed = 190,
    vx = 0,
    vy = 0,
    targetX = null,
    targetY = null,
    hudSlot = null,
    tag = null,
  } = {}) {
    super({ x, y, w, h, vx, vy, active: true, solid, lethal, tag });
    this.behavior = behavior;
    this.caption = caption;
    this.subCaption = subCaption;
    this.portrait = portrait;
    this.bgColor = bgColor;
    this.accentColor = accentColor;
    this.persistOnRespawn = persistOnRespawn;
    this.speed = speed;
    this.targetX = targetX;
    this.targetY = targetY;
    this.hudSlot = hudSlot;

    this.ageTicks = 0;
    this.scale = behavior === 'zoomExpand' ? 0.2 : 1;
    this.landed = false;
    this.shy = false;
    this.warningTicks = behavior === 'hudDrop' ? 24 : 0;
    this.reason = 'meme';
  }

  getHitbox() {
    // Slightly inset for fair visual-to-hitbox feel
    return {
      x: this.x + 2,
      y: this.y + 2,
      w: Math.max(6, this.w - 4),
      h: Math.max(6, this.h - 4),
    };
  }

  update(dt, player, level, camera, eventBus) {
    if (!this.active) return;
    this.ageTicks += 1;

    switch (this.behavior) {
      case 'slamDown': {
        if (!this.landed) {
          this.vy = Math.min(440, this.vy + 1100 * dt);
          this.y += this.vy * dt;
          const stopY = this.targetY ?? level.worldHeight - 48 - this.h;
          if (this.y >= stopY) {
            this.y = stopY;
            this.vy = 0;
            this.landed = true;
            camera?.shake(5, 14);
            eventBus?.emit('sfx:play', 'vineBoom');
          }
        }
        break;
      }

      case 'zoomExpand': {
        this.scale = Math.min(1, this.scale + 2.8 * dt);
        if (this.targetX !== null) {
          this.x += (this.targetX - this.x) * Math.min(1, 5.5 * dt);
        }
        if (this.targetY !== null) {
          this.y += (this.targetY - this.y) * Math.min(1, 5.5 * dt);
        }
        break;
      }

      case 'booChase': {
        if (!player || !player.alive) break;
        const dx = player.cx - this.cx;
        const dy = player.cy - this.cy;
        // Player is facing the meme if facing points toward the meme
        const playerLookingAtMe =
          (player.facing > 0 && this.cx > player.cx) ||
          (player.facing < 0 && this.cx < player.cx);

        this.shy = playerLookingAtMe;
        if (!this.shy) {
          const dist = Math.hypot(dx, dy) || 1;
          const spd = this.speed;
          this.vx = (dx / dist) * spd;
          this.vy = (dy / dist) * spd;
          this.x += this.vx * dt;
          this.y += this.vy * dt;
        } else {
          this.vx = 0;
          this.vy = 0;
        }
        break;
      }

      case 'slideBounce': {
        this.x += this.vx * dt;
        const minX = this.targetX ?? 16;
        const maxX = this.targetY ?? level.worldWidth - this.w - 16;
        if (this.x <= minX) {
          this.x = minX;
          this.vx = Math.abs(this.vx);
        } else if (this.x >= maxX) {
          this.x = maxX;
          this.vx = -Math.abs(this.vx);
        }
        break;
      }

      case 'fakeModal': {
        if (this.ageTicks < 18) {
          this.scale = Math.min(1, 0.35 + this.ageTicks * 0.04);
        } else if (!this.landed) {
          this.vy = Math.min(320, this.vy + 750 * dt);
          this.y += this.vy * dt;
          if (this.targetY !== null && this.y >= this.targetY) {
            this.y = this.targetY;
            this.vy = 0;
            this.landed = true;
            camera?.shake(4, 10);
            eventBus?.emit('sfx:play', 'vineBoom');
          }
        }
        break;
      }

      case 'hudDrop': {
        if (this.warningTicks > 0) {
          this.warningTicks -= 1;
          // Rumble slightly before dropping
          this.x += this.warningTicks % 2 === 0 ? 1 : -1;
          if (this.warningTicks === 0) {
            eventBus?.emit('sfx:play', 'vineBoom');
          }
        } else if (!this.landed) {
          this.vy = Math.min(410, this.vy + 980 * dt);
          this.y += this.vy * dt;
          const floorY = this.targetY ?? level.worldHeight - 32 - this.h;
          if (this.y >= floorY) {
            this.y = floorY;
            this.vy = 0;
            this.landed = true;
            camera?.shake(5, 12);
          }
        }
        break;
      }

      case 'carryover':
      default:
        // Static persistent roast block
        break;
    }
  }
}
