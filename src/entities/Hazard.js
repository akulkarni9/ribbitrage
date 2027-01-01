import { Entity } from './Entity.js';
import { TILE_SIZE } from '../core/constants.js';
import { aabbOverlap } from '../systems/PhysicsSystem.js';

/**
 * Physical hazards: static/sliding spikes, lava, physics-driven mystery box traps
 * (troll mushrooms, chasing mushrooms, fake stars), and kinetic dynamic traps:
 * - saw: spinning buzzsaw patrolling along a horizontal or vertical rail
 * - thwomp: reactive stone crusher that slams when frog walks under, pauses, and rises
 * - firebar: classic Mario rotating fireball chain with per-orb hitboxes
 * - popSpike: rhythmic retracting floor spike with warning glint
 * - rocket: angry-eyed horizontal missile that respawns on a loop
 * - trollCloud: innocent-looking puffy cloud that reveals a smug face and drops traps
 */
export class Hazard extends Entity {
  constructor({
    x,
    y,
    w = TILE_SIZE,
    h = TILE_SIZE,
    kind = 'spike',
    dir = 'up',
    vx = 0,
    vy = 0,
    gravity = 0,
    reason = 'spike',
    tag = null,
    active = true,
    lethal = true,
    physicsItem = false,
    riseTicks = 0,
    // Dynamic trap configs
    patrolAxis = 'x',
    patrolMin = null,
    patrolMax = null,
    speed = 75,
    cycleTicks = 120,
    phaseOffset = 0,
    armCount = 4,
    orbitSpeed = 2.1,
    floorY = null,
    minX = null,
    maxX = null,
    dropInterval = 110,
    payload = 'spike',
  }) {
    super({ x, y, w, h, vx, vy, active, solid: false, lethal: kind === 'trollCloud' ? false : lethal, tag });
    this.kind = kind;
    this.dir = dir;
    this.gravity = gravity;
    this.reason = reason;
    this.angle = phaseOffset;
    this.moveTicks = -1;
    this.physicsItem = physicsItem;
    this.riseTicks = riseTicks;
    this.riseTotal = riseTicks;
    this.riseStartY = y;
    this.targetVx = vx;

    // Saw patrol state
    this.patrolAxis = patrolAxis;
    this.patrolMin = patrolMin ?? (patrolAxis === 'x' ? x - 48 : y - 48);
    this.patrolMax = patrolMax ?? (patrolAxis === 'x' ? x + 48 : y + 48);
    this.speed = speed;
    if (kind === 'saw') {
      if (patrolAxis === 'x' && this.vx === 0) this.vx = speed;
      if (patrolAxis === 'y' && this.vy === 0) this.vy = speed;
    }

    // Thwomp state ('idle' | 'slam' | 'rest' | 'rise')
    this.originX = x;
    this.originY = y;
    this.thwompState = 'idle';
    this.thwompTicks = 0;
    this.floorY = floorY;

    // Pop-up spike rhythm state
    this.cycleTicks = cycleTicks;
    this.timerTicks = phaseOffset;
    this.popPhase = 'hidden'; // 'hidden' | 'warn' | 'out'

    // Firebar state
    this.armCount = armCount;
    this.orbitSpeed = orbitSpeed;

    // Rocket loop state
    this.minX = minX;
    this.maxX = maxX;
    this.rocketPause = 0;

    // Troll Cloud trap-dropper state
    this.dropInterval = dropInterval;
    this.dropCooldown = Math.max(24, Math.round(dropInterval * 0.45));
    this.payload = payload; // 'spike' | 'spiny' | 'mushroom'
    this.cloudState = 'innocent'; // 'innocent' | 'alert' | 'telegraph'
    if (kind === 'trollCloud' && this.vx === 0) {
      this.vx = speed * 0.55;
    }
  }

