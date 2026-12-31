import { Entity } from './Entity.js';
import { TILE_SIZE } from '../core/constants.js';

/**
 * Interactive Mario-inspired level tiles:
 * ground, brick, question, used, crumble, fakeSolid, ice, conveyor, moving, pipeTop, pipeBody, lava
 */
export class Tile extends Entity {
  constructor({
    col,
    row,
    kind = 'ground',
    solid = true,
    lethal = false,
    tag = null,
    conveyorSpeed = 0,
    moveRangeX = 0,
    moveRangeY = 0,
    moveSpeed = 1.4,
    crumbleDelay = 16,
    mysteryType = null,
  }) {
    super({
      x: col * TILE_SIZE,
      y: row * TILE_SIZE,
      w: TILE_SIZE,
      h: TILE_SIZE,
      active: true,
      solid,
      lethal,
      tag,
    });
    this.col = col;
    this.row = row;
    this.originX = this.x;
    this.originY = this.y;
    this.kind = kind;
    this.mysteryType = mysteryType;

    // Animation & behavior state
    this.bonkOffset = 0;
    this.bonkVel = 0;
    this.used = false;
    this.revealed = kind !== 'invisible';

    // Crumbling tile
    this.crumbleDelay = crumbleDelay;
    this.crumbleTicks = -1;
    this.falling = false;

    // Conveyor
    this.conveyorSpeed = conveyorSpeed;

    // Moving lift
    this.moveRangeX = moveRangeX;
    this.moveRangeY = moveRangeY;
    this.moveSpeed = moveSpeed;
    this.movePhase = 0;
    this.dx = 0;
    this.dy = 0;

    // Slide animation (for triggered moving/vanishing floor trolls)
    this.slideVx = 0;
    this.slideVy = 0;
    this.slideTicks = 0;
  }

  onStep(_level, eventBus) {
    if (this.kind === 'crumble' && this.crumbleTicks < 0 && !this.falling) {
      this.crumbleTicks = this.crumbleDelay;
      eventBus.emit('sfx:play', 'crumble');
    }
  }

  reveal(eventBus) {
    if (this.revealed) return;
    this.revealed = true;
    this.solid = true;
    this.bonkOffset = -6;
    eventBus.emit('sfx:play', 'bonk');
    eventBus.emit('tile:bonk', { tile: this, revealed: true });
  }

  onBonk(level, eventBus) {
    if (this.kind === 'question' && !this.used) {
      this.used = true;
      this.bonkOffset = -5;
      eventBus.emit('sfx:play', 'bonk');
      eventBus.emit('tile:bonk', { tile: this, level });
      eventBus.emit('question:open', { tile: this, level });
    } else if (this.kind === 'brick' || this.kind === 'question') {
      this.bonkOffset = -3;
      eventBus.emit('sfx:play', 'bonk');
      eventBus.emit('tile:bonk', { tile: this, level });
    }
  }

  startFall() {
    this.falling = true;
    this.solid = false;
    this.vy = 20;
  }

  startSlide(vx, vy, ticks = 35) {
    this.slideVx = vx;
    this.slideVy = vy;
    this.slideTicks = ticks;
  }

  update(dt) {
    this.dx = 0;
    this.dy = 0;
    if (!this.active) return;

    if (this.bonkOffset < 0) {
      this.bonkOffset = Math.min(0, this.bonkOffset + 40 * dt);
    }

    if (this.crumbleTicks > 0) {
      this.crumbleTicks -= 1;
      if (this.crumbleTicks === 0) {
        this.startFall();
      }
    }

    if (this.falling) {
      this.vy += 680 * dt;
      this.y += this.vy * dt;
      if (this.y > 420) {
        this.active = false;
      }
      return;
    }

    if (this.slideTicks > 0) {
      this.slideTicks -= 1;
      this.dx = this.slideVx * dt;
      this.dy = this.slideVy * dt;
      this.x += this.dx;
      this.y += this.dy;
      return;
    }

    if (this.kind === 'moving' && (this.moveRangeX !== 0 || this.moveRangeY !== 0)) {
      const prevX = this.x;
      const prevY = this.y;
      this.movePhase += this.moveSpeed * dt;
      this.x = this.originX + Math.sin(this.movePhase) * this.moveRangeX;
      this.y = this.originY + Math.sin(this.movePhase) * this.moveRangeY;
      this.dx = this.x - prevX;
      this.dy = this.y - prevY;
    }
  }
}
