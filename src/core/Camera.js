import { VIRTUAL_HEIGHT, VIRTUAL_WIDTH } from './constants.js';

/**
 * Super Mario-style horizontal side-scrolling camera with deadzone,
 * forward lookahead, optional SMB1 left-edge lock, autoscroll, and shake.
 */
export class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.worldWidth = VIRTUAL_WIDTH;
    this.worldHeight = VIRTUAL_HEIGHT;

    this.lockLeftEdge = false;
    this.lockedMinX = 0;
    this.autoscrollSpeed = 0;

    // Screen shake state
    this.shakeTicks = 0;
    this.shakeIntensity = 0;
    this.shakeX = 0;
    this.shakeY = 0;
  }

  configure({ worldWidth, worldHeight, lockLeftEdge = false, autoscrollSpeed = 0 }) {
    this.worldWidth = Math.max(VIRTUAL_WIDTH, worldWidth);
    this.worldHeight = Math.max(VIRTUAL_HEIGHT, worldHeight);
    this.lockLeftEdge = lockLeftEdge;
    this.autoscrollSpeed = autoscrollSpeed;
    this.lockedMinX = 0;
    this.x = 0;
    this.y = 0;
    this.shakeTicks = 0;
    this.shakeX = 0;
    this.shakeY = 0;
  }

  snapTo(target) {
    if (!target) return;
    const desiredX = target.x - VIRTUAL_WIDTH * 0.32;
    this.x = this._clampX(desiredX);
    if (this.lockLeftEdge) {
      this.lockedMinX = this.x;
    }
  }

  shake(intensity = 4, ticks = 12) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTicks = Math.max(this.shakeTicks, ticks);
  }

  update(target, dt) {
    if (this.autoscrollSpeed !== 0) {
      this.x += this.autoscrollSpeed * dt;
      if (this.lockLeftEdge) {
        this.lockedMinX = Math.max(this.lockedMinX, this.x);
      }
    } else if (target) {
      // Mario-style horizontal deadzone: frog sits around 30%-42% when running right
      const leftBound = this.x + VIRTUAL_WIDTH * 0.26;
      const rightBound = this.x + VIRTUAL_WIDTH * 0.42;
      let targetX = this.x;

      if (target.x > rightBound) {
        targetX = target.x - VIRTUAL_WIDTH * 0.42;
      } else if (target.x < leftBound && !this.lockLeftEdge) {
        targetX = target.x - VIRTUAL_WIDTH * 0.26;
      }

      // Smooth damped pan for authentic Mario glide
      this.x += (targetX - this.x) * 0.18;
    }

    this.x = this._clampX(this.x);
    if (this.lockLeftEdge) {
      this.lockedMinX = Math.max(this.lockedMinX, this.x);
    }

    if (this.shakeTicks > 0) {
      this.shakeTicks -= 1;
      const mag = this.shakeIntensity * (this.shakeTicks / 12 + 0.25);
      this.shakeX = Math.round((Math.random() * 2 - 1) * mag);
      this.shakeY = Math.round((Math.random() * 2 - 1) * mag);
      if (this.shakeTicks === 0) {
        this.shakeIntensity = 0;
        this.shakeX = 0;
        this.shakeY = 0;
      }
    }
  }

  _clampX(x) {
    const minX = this.lockLeftEdge ? this.lockedMinX : 0;
    const maxX = Math.max(0, this.worldWidth - VIRTUAL_WIDTH);
    return Math.max(minX, Math.min(maxX, x));
  }

  get renderX() {
    return Math.round(this.x) + this.shakeX;
  }

  get renderY() {
    return Math.round(this.y) + this.shakeY;
  }

  screenToWorld(sx, sy) {
    return { x: sx + this.x, y: sy + this.y };
  }

  worldToScreen(wx, wy) {
    return { x: wx - this.x, y: wy - this.y };
  }
}