  getFirebarOrbs() {
    const orbs = [];
    const cx = this.x + 8;
    const cy = this.y + 8;
    for (let i = 1; i <= this.armCount; i++) {
      const dist = i * 11;
      orbs.push({
        x: cx + Math.cos(this.angle) * dist - 4,
        y: cy + Math.sin(this.angle) * dist - 4,
        w: 8,
        h: 8,
      });
    }
    return orbs;
  }

  hitsPlayer(hurtbox) {
    if (!this.active || !this.lethal) return false;
    if (this.kind === 'firebar') {
      for (const orb of this.getFirebarOrbs()) {
        if (aabbOverlap(hurtbox, orb)) return true;
      }
      return false;
    }
    return aabbOverlap(hurtbox, this.getHitbox());
  }

  getHitbox() {
    if (this.riseTicks > 0) {
      return { x: -9999, y: -9999, w: 0, h: 0 };
    }
    if (this.kind === 'popSpike') {
      if (this.popPhase !== 'out') return { x: -9999, y: -9999, w: 0, h: 0 };
      return { x: this.x + 3, y: this.y + 4, w: Math.max(4, this.w - 6), h: Math.max(4, this.h - 5) };
    }
    if (this.kind === 'saw') {
      return { x: this.x + 3, y: this.y + 3, w: Math.max(6, this.w - 6), h: Math.max(6, this.h - 6) };
    }
    if (this.kind === 'thwomp') {
      return { x: this.x + 2, y: this.y + 2, w: Math.max(8, this.w - 4), h: Math.max(8, this.h - 4) };
    }
    if (this.kind === 'rocket') {
      if (this.rocketPause > 0) return { x: -9999, y: -9999, w: 0, h: 0 };
      return { x: this.x + 2, y: this.y + 2, w: Math.max(6, this.w - 4), h: Math.max(6, this.h - 4) };
    }
    if (this.kind === 'spike') {
      return {
        x: this.x + 3,
        y: this.dir === 'up' ? this.y + 5 : this.y + 2,
        w: Math.max(4, this.w - 6),
        h: Math.max(4, this.h - 7),
      };
    }
    if (this.physicsItem) {
      return {
        x: this.x + 2,
        y: this.y + 2,
        w: Math.max(6, this.w - 4),
        h: Math.max(6, this.h - 3),
      };
    }
    return super.getHitbox();
  }

