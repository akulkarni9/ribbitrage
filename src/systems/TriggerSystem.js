import { TILE_SIZE } from '../core/constants.js';
import { aabbOverlap } from './PhysicsSystem.js';

/**
 * Evaluates declarative level triggers (zones, idle timers, jump counts,
 * goal proximity, bonk events, death streaks) and dispatches actions.
 */
export class TriggerSystem {
  constructor(eventBus, scheduler) {
    this.eventBus = eventBus;
    this.scheduler = scheduler;
    this.idleTicks = 0;
    this.elapsedTicks = 0;
  }

  reset() {
    this.idleTicks = 0;
    this.elapsedTicks = 0;
  }

  update(level, player, context) {
    if (!level || !player || !player.alive) return;

    this.elapsedTicks += 1;

    if (Math.abs(player.vx) < 8 && Math.abs(player.vy) < 8) {
      this.idleTicks += 1;
    } else {
      this.idleTicks = 0;
    }

    for (const trig of level.triggers) {
      if (trig.fired && !trig.repeatable) continue;
      if (trig.cooldown > 0) {
        trig.cooldown -= 1;
        continue;
      }

      if (this._matches(trig, level, player, context)) {
        trig.fired = true;
        if (trig.repeatable) {
          trig.cooldown = trig.cooldownTicks || 45;
        }
        this._dispatch(trig, level, player, context);
      }
    }
  }

  onTileBonk(tag, level, player, context) {
    if (!level) return;
    for (const trig of level.triggers) {
      if (trig.fired && !trig.repeatable) continue;
      if (trig.when === 'tileBonk' && (!trig.tag || trig.tag === tag)) {
        trig.fired = true;
        this._dispatch(trig, level, player, context);
      }
    }
  }

  _matches(trig, level, player, context) {
    switch (trig.when) {
      case 'zone': {
        const z = {
          x: trig.x * TILE_SIZE,
          y: trig.y * TILE_SIZE,
          w: (trig.w || 1) * TILE_SIZE,
          h: (trig.h || 1) * TILE_SIZE,
        };
        return aabbOverlap(player, z);
      }
      case 'xPast':
        return player.x >= trig.col * TILE_SIZE;
      case 'jumpCount':
        return player.jumpCount >= (trig.count || 1);
      case 'doubleJump':
        return player.doubleJumpCount >= (trig.count || 1);
      case 'idle': {
        const limit = trig.ticks || context.difficulty.hesitationTicks;
        return this.idleTicks >= limit;
      }
      case 'approachGoal': {
        if (!level.goal) return false;
        const dx = Math.abs(level.goal.x - player.x);
        return dx <= (trig.distTiles || 3) * TILE_SIZE;
      }
      case 'elapsed':
        return this.elapsedTicks >= (trig.ticks || 60);
      case 'deathStreak':
        return context.levelDeaths >= (trig.minDeaths || 1);
      default:
        return false;
    }
  }

  _dispatch(trig, level, player, context) {
    const actions = Array.isArray(trig.do) ? trig.do : [trig.do];
    for (const action of actions) {
      const delay = action.delayTicks ?? 0;
      const run = () => {
        if (context.isLevelActive && !context.isLevelActive()) return;
        this.eventBus.emit('trigger:action', { action, level, player });
      };
      if (delay > 0) {
        this.scheduler.after(delay, run, 'level');
      } else {
        run();
      }
    }
  }
}
