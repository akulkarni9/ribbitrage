/**
 * Deterministic tick-based delayed action scheduler (replaces setTimeout/setInterval).
 */
export class ActionScheduler {
  constructor() {
    this.tasks = [];
    this._nextId = 1;
  }

  /**
   * Run `fn` after `delayTicks` fixed 60Hz ticks.
   */
  after(delayTicks, fn, tag = 'level') {
    const id = this._nextId++;
    this.tasks.push({
      id,
      remaining: Math.max(0, Math.round(delayTicks)),
      interval: 0,
      fn,
      tag,
      cancelled: false,
    });
    return id;
  }

  /**
   * Run `fn` every `intervalTicks` fixed ticks until cancelled.
   */
  every(intervalTicks, fn, tag = 'level') {
    const id = this._nextId++;
    const interval = Math.max(1, Math.round(intervalTicks));
    this.tasks.push({
      id,
      remaining: interval,
      interval,
      fn,
      tag,
      cancelled: false,
    });
    return id;
  }

  cancel(id) {
    for (const task of this.tasks) {
      if (task.id === id) task.cancelled = true;
    }
  }

  cancelByTag(tag) {
    for (const task of this.tasks) {
      if (task.tag === tag) task.cancelled = true;
    }
  }

  clear() {
    this.tasks.length = 0;
  }

  update() {
    if (this.tasks.length === 0) return;

    const active = [];
    for (const task of this.tasks) {
      if (task.cancelled) continue;
      task.remaining -= 1;
      if (task.remaining <= 0) {
        task.fn();
        if (!task.cancelled && task.interval > 0) {
          task.remaining = task.interval;
          active.push(task);
        }
      } else {
        active.push(task);
      }
    }
    this.tasks = active;
  }
}