  update(dt, level = null, player = null, camera = null, eventBus = null) {
    if (!this.active) return;

    // Classic Mario power-up emerge phase rising out of top of ?-block
    if (this.riseTicks > 0) {
      this.riseTicks -= 1;
      const progress = 1 - this.riseTicks / Math.max(1, this.riseTotal);
      this.y = this.riseStartY - progress * TILE_SIZE;
      return;
    }

    if (this.physicsItem && level) {
      this._updatePhysicsItem(dt, level, player);
      return;
    }

    if (this.kind === 'saw') {
      this.angle += 9 * dt;
      if (this.patrolAxis === 'y') {
        this.y += this.vy * dt;
        if (this.y <= this.patrolMin) {
          this.y = this.patrolMin;
          this.vy = Math.abs(this.speed);
        } else if (this.y >= this.patrolMax) {
          this.y = this.patrolMax;
          this.vy = -Math.abs(this.speed);
        }
      } else {
        this.x += this.vx * dt;
        if (this.x <= this.patrolMin) {
          this.x = this.patrolMin;
          this.vx = Math.abs(this.speed);
        } else if (this.x >= this.patrolMax) {
          this.x = this.patrolMax;
          this.vx = -Math.abs(this.speed);
        }
      }
      return;
    }

    if (this.kind === 'firebar') {
      this.angle += this.orbitSpeed * dt;
      return;
    }

    if (this.kind === 'popSpike') {
      this.timerTicks = (this.timerTicks + 1) % this.cycleTicks;
      const warnStart = Math.floor(this.cycleTicks * 0.45);
      const outStart = Math.floor(this.cycleTicks * 0.58);
      if (this.timerTicks < warnStart) {
        this.popPhase = 'hidden';
      } else if (this.timerTicks < outStart) {
        this.popPhase = 'warn';
      } else {
        this.popPhase = 'out';
      }
      return;
    }

    if (this.kind === 'thwomp') {
      this._updateThwomp(dt, level, player, camera, eventBus);
      return;
    }

    if (this.kind === 'rocket') {
      if (this.rocketPause > 0) {
        this.rocketPause -= 1;
        return;
      }
      this.x += this.vx * dt;
      const leftLimit = this.minX ?? -24;
      const rightLimit = this.maxX ?? (level ? level.worldWidth + 24 : 900);
      if (this.vx < 0 && this.x < leftLimit) {
        this.x = this.originX;
        this.rocketPause = 55;
      } else if (this.vx > 0 && this.x > rightLimit) {
        this.x = this.originX;
        this.rocketPause = 55;
      }
      return;
    }

    if (this.kind === 'trollCloud') {
      this._updateTrollCloud(dt, level, player, eventBus);
      return;
    }

    if (this.gravity !== 0) {
      this.vy += this.gravity * dt;
    }
    if (this.moveTicks !== 0) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      if (this.moveTicks > 0) this.moveTicks -= 1;
    }
    if (this.y > 420 || this.y < -120) {
      this.active = false;
    }
  }

  _updateTrollCloud(dt, level, player, eventBus) {
    this.angle += dt * 3;
    this.x += this.vx * dt;
    if (this.x <= this.patrolMin) {
      this.x = this.patrolMin;
      this.vx = Math.abs(this.vx || this.speed * 0.55);
    } else if (this.x >= this.patrolMax) {
      this.x = this.patrolMax;
      this.vx = -Math.abs(this.vx || this.speed * 0.55);
    }
    this.y = this.originY + Math.sin(this.angle) * 3;

    const inRange = Boolean(player && player.alive && Math.abs(player.cx - this.cx) <= 170);
    if (!inRange) {
      this.cloudState = 'innocent';
      return;
    }

    this.dropCooldown -= 1;
    this.cloudState = this.dropCooldown <= 20 ? 'telegraph' : 'alert';

    if (this.dropCooldown <= 0 && level && Array.isArray(level.hazards)) {
      this._throwCloudTrap(level, player, eventBus);
      this.dropCooldown = this.dropInterval;
      this.cloudState = 'alert';
    }
  }

  _throwCloudTrap(level, player, eventBus) {
    const dir = player && player.cx < this.cx ? -1 : 1;
    const dropX = this.cx - 8;
    const dropY = this.y + this.h - 2;
    eventBus?.emit('sfx:play', 'flip');

    if (this.payload === 'mushroom') {
      level.hazards.push(
        new Hazard({
          x: dropX,
          y: dropY,
          w: TILE_SIZE,
          h: TILE_SIZE,
          kind: 'mushroom',
          vx: 62 * dir,
          vy: -55,
          gravity: 560,
          reason: 'mushroom',
          physicsItem: true,
        })
      );
      return;
    }

    if (this.payload === 'spiny') {
      level.hazards.push(
        new Hazard({
          x: dropX,
          y: dropY,
          w: TILE_SIZE,
          h: TILE_SIZE,
          kind: 'trollStar',
          vx: 76 * dir,
          vy: -85,
          gravity: 560,
          reason: 'star',
          physicsItem: true,
        })
      );
      return;
    }

    // Default: aimed falling spike drop
    const dx = player ? Math.max(-65, Math.min(65, (player.cx - this.cx) * 0.65)) : 0;
    level.hazards.push(
      new Hazard({
        x: dropX,
        y: dropY,
        w: TILE_SIZE,
        h: TILE_SIZE,
        kind: 'spike',
        dir: 'down',
        vx: dx,
        vy: 55,
        gravity: 480,
        reason: 'spike',
      })
    );
  }

  _updateThwomp(dt, level, player, camera, eventBus) {
    const stopY = this.floorY ?? (level ? level.worldHeight - 32 - this.h : 256);

    if (this.thwompState === 'idle') {
      if (player && player.alive && Math.abs(player.cx - this.cx) <= 36 && player.y > this.y) {
        this.thwompState = 'slam';
        this.vy = 60;
      }
    } else if (this.thwompState === 'slam') {
      this.vy = Math.min(430, this.vy + 1250 * dt);
      this.y += this.vy * dt;
      if (this.y >= stopY) {
        this.y = stopY;
        this.vy = 0;
        this.thwompState = 'rest';
        this.thwompTicks = 32;
        camera?.shake(4, 10);
        eventBus?.emit('sfx:play', 'vineBoom');
      }
    } else if (this.thwompState === 'rest') {
      this.thwompTicks -= 1;
      if (this.thwompTicks <= 0) {
        this.thwompState = 'rise';
      }
    } else if (this.thwompState === 'rise') {
      this.y -= 68 * dt;
      if (this.y <= this.originY) {
        this.y = this.originY;
        this.thwompState = 'idle';
      }
    }
  }

  _updatePhysicsItem(dt, level, player) {
    if (this.kind === 'homingMushroom' && player && player.alive) {
      const desiredDir = player.cx >= this.cx ? 1 : -1;
      const spd = Math.abs(this.targetVx) || 74;
      this.vx += (desiredDir * spd - this.vx) * Math.min(1, 5 * dt);
    }

    this.vy = Math.min(340, this.vy + (this.gravity || 680) * dt);

    // X movement + bounce off solid tiles/pipes
    this.x += this.vx * dt;
    if (this.x < 0) {
      this.x = 0;
      this.vx = Math.abs(this.vx);
    } else if (this.x + this.w > level.worldWidth) {
      this.x = level.worldWidth - this.w;
      this.vx = -Math.abs(this.vx);
    }

    for (const t of level.tiles) {
      if (!t.active || !t.solid) continue;
      if (aabbOverlap(this, t)) {
        if (this.vx > 0) {
          this.x = t.x - this.w;
          this.vx = -Math.abs(this.vx);
        } else if (this.vx < 0) {
          this.x = t.x + t.w;
          this.vx = Math.abs(this.vx);
        }
      }
    }

    // Y movement + floor landing (or star bounce!)
    this.y += this.vy * dt;
    for (const t of level.tiles) {
      if (!t.active || !t.solid) continue;
      if (aabbOverlap(this, t)) {
        if (this.vy > 0) {
          this.y = t.y - this.h;
          this.vy = this.kind === 'trollStar' ? -245 : 0;
        } else if (this.vy < 0) {
          this.y = t.y + t.h;
          this.vy = 0;
        }
      }
    }

    if (this.y > level.worldHeight + 40) {
      this.active = false;
    }
  }
}

