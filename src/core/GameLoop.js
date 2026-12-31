import { FIXED_DT, MAX_FRAME_DT } from './constants.js';

/**
 * Fixed-timestep 60Hz game loop driven by requestAnimationFrame.
 */
export class GameLoop {
  constructor({ onUpdate, onRender }) {
    this.onUpdate = onUpdate;
    this.onRender = onRender;
    this.running = false;
    this.rafId = null;
    this.lastTime = 0;
    this.accumulator = 0;
    this.tickCount = 0;
    this.fps = 60;
    this._fpsFrames = 0;
    this._fpsTimer = 0;

    this._frame = this._frame.bind(this);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.accumulator = 0;
    this.rafId = requestAnimationFrame(this._frame);
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _frame(now) {
    if (!this.running) return;

    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const clampedDt = Math.min(Math.max(rawDt, 0), MAX_FRAME_DT);

    this._fpsFrames += 1;
    this._fpsTimer += clampedDt;
    if (this._fpsTimer >= 0.5) {
      this.fps = Math.round(this._fpsFrames / this._fpsTimer);
      this._fpsFrames = 0;
      this._fpsTimer = 0;
    }

    this.accumulator += clampedDt;
    while (this.accumulator >= FIXED_DT) {
      this.tickCount += 1;
      this.onUpdate(FIXED_DT, this.tickCount);
      this.accumulator -= FIXED_DT;
    }

    const alpha = this.accumulator / FIXED_DT;
    this.onRender(alpha);

    this.rafId = requestAnimationFrame(this._frame);
  }
}
