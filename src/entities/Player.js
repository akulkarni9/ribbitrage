import { Entity } from './Entity.js';

/**
 * Expressive pixel-art Troll Frog player entity with squash-and-stretch
 * animation, gravity-flip support, and instant ragdoll death animation.
 */
export class Player extends Entity {
  constructor(x, y) {
    super({ x, y, w: 13, h: 14, active: true, solid: false, lethal: false });
    this.spawnX = x;
    this.spawnY = y;

    this.alive = true;
    this.grounded = false;
    this.standingTile = null;
    this.coyoteTicks = 0;
    this.airJumpsLeft = 1;
    this.facing = 1; // 1 = right, -1 = left
    this.gravityDir = 1; // 1 = down, -1 = up
    this.jumpCount = 0;
    this.doubleJumpCount = 0;

    // Animation & juice
    this.scaleX = 1;
    this.scaleY = 1;
    this.animTimer = 0;
    this.deathSpin = 0;
  }

  reset(x = this.spawnX, y = this.spawnY) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.alive = true;
    this.grounded = false;
    this.standingTile = null;
    this.coyoteTicks = 0;
    this.airJumpsLeft = 1;
    this.facing = 1;
    this.gravityDir = 1;
    this.jumpCount = 0;
    this.doubleJumpCount = 0;
    this.scaleX = 1;
    this.scaleY = 1;
    this.animTimer = 0;
    this.deathSpin = 0;
  }

  stretch(sx, sy) {
    this.scaleX = sx;
    this.scaleY = sy;
  }

  kill() {
    if (!this.alive) return;
    this.alive = false;
    this.vx = -this.facing * 55;
    this.vy = -190 * this.gravityDir;
    this.stretch(1.35, 0.65);
  }

  updateAnim(dt) {
    // Ease squash-and-stretch back to (1, 1)
    this.scaleX += (1 - this.scaleX) * 0.24;
    this.scaleY += (1 - this.scaleY) * 0.24;

    if (!this.alive) {
      this.vy += 820 * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.deathSpin += 0.32;
      return;
    }

    if (this.grounded && Math.abs(this.vx) > 12) {
      this.animTimer += dt * 12;
    } else {
      this.animTimer += dt * 3;
    }
  }
}