/**
 * Classic Mario flagpole / warp-pipe goal with multi-beat troll complexities:
 * - runAwayBy (with optional bouncy hop arcs)
 * - jukePast (ankle-breaker dash underneath a jumping player)
 * - floatUpBy (sprouts pixel wings and hovers high for a double-jump grab)
 * - sinkAndPop (sinks underground and pops up at a new tile)
 * - spikyBase (walking into the base kills; must jump onto the upper pole!)
 * - betrayOnTouch (first touch is a fakeout that relocates the real flagpole!)
 */
export class Goal extends Entity {
  constructor({ col, row, style = 'flagpole' }) {
    const h = style === 'flagpole' ? TILE_SIZE * 5 : TILE_SIZE * 2;
    const w = style === 'flagpole' ? 14 : TILE_SIZE * 2;
    super({
      x: col * TILE_SIZE + (style === 'flagpole' ? 1 : 0),
      y: row * TILE_SIZE - h + TILE_SIZE,
      w,
      h,
      active: true,
      solid: false,
      lethal: false,
      tag: 'goal',
    });
    this.style = style;
    this.baseY = this.y;

    // Horizontal run/juke state
    this.runningAway = false;
    this.hopping = false;
    this.hopOffsetY = 0;
    this.targetX = this.x;
    this.runSpeed = 120;
    this.legTimer = 0;

    // Winged float state
    this.floating = false;
    this.winged = false;
    this.targetY = this.y;
    this.floatSpeed = 95;

    // Sink & pop state
    this.sinkState = null; // { phase: 'down'|'up', ticks, totalTicks, originY, popX, popY }

    // Spiky base & fake-touch betrayal
    this.spikyBase = false;
    this.betrayConfig = null; // { col, row, spikyBase, floatTiles }
    this.betrayFlashTicks = 0;
  }

