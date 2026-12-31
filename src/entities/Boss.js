import { Entity } from './Entity.js';
import { TILE_SIZE } from '../core/constants.js';
import { aabbOverlap } from '../systems/PhysicsSystem.js';

/**
 * Classic Mario stomp-to-damage Mini-Boss (levels 1-10..5-10) and
 * 3-Phase Mega-Boss (Level 60: Emperor Ribbit).
 */
export class Boss extends Entity {
  constructor({
    name = 'KING RIBBIT',
    style = 'toad', // 'toad' | 'bonk' | 'sky' | 'frost' | 'ghost' | 'mega'
    isMega = false,
    hp = 3,
    col = 80,
    row = 12,
    w = 34,
    h = 32,
    arenaMinCol = 74,
    arenaMaxCol = 89,
    floorRow = 15,
    speed = 74,
    flying = false,
  } = {}) {
    const startX = col * TILE_SIZE;
    const startY = row * TILE_SIZE;
    super({ x: startX, y: startY, w, h, active: true, solid: false, lethal: true, tag: 'boss' });

    this.name = name;
    this.style = style;
    this.isMega = isMega;
    this.hp = hp;
    this.maxHp = hp;
    this.alive = true;

    this.arenaMinX = arenaMinCol * TILE_SIZE;
    this.arenaMaxX = arenaMaxCol * TILE_SIZE - w;
    this.floorY = floorRow * TILE_SIZE - h;
    this.hoverY = startY;
    this.baseSpeed = speed;
    this.flying = flying;

    this.facing = -1;
    this.vx = -speed;
    this.vy = 0;
    this.grounded = !flying;

    this.engaged = false;
    this.hurtTicks = 0;
    this.attackCooldown = 75;
    this.jumpCooldown = 90;
    this.animTicks = 0;

    /** @type {Array<{x:number,y:number,w:number,h:number,vx:number,vy:number,gravity:number,bounce:boolean,color:string,active:boolean}>} */
    this.projectiles = [];
  }

  get phase() {
    if (!this.isMega) {
      return this.hp <= Math.ceil(this.maxHp / 2) ? 2 : 1;
    }
    if (this.hp <= 2) return 3;
    if (this.hp <= 4) return 2;
    return 1;
  }

  /**
   * Returns 'stomp' if player cleanly stomps the boss's crown while falling,
   * 'hit' if player touches the lethal body, or null if no overlap.
   */
  checkPlayerContact(player) {
    if (!this.alive || !this.active || !player || !player.alive) return null;

    const bodyBox = {
      x: this.x + 3,
      y: this.y + 3,
      w: Math.max(8, this.w - 6),
      h: Math.max(8, this.h - 4),
    };
    if (!aabbOverlap(player, bodyBox)) return null;

    const fallingOntoCrown =
      player.vy * player.gravityDir >= 0 &&
      player.y + player.h <= this.y + Math.min(18, this.h * 0.55);

    if (fallingOntoCrown) {
      return this.hurtTicks > 0 ? 'bounceOnly' : 'stomp';
    }

    return this.hurtTicks > 0 ? null : 'hit';
  }

  takeDamage(camera = null, eventBus = null) {
    if (!this.alive || this.hurtTicks > 0) return false;
    this.hp = Math.max(0, this.hp - 1);
    this.hurtTicks = 44;
    camera?.shake(this.isMega ? 6 : 4, 14);

    if (this.hp <= 0) {
      this.alive = false;
      this.active = false;
      this.lethal = false;
      this.projectiles.length = 0;
      eventBus?.emit('boss:defeat', { boss: this });
    } else {
      eventBus?.emit('boss:hurt', { boss: this, phase: this.phase });
    }
    return true;
  }

  update(dt, player, level, camera = null, eventBus = null) {
    if (!this.alive || !this.active) return;
    this.animTicks += 1;

    if (this.hurtTicks > 0) {
      this.hurtTicks -= 1;
    }

    // Wake up when frog approaches the boss arena
    if (!this.engaged && player) {
      if (Math.abs(player.cx - this.cx) <= 250 || player.x >= this.arenaMinX - 80) {
        this.engaged = true;
      } else {
        return;
      }
    }

    const phaseMult = 1 + (this.phase - 1) * (this.isMega ? 0.32 : 0.25);
    const speed = this.baseSpeed * phaseMult;

    // Movement pattern (flying swoop vs grounded patrol + leap)
    if (this.flying) {
      this.x += Math.sign(this.vx || -1) * speed * dt;
      if (this.x <= this.arenaMinX) {
        this.x = this.arenaMinX;
        this.vx = speed;
        this.facing = 1;
      } else if (this.x >= this.arenaMaxX) {
        this.x = this.arenaMaxX;
        this.vx = -speed;
        this.facing = -1;
      }
      this.y = this.hoverY + Math.sin(this.animTicks * 0.06 * phaseMult) * 20;
    } else {
      this.x += Math.sign(this.vx || -1) * speed * dt;
      if (this.x <= this.arenaMinX) {
        this.x = this.arenaMinX;
        this.vx = speed;
        this.facing = 1;
      } else if (this.x >= this.arenaMaxX) {
        this.x = this.arenaMaxX;
        this.vx = -speed;
        this.facing = -1;
      }

      // Periodic heavy boss leap!
      this.jumpCooldown -= 1;
      if (this.grounded && this.jumpCooldown <= 0) {
        this.vy = this.isMega ? -305 : -260;
        this.grounded = false;
        this.jumpCooldown = Math.max(48, Math.round(105 / phaseMult));
      }

      this.vy = Math.min(390, this.vy + 760 * dt);
      this.y += this.vy * dt;
      if (this.y >= this.floorY) {
        if (!this.grounded && this.vy > 140) {
          camera?.shake(3, 8);
          if (this.style === 'bonk' || this.style === 'mega') {
            this._spawnShockwaves(speed * 1.45);
          }
        }
        this.y = this.floorY;
        this.vy = 0;
        this.grounded = true;
      }
    }

    // Periodic projectile attack!
    this.attackCooldown -= 1;
    if (this.attackCooldown <= 0 && player && player.alive) {
      this._fireAttack(player, phaseMult, eventBus);
      this.attackCooldown = Math.max(42, Math.round((this.isMega ? 92 : 112) / phaseMult));
    }

    // Update projectiles
    this._updateProjectiles(dt, level);
  }

