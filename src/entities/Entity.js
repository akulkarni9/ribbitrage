/**
 * Base class for all world-space entities with AABB hitboxes.
 */
export class Entity {
  constructor({
    x = 0,
    y = 0,
    w = 16,
    h = 16,
    vx = 0,
    vy = 0,
    active = true,
    solid = false,
    lethal = false,
    tag = null,
  } = {}) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.vx = vx;
    this.vy = vy;
    this.active = active;
    this.solid = solid;
    this.lethal = lethal;
    this.tag = tag;
  }

  get cx() {
    return this.x + this.w * 0.5;
  }

  get cy() {
    return this.y + this.h * 0.5;
  }

  getHitbox() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }
}