  runAwayBy(deltaPx, speed = 135, { hop = false } = {}) {
    this.runningAway = true;
    this.hopping = hop;
    this.targetX = this.x + deltaPx;
    this.runSpeed = speed;
  }

  jukeTo(targetX, speed = 220) {
    this.runningAway = true;
    this.hopping = false;
    this.targetX = targetX;
    this.runSpeed = speed;
  }

  floatUpBy(deltaPy, speed = 95) {
    this.floating = true;
    this.winged = true;
    this.targetY = Math.max(30, this.baseY - Math.abs(deltaPy));
    this.floatSpeed = speed;
  }

  sinkAndPop(newCol, newRow) {
    const popX = newCol * TILE_SIZE + 1;
    const popY = newRow * TILE_SIZE - this.h + TILE_SIZE;
    this.sinkState = {
      phase: 'down',
      ticks: 0,
      totalTicks: 22,
      originY: this.y,
      popX,
      popY,
    };
  }

  isTouchLethal(player) {
    if (!this.spikyBase || !player) return false;
    // Bottom 14px of the flagpole is the spiked base block
    const spikeTopY = this.y + this.h - 14;
    return player.y + player.h > spikeTopY + 2 && player.y > this.y + this.h - 24;
  }

  get isIntangible() {
    return Boolean(this.sinkState);
  }

  update(dt) {
    if (this.betrayFlashTicks > 0) {
      this.betrayFlashTicks -= 1;
    }

    if (this.sinkState) {
      const s = this.sinkState;
      s.ticks += 1;
      const t = Math.min(1, s.ticks / s.totalTicks);
      if (s.phase === 'down') {
        this.y = s.originY + t * (this.h + 12);
        if (s.ticks >= s.totalTicks) {
          this.x = s.popX;
          this.baseY = s.popY;
          this.targetX = s.popX;
          this.targetY = s.popY;
          s.phase = 'up';
          s.ticks = 0;
        }
      } else {
        this.y = s.popY + (1 - t) * (this.h + 12);
        if (s.ticks >= s.totalTicks) {
          this.y = s.popY;
          this.sinkState = null;
        }
      }
      return;
    }

    if (this.runningAway) {
      this.legTimer += dt * 16;
      const diff = this.targetX - this.x;
      const step = Math.sign(diff) * this.runSpeed * dt;
      if (Math.abs(diff) <= Math.abs(step)) {
        this.x = this.targetX;
        this.runningAway = false;
        this.hopping = false;
        this.hopOffsetY = 0;
      } else {
        this.x += step;
        this.hopOffsetY = this.hopping ? Math.abs(Math.sin(this.legTimer * 0.55)) * 20 : 0;
      }
    }

    if (this.floating) {
      const diffY = this.targetY - this.baseY;
      const stepY = Math.sign(diffY) * this.floatSpeed * dt;
      if (Math.abs(diffY) <= Math.abs(stepY)) {
        this.baseY = this.targetY;
        this.floating = false;
      } else {
        this.baseY += stepY;
      }
    }

    const hoverBob = this.winged && !this.floating ? Math.sin(this.legTimer * 0.25 + performance.now() * 0.005) * 3 : 0;
    this.y = this.baseY - this.hopOffsetY + hoverBob;
  }
}
