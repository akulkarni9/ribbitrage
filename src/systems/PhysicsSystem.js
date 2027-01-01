import { PHYSICS } from '../core/constants.js';

/**
 * Axis-aligned bounding box overlap test.
 */
export function aabbOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

/**
 * Handles player movement, coyote time, jump buffering, variable jump height,
 * corner correction, ice/conveyor physics, gravity flips, and collision checks.
 */
export class PhysicsSystem {
  constructor(eventBus) {
    this.eventBus = eventBus;
  }

  update(level, player, input, camera, dt) {
    if (!player || !player.alive) return;

    const gDir = player.gravityDir; // 1 = normal, -1 = upside-down

    // Carry player on moving platform from previous tick
    if (player.standingTile && player.standingTile.active) {
      player.x += player.standingTile.dx || 0;
      player.y += player.standingTile.dy || 0;
    }

    // Determine ground traction & conveyor push
    const onIce = player.grounded && player.standingTile?.kind === 'ice';
    const conveyorVx =
      player.grounded && player.standingTile?.conveyorSpeed
        ? player.standingTile.conveyorSpeed
        : 0;

    // Horizontal acceleration & friction
    const axis = input.moveAxis;
    if (axis !== 0) {
      player.facing = axis > 0 ? 1 : -1;
    }

    const accel = player.grounded
      ? onIce
        ? PHYSICS.ICE_ACCEL
        : PHYSICS.GROUND_ACCEL
      : PHYSICS.AIR_ACCEL;
    const decel = player.grounded
      ? onIce
        ? PHYSICS.ICE_DECEL
        : PHYSICS.GROUND_DECEL
      : PHYSICS.AIR_DECEL;

    const targetVx = axis * PHYSICS.MOVE_SPEED;
    if (axis !== 0) {
      const rate = Math.sign(targetVx) !== Math.sign(player.vx) && player.vx !== 0 && !onIce
        ? accel * 1.35
        : accel;
      player.vx = moveToward(player.vx, targetVx, rate * dt);
    } else {
      player.vx = moveToward(player.vx, 0, decel * dt);
    }

    // Coyote time & air-jump refill
    if (player.grounded) {
      player.coyoteTicks = PHYSICS.COYOTE_TICKS;
      player.airJumpsLeft = PHYSICS.MAX_JUMPS - 1;
    } else if (player.coyoteTicks > 0) {
      player.coyoteTicks -= 1;
    }

    // Jump execution (coyote time + jump buffer + mid-air double jump)
    if (input.jumpBuffered) {
      if (player.coyoteTicks > 0) {
        player.vy = PHYSICS.JUMP_VELOCITY * gDir;
        player.grounded = false;
        player.standingTile = null;
        player.coyoteTicks = 0;
        player.jumpCount += 1;
        player.stretch(0.76, 1.3);
        input.consumeJumpBuffer();
        this.eventBus.emit('player:jump', { count: player.jumpCount, double: false });
      } else if (player.airJumpsLeft > 0) {
        player.vy = PHYSICS.DOUBLE_JUMP_VELOCITY * gDir;
        player.airJumpsLeft -= 1;
        player.grounded = false;
        player.standingTile = null;
        player.jumpCount += 1;
        player.doubleJumpCount += 1;
        player.stretch(0.72, 1.34);
        input.consumeJumpBuffer();
        this.eventBus.emit('player:jump', { count: player.jumpCount, double: true });
      }
    }

    // Variable jump height (cut velocity when jump button released early)
    if (input.jumpJustReleased && player.vy * gDir < 0) {
      player.vy *= PHYSICS.JUMP_CUT_MULT;
    }

    // Gravity with lighter apex hang-time
    const nearApex = !player.grounded && Math.abs(player.vy) < PHYSICS.APEX_VY_THRESHOLD;
    const grav = PHYSICS.GRAVITY * (nearApex ? PHYSICS.APEX_GRAVITY_MULT : 1);
    player.vy += grav * gDir * dt;
    if (gDir > 0) {
      player.vy = Math.min(player.vy, PHYSICS.MAX_FALL_SPEED);
    } else {
      player.vy = Math.max(player.vy, -PHYSICS.MAX_FALL_SPEED);
    }

    // Collect solid colliders (solid tiles + solid non-lethal or platform memes)
    const solids = this._collectSolids(level);

    // --- X AXIS RESOLUTION ---
    player.x += (player.vx + conveyorVx) * dt;

    // Respect locked left camera edge (SMB1 / World 3 troll)
    const minLeftX = camera.lockLeftEdge ? camera.lockedMinX : 0;
    if (player.x < minLeftX) {
      player.x = minLeftX;
      if (player.vx < 0) player.vx = 0;
    }
    if (player.x + player.w > level.worldWidth) {
      player.x = level.worldWidth - player.w;
      if (player.vx > 0) player.vx = 0;
    }

    for (const s of solids) {
      if (aabbOverlap(player, s)) {
        if (player.vx + conveyorVx > 0) {
          player.x = s.x - player.w;
        } else if (player.vx + conveyorVx < 0) {
          player.x = s.x + s.w;
        }
        player.vx = 0;
      }
    }

    // --- Y AXIS RESOLUTION ---
    const prevY = player.y;
    const wasGrounded = player.grounded;
    player.grounded = false;
    player.standingTile = null;
    player.y += player.vy * dt;

    // Kaizo Invisible Troll Blocks: reveal and bonk ONLY when jumped into from underneath!
    if (player.vy * gDir < 0) {
      for (const t of level.tiles) {
        if (!t.active || t.kind !== 'invisible' || t.revealed) continue;
        if (!aabbOverlap(player, t)) continue;
        const enteredFromUnderneath =
          gDir > 0 ? prevY >= t.y + t.h - 4 : prevY + player.h <= t.y + 4;
        if (enteredFromUnderneath) {
          t.reveal(this.eventBus);
          player.y = gDir > 0 ? t.y + t.h : t.y - player.h;
          player.vy = 45 * gDir;
          player.stretch(1.28, 0.72);
          break;
        }
      }
    }

    for (const s of solids) {
      if (!aabbOverlap(player, s)) continue;

      const movingTowardFloor = player.vy * gDir > 0;
      const movingTowardCeiling = player.vy * gDir < 0;

      if (movingTowardFloor) {
        if (gDir > 0) {
          player.y = s.y - player.h;
        } else {
          player.y = s.y + s.h;
        }
        if (!wasGrounded && Math.abs(player.vy) > 90) {
          player.stretch(1.26, 0.76);
        }
        player.vy = 0;
        player.grounded = true;
        player.standingTile = s;
        if (s.onStep) s.onStep(level, this.eventBus);
      } else if (movingTowardCeiling) {
        // Mario-style corner correction: nudge around edge if clipping <= 4px
        const nudged = this._tryCornerCorrection(player, s, solids);
        if (nudged) continue;

        if (gDir > 0) {
          player.y = s.y + s.h;
        } else {
          player.y = s.y - player.h;
        }
        player.vy = 0;
        if (s.onBonk) {
          s.onBonk(level, this.eventBus);
        }
      }
    }

    // Pit / out-of-bounds death
    if (player.y > level.worldHeight + 24 || player.y + player.h < -40) {
      this.eventBus.emit('player:die', { reason: 'pit', x: player.x, y: player.y });
      return;
    }

    // Forgiving player hurtbox (inset 2px) for fair troll platforming
    const hurtbox = {
      x: player.x + 2,
      y: player.y + 2,
      w: Math.max(4, player.w - 4),
      h: Math.max(4, player.h - 3),
    };

    // Check collectible coins & trap coins (real, lethal Fool's Gold, and score-tax!)
    if (level.coins && level.coins.length > 0) {
      for (const coin of level.coins) {
        if (!coin.active) continue;
        if (!aabbOverlap(player, coin)) continue;
        coin.active = false;
        if (coin.kind === 'trapLethal') {
          this.eventBus.emit('coin:trap', { coin, kind: 'lethal' });
          this.eventBus.emit('player:die', {
            reason: 'coin',
            source: coin,
            x: player.x,
            y: player.y,
          });
          return;
        }
        if (coin.kind === 'trapTax') {
          this.eventBus.emit('coin:trap', { coin, kind: 'tax' });
        } else {
          this.eventBus.emit('coin:collect', { coin });
        }
      }
    }

    // Check lethal hazards (supports multi-orb firebars via hitsPlayer!)
    for (const h of level.hazards) {
      if (!h.active || !h.lethal) continue;
      const hit = h.hitsPlayer
        ? h.hitsPlayer(hurtbox)
        : aabbOverlap(hurtbox, h.getHitbox ? h.getHitbox() : h);
      if (hit) {
        this.eventBus.emit('player:die', {
          reason: h.reason || 'hazard',
          source: h,
          x: player.x,
          y: player.y,
        });
        return;
      }
    }

    // Check lethal memes (skip solid-only stepping-stone memes unless lethal)
    for (const m of level.memes) {
      if (!m.active || !m.lethal) continue;
      if (aabbOverlap(hurtbox, m.getHitbox ? m.getHitbox() : m)) {
        this.eventBus.emit('player:die', {
          reason: m.reason || 'meme',
          source: m,
          x: player.x,
          y: player.y,
        });
        return;
      }
    }

    // Check Boss stomp combat & boss projectiles
    if (level.boss && level.boss.alive) {
      const boss = level.boss;
      for (const proj of boss.projectiles) {
        if (!proj.active) continue;
        if (aabbOverlap(hurtbox, proj)) {
          this.eventBus.emit('player:die', { reason: 'boss', source: boss, x: player.x, y: player.y });
          return;
        }
      }
      const contact = boss.checkPlayerContact(player);
      if (contact === 'stomp' || contact === 'bounceOnly') {
        player.vy = -275 * gDir;
        player.grounded = false;
        player.airJumpsLeft = PHYSICS.MAX_JUMPS - 1;
        player.stretch(0.76, 1.32);
        if (contact === 'stomp') {
          this.eventBus.emit('boss:stomp', { boss });
        }
      } else if (contact === 'hit') {
        this.eventBus.emit('player:die', { reason: 'boss', source: boss, x: player.x, y: player.y });
        return;
      }
    }

    // Check midway checkpoint mini-flag
    if (level.checkpoint && !level.checkpoint.activated && aabbOverlap(player, level.checkpoint)) {
      level.checkpoint.activated = true;
      this.eventBus.emit('level:checkpoint', { checkpoint: level.checkpoint });
    }

    // Check goal flagpole / warp pipe (locked behind barrier while boss is alive!)
    if (level.goal && level.goal.active && !level.goal.isIntangible && aabbOverlap(player, level.goal)) {
      if (level.boss && level.boss.alive) {
        player.x = level.goal.x - player.w - 2;
        player.vx = -90;
        this.eventBus.emit('goal:locked', { boss: level.boss });
        return;
      }
      if (level.goal.isTouchLethal && level.goal.isTouchLethal(player)) {
        this.eventBus.emit('player:die', {
          reason: 'spike',
          source: level.goal,
          x: player.x,
          y: player.y,
        });
        return;
      }
      this.eventBus.emit('level:goal', { goal: level.goal });
    }
  }

  _collectSolids(level) {
    const list = [];
    for (const t of level.tiles) {
      if (t.active && t.solid) list.push(t);
    }
    for (const m of level.memes) {
      if (m.active && m.solid && !m.lethal) list.push(m);
    }
    return list;
  }

  _tryCornerCorrection(player, blocker, solids) {
    const maxNudge = PHYSICS.CORNER_CORRECTION_PX;
    const leftOverlap = blocker.x + blocker.w - player.x;
    const rightOverlap = player.x + player.w - blocker.x;

    let nudgeX = 0;
    if (rightOverlap > 0 && rightOverlap <= maxNudge) {
      nudgeX = -rightOverlap;
    } else if (leftOverlap > 0 && leftOverlap <= maxNudge) {
      nudgeX = leftOverlap;
    } else {
      return false;
    }

    const testBox = {
      x: player.x + nudgeX,
      y: player.y,
      w: player.w,
      h: player.h,
    };
    for (const s of solids) {
      if (aabbOverlap(testBox, s)) return false;
    }
    player.x += nudgeX;
    return true;
  }
}

function moveToward(current, target, maxDelta) {
  if (Math.abs(target - current) <= maxDelta) return target;
  return current + Math.sign(target - current) * maxDelta;
}