  _spawnShockwaves(spd) {
    const py = this.floorY + this.h - 10;
    this.projectiles.push(
      { x: this.cx - 8, y: py, w: 10, h: 10, vx: -spd, vy: 0, gravity: 0, bounce: false, color: '#f97316', active: true },
      { x: this.cx, y: py, w: 10, h: 10, vx: spd, vy: 0, gravity: 0, bounce: false, color: '#f97316', active: true }
    );
  }

  _fireAttack(player, phaseMult, eventBus) {
    const dir = player.cx < this.cx ? -1 : 1;
    const baseSpd = (115 + (this.phase - 1) * 28) * Math.min(1.4, phaseMult);
    eventBus?.emit('sfx:play', 'flip');

    if (this.style === 'mega') {
      // Multi-fireball spread in Mega-Boss fight!
      this.projectiles.push({
        x: this.cx - 5,
        y: this.cy - 4,
        w: 10,
        h: 10,
        vx: dir * baseSpd,
        vy: -130,
        gravity: 420,
        bounce: true,
        color: '#facc15',
        active: true,
      });
      if (this.phase >= 2) {
        this.projectiles.push({
          x: this.cx - 5,
          y: this.cy - 6,
          w: 10,
          h: 10,
          vx: dir * (baseSpd * 0.72),
          vy: -210,
          gravity: 440,
          bounce: true,
          color: '#ef4444',
          active: true,
        });
      }
      if (this.phase >= 3) {
        this.projectiles.push({
          x: this.cx - 5,
          y: this.y + this.h - 12,
          w: 10,
          h: 10,
          vx: dir * (baseSpd * 1.25),
          vy: 0,
          gravity: 0,
          bounce: false,
          color: '#f97316',
          active: true,
        });
      }
      return;
    }

    if (this.style === 'frost') {
      this.projectiles.push({
        x: this.cx - 5,
        y: this.cy,
        w: 10,
        h: 10,
        vx: dir * baseSpd,
        vy: -150,
        gravity: 420,
        bounce: true,
        color: '#38bdf8',
        active: true,
      });
      return;
    }

    if (this.style === 'sky' || this.style === 'ghost') {
      const dx = player.cx - this.cx;
      const dy = player.cy - this.cy;
      const dist = Math.hypot(dx, dy) || 1;
      this.projectiles.push({
        x: this.cx - 5,
        y: this.cy,
        w: 10,
        h: 10,
        vx: (dx / dist) * baseSpd,
        vy: (dy / dist) * baseSpd,
        gravity: 0,
        bounce: false,
        color: this.style === 'ghost' ? '#c084fc' : '#ffd43b',
        active: true,
      });
      return;
    }

    // Default toad / bonk projectile
    this.projectiles.push({
      x: this.cx - 5,
      y: this.y + this.h - 12,
      w: 10,
      h: 10,
      vx: dir * baseSpd,
      vy: 0,
      gravity: 0,
      bounce: false,
      color: '#ff595e',
      active: true,
    });
  }

  _updateProjectiles(dt, level) {
    const floorLimit = this.floorY + this.h;
    const minX = this.arenaMinX - 180;
    const maxX = this.arenaMaxX + this.w + 180;

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      if (!p.active) {
        this.projectiles.splice(i, 1);
        continue;
      }
      if (p.gravity) {
        p.vy = Math.min(340, p.vy + p.gravity * dt);
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.bounce && p.y + p.h >= floorLimit) {
        p.y = floorLimit - p.h;
        p.vy = -195;
      }
      if (p.x < minX || p.x > maxX || p.y > (level?.worldHeight || 320) + 40 || p.y < -40) {
        this.projectiles.splice(i, 1);
      }
    }
  }
}
