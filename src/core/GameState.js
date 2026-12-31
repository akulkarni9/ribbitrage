import { STATES } from './constants.js';

/**
 * Finite State Machine for top-level screen and gameplay states.
 */
export class GameState {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.current = STATES.TITLE;
    this.previous = null;
    this.stateTicks = 0;
  }

  transition(nextState, payload = {}) {
    if (this.current === nextState && !payload.force) return;
    this.previous = this.current;
    this.current = nextState;
    this.stateTicks = 0;
    this.eventBus.emit('state:change', {
      from: this.previous,
      to: this.current,
      ...payload,
    });
  }

  is(state) {
    return this.current === state;
  }

  tick() {
    this.stateTicks += 1;
  }
}
