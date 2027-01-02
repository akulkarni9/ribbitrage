import { ActionScheduler } from './core/ActionScheduler.js';
import { Camera } from './core/Camera.js';
import { PHYSICS, STATES, TILE_SIZE } from './core/constants.js';
import { EventBus } from './core/EventBus.js';
import { GameLoop } from './core/GameLoop.js';
import { GameState } from './core/GameState.js';
import { Hazard } from './entities/Hazard.js';
import { LethalMeme } from './entities/LethalMeme.js';
import { Player } from './entities/Player.js';
import { LevelCatalog } from './levels/Catalog.js';
import { ALL_LEVELS } from './levels/index.js';
import { LevelLoader } from './levels/LevelLoader.js';
import { pickLaughGif } from './levels/LaughGifRegistry.js';
import { getCarryoverCaption, getDeathRoast } from './levels/MemeRegistry.js';
import { WorldMap } from './levels/WorldMap.js';
import { FROG_SKINS } from './state/FrogSkins.js';
import { SaveManager } from './state/SaveManager.js';
import { AudioSystem } from './systems/AudioSystem.js';
import { InputSystem } from './systems/InputSystem.js';
import { PhysicsSystem } from './systems/PhysicsSystem.js';
import { RenderSystem } from './systems/RenderSystem.js';
import { TriggerSystem } from './systems/TriggerSystem.js';

const HUD_SLOT_SCREEN_X = {
  frog: 22,
  score: 90,
  world: 180,
  time: 394,
  memes: 470,
};

/**
 * Top-level Ribbit Rage game coordinator connecting all decoupled systems.
 */
class RibbitRageGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.eventBus = new EventBus();
    this.saveManager = new SaveManager();
    this.scheduler = new ActionScheduler();
    this.camera = new Camera();
    this.state = new GameState(this.eventBus);

    this.input = new InputSystem(canvas, this.eventBus);
    this.physics = new PhysicsSystem(this.eventBus);
    this.triggers = new TriggerSystem(this.eventBus, this.scheduler);
    this.audio = new AudioSystem(this.saveManager);
    this.renderer = new RenderSystem(canvas);

    this.catalog = new LevelCatalog();
    this.levelLoader = new LevelLoader(this.catalog);
    this.worldMap = new WorldMap(this.catalog);

    this.tickCount = 0;
    this.attemptTicks = 0;
    this.remainingTicks = 0;
    this.levelDeathStreak = 0;

    // Live gameplay entities
    this.currentLevelNum = 1;
    this.currentLevel = null;
    this.mainLevelBackup = null;
    this.pipeTransition = null;
    this.activeWarpPrompt = null;
    this.player = null;
    this.particles = [];
    this.floatingTexts = [];
    this.lastClearBonus = 0;
    this.lastClearTimeSec = 0;
    this.lastClearIsNewBest = false;
    this.lastClearWasDeathless = false;
    this.toast = null;
    this.activeCheckpoint = null;
    this.dyingTicks = 0;
    this.lastDeathReason = null;
    this.lastDeathRoast = '';
    this.shopIndex = 0;
    this.achievementQueue = [];
    this.activeAchievementBanner = null;
    this.deathGifTicks = 0;
    this.lastLaughGifId = null;
    this._gifUi = {
      root: document.getElementById('death-gif-popup'),
      img: document.getElementById('death-gif-img'),
      badge: document.getElementById('death-gif-badge'),
      streak: document.getElementById('death-gif-streak'),
      caption: document.getElementById('death-gif-caption'),
    };

    // World 3 Carryover Roasts keyed by levelNum (FIFO capped at PHYSICS.CARRYOVER_MAX)
    this.carryoverByLevel = new Map();

    this._bindEvents();
    this._bindToolbar();

    this.loop = new GameLoop({
      onUpdate: (dt, tick) => this.update(dt, tick),
      onRender: () => this.renderer.render(this),
    });
  }

  start() {
    this.loop.start();
  }

  hasLevelImplementation(levelNum) {
    return Boolean(ALL_LEVELS[levelNum]);
  }

  getWorldClearedCount(worldNum) {
    const start = (worldNum - 1) * 10 + 1;
    let count = 0;
    for (let n = start; n < start + 10; n++) {
      if (this.saveManager.isCleared(n)) count += 1;
    }
    return count;
  }

  getTotalClearedCount() {
    let count = 0;
    for (let n = 1; n <= 60; n++) {
      if (this.saveManager.isCleared(n)) count += 1;
    }
    return count;
  }

  getUnlockedWorldCount() {
    let count = 1;
    for (let w = 2; w <= 6; w++) {
      if (this.isWorldUnlocked(w)) count += 1;
    }
    return count;
  }

  isWorldUnlocked(worldNum) {
    if (worldNum <= 1) return true;
    return this.getWorldClearedCount(worldNum - 1) === 10;
  }

  isLevelUnlocked(levelNum) {
    if (levelNum <= 1) return true;
    const world = Math.ceil(levelNum / 10);
    if (!this.isWorldUnlocked(world)) return false;
    return this.saveManager.isCleared(levelNum - 1);
  }

  getHighestUnlockedLevelNum() {
    let highest = 1;
    for (let n = 2; n <= 60; n++) {
      if (this.isLevelUnlocked(n)) highest = n;
      else break;
    }
    return highest;
  }

  _bindToolbar() {
    const btnMenu = document.getElementById('btn-menu');
    const btnPause = document.getElementById('btn-pause');
    const btnReset = document.getElementById('btn-reset');
    const btnBgm = document.getElementById('btn-bgm');
    const btnMute = document.getElementById('btn-mute');
    const btnFull = document.getElementById('btn-fullscreen');
    const bezel = document.getElementById('cabinet-bezel');
    const stagePill = document.getElementById('bezel-stage-pill');

    this._syncToolbar = () => {
      if (btnBgm) {
        const bgmOff = this.audio.muted || this.audio.bgmMuted;
        btnBgm.textContent = bgmOff ? 'BGM OFF' : 'BGM ON';
        btnBgm.classList.toggle('is-muted', bgmOff);
      }
      if (btnMute) {
        const sfxOff = this.audio.muted || this.audio.sfxMuted;
        btnMute.textContent = sfxOff ? 'SFX OFF' : 'SFX ON';
        btnMute.classList.toggle('is-muted', sfxOff);
      }
      if (btnMenu) {
        btnMenu.classList.toggle('is-active', this.state.is(STATES.WORLD_MAP));
      }
      if (btnPause) {
        const paused = this.state.is(STATES.PAUSED);
        btnPause.textContent = paused ? 'RESUME' : 'PAUSE';
        btnPause.classList.toggle('is-active', paused);
      }
      if (stagePill) {
        if (
          this.currentLevel &&
          (this.state.is(STATES.PLAYING) ||
            this.state.is(STATES.PAUSED) ||
            this.state.is(STATES.DYING) ||
            this.state.is(STATES.INTRO) ||
            this.state.is(STATES.CLEAR))
        ) {
          const prefix = this.state.is(STATES.PAUSED) ? 'PAUSED • ' : '';
          stagePill.textContent = `${prefix}W${this.currentLevel.world} ${this.currentLevel.worldName.toUpperCase()} • ${this.currentLevel.world}-${this.currentLevel.stage} ${this.currentLevel.name.toUpperCase()}`;
        } else if (this.state.is(STATES.SHOP)) {
          stagePill.textContent = `FROG SHOP • ${this.saveManager.data.coinsBalance || 0} COINS`;
        } else if (this.state.is(STATES.TROPHIES)) {
          stagePill.textContent = `TROPHIES • ${this.saveManager.getUnlockedAchievementCount()}/12 • ${this.saveManager.getDeathlessCount()}/60 CROWNS`;
        } else if (this.state.is(STATES.WORLD_MAP)) {
          stagePill.textContent = `WORLD MAP • ${this.getTotalClearedCount()}/60 CLEARED • ${this.saveManager.getDeathlessCount()} CROWNS`;
        } else if (this.state.is(STATES.OVERWORLD)) {
          const node = this.worldMap.getNode(this.worldMap.selectedLevelNum);
          stagePill.textContent = `W${node.world}: ${node.worldName.toUpperCase()} • ${node.world}-${node.stage} ${node.name.toUpperCase()}`;
        } else {
          stagePill.textContent = '6 WORLDS • 60 LEVELS';
        }
      }
    };

    btnMenu?.addEventListener('click', () => {
      this.audio.unlock();
      this.toggleWorldProgressMap();
      btnMenu.blur();
    });

    btnPause?.addEventListener('click', () => {
      this.audio.unlock();
      this.togglePause();
      btnPause.blur();
    });

    btnReset?.addEventListener('click', () => {
      this.audio.unlock();
      if (this.state.is(STATES.DYING)) {
        this.retryAfterDeath();
      } else if (this.state.is(STATES.PLAYING) || this.state.is(STATES.PAUSED)) {
        this.scheduler.cancelByTag('respawn');
        this.audio.play('menuMove');
        this.showToast('ROOM RESET!', null, 45, '#93c5fd');
        this.loadLevel(this.currentLevelNum, { showIntro: false, clearCarryover: true });
      }
      btnReset.blur();
    });

    btnBgm?.addEventListener('click', () => {
      this.audio.unlock();
      const bgmMuted = this.audio.toggleBgm();
      this._syncToolbar();
      this.showToast(bgmMuted ? 'MUSIC OFF' : 'MUSIC ON', null, 50, '#93c5fd');
      btnBgm.blur();
    });

    btnMute?.addEventListener('click', () => {
      this.audio.unlock();
      const sfxMuted = this.audio.toggleSfx();
      this._syncToolbar();
      this.showToast(sfxMuted ? 'SFX MUTED' : 'SFX ON', null, 50, '#93c5fd');
      btnMute.blur();
    });

    const canFullscreen = Boolean(
      document.fullscreenEnabled || document.webkitFullscreenEnabled
    );
    if (btnFull && !canFullscreen) {
      btnFull.style.display = 'none';
    }

    btnFull?.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        bezel?.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
      btnFull.blur();
    });

    // Wire multi-touch on-screen gamepad (shown only on mobile/tablets or touch interaction)
    const touchControls = document.getElementById('touch-controls');
    this.input.bindTouchControls(touchControls);

    const isCoarseTouch = () =>
      Boolean(window.matchMedia?.('(hover: none) and (pointer: coarse)')?.matches);

    const setTouchMode = (enabled) => {
      bezel?.classList.toggle('is-touch-device', enabled);
      requestAnimationFrame(() => this.renderer.resize());
    };

    if (isCoarseTouch()) {
      setTouchMode(true);
    }

    window.addEventListener(
      'pointerdown',
      (e) => {
        if (e.pointerType === 'touch') {
          setTouchMode(true);
        }
      },
      { passive: true }
    );

    window.addEventListener('keydown', () => {
      if (!isCoarseTouch() && bezel?.classList.contains('is-touch-device')) {
        setTouchMode(false);
      }
    });

    document.addEventListener('fullscreenchange', () => {
      if (btnFull) {
        btnFull.textContent = document.fullscreenElement ? 'EXIT' : 'FULL';
      }
      requestAnimationFrame(() => this.renderer.resize());
    });

    window.addEventListener('resize', () => {
      this.renderer.resize();
    });

    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => this.renderer.resize()).observe(this.canvas);
    }

    this._syncToolbar();
  }

  openOverworldMap(focusLevelNum = null) {
    this.scheduler.cancelByTag('level');
    this.scheduler.cancelByTag('respawn');
    this.scheduler.cancelByTag('laughSfx');
    this.hideDeathGif();
    this.audio.stopBgm();
    const target = focusLevelNum ?? this.currentLevelNum ?? this.getHighestUnlockedLevelNum();
    this.worldMap.snapToLevel(target);
    this.audio.play('menuMove');
    this.state.transition(STATES.OVERWORLD, { force: true });
    this._syncToolbar?.();
  }

  toggleWorldProgressMap() {
    if (this.state.is(STATES.WORLD_MAP)) {
      this.openOverworldMap(this.worldMap.selectedLevelNum);
      return;
    }
    this.scheduler.cancelByTag('level');
    this.scheduler.cancelByTag('respawn');
    this.scheduler.cancelByTag('laughSfx');
    this.hideDeathGif();
    this.audio.stopBgm();
    const focus = this.currentLevelNum || this.getHighestUnlockedLevelNum();
    this.worldMap.snapToLevel(focus);
    this.audio.play('menuMove');
    this.state.transition(STATES.WORLD_MAP, { force: true });
    this._syncToolbar?.();
  }

  openShop() {
    this.scheduler.cancelByTag('level');
    this.scheduler.cancelByTag('respawn');
    this.scheduler.cancelByTag('laughSfx');
    this.hideDeathGif();
    this.audio.stopBgm();
    this.saveManager._syncFreeMilestoneSkins();
    const equippedIdx = FROG_SKINS.findIndex((s) => s.id === this.saveManager.data.equippedSkin);
    this.shopIndex = equippedIdx >= 0 ? equippedIdx : 0;
    this.audio.play('menuSelect');
    this.state.transition(STATES.SHOP, { force: true });
    this._syncToolbar?.();
  }

  openTrophies() {
    this.scheduler.cancelByTag('level');
    this.scheduler.cancelByTag('respawn');
    this.scheduler.cancelByTag('laughSfx');
    this.hideDeathGif();
    this.audio.stopBgm();
    this._checkAchievements();
    this.audio.play('menuSelect');
    this.state.transition(STATES.TROPHIES, { force: true });
    this._syncToolbar?.();
  }

  _checkAchievements() {
    const newlyUnlocked = this.saveManager.checkAndUnlockAchievements();
    if (newlyUnlocked.length > 0) {
      for (const ach of newlyUnlocked) {
        this.achievementQueue.push(ach);
      }
      this.audio.play('achievement');
      this._syncToolbar?.();
    }
  }

  togglePause() {
    if (this.state.is(STATES.PLAYING)) {
      if (this.pipeTransition) return;
      this.state.transition(STATES.PAUSED);
      this.audio.stopBgm();
      this.audio.play('pause');
      this._syncToolbar?.();
    } else if (this.state.is(STATES.PAUSED)) {
      this.input.consumeJumpBuffer();
      this.state.transition(STATES.PLAYING);
      this.audio.play('pause');
      if (this.currentLevel) {
        this.audio.startBgm(this.currentLevel.isSubLevel ? 2 : this.currentLevel.world);
      }
      this._syncToolbar?.();
    }
  }

  retryAfterDeath() {
    this.scheduler.cancelByTag('respawn');
    this.scheduler.cancelByTag('laughSfx');
    this.hideDeathGif();
    this.audio.play('menuMove');
    this.loadLevel(this.currentLevelNum, { showIntro: false, clearCarryover: false });
  }

  _bindEvents() {
    this.eventBus.on('state:change', () => {
      this._syncToolbar?.();
    });

    this.eventBus.on('input:interact', () => {
      this.audio.unlock();
    });

    this.eventBus.on('sfx:play', (sfx) => {
      this.audio.play(sfx);
    });

    this.eventBus.on('player:jump', ({ double: isDouble = false } = {}) => {
      this.audio.play(isDouble ? 'doubleJump' : 'jump');
      if (this.player) {
        const footY =
          this.player.gravityDir > 0 ? this.player.y + this.player.h : this.player.y;
        this._spawnDust(
          this.player.cx,
          footY,
          isDouble ? 8 : 5,
          isDouble ? '#ffd43b' : '#ffffff'
        );
      }
    });

    this.eventBus.on('tile:bonk', ({ tile, level }) => {
      this.triggers.onTileBonk(tile.tag, level, this.player, this._triggerContext());
    });

    this.eventBus.on('question:open', ({ tile, level }) => {
      this._handleMysteryBox(tile, level);
    });

    this.eventBus.on('trigger:action', ({ action, level, player }) => {
      this._executeAction(action, level, player);
    });

    this.eventBus.on('player:die', ({ reason, x, y }) => {
      this._handlePlayerDeath(reason, x, y);
    });

    this.eventBus.on('coin:collect', ({ coin }) => {
      this.saveManager.recordCoin();
      this.saveManager.addScore(coin.value || 100);
      this.audio.play('coin');
      this._spawnDust(coin.x + 5, coin.y + 6, 7, '#ffd43b');
      this._spawnFloatingText(coin.x + 5, coin.y, `+${coin.value || 100}`, '#ffd43b');
    });

    this.eventBus.on('coin:trap', ({ coin, kind }) => {
      if (kind === 'tax') {
        this.saveManager.addScore(coin.value || -250);
        this.saveManager.incrementStat('taxCoinsHit');
        this.audio.play('coinTax');
        this.camera.shake(3, 8);
        this._spawnDust(coin.x + 5, coin.y + 6, 10, '#ff595e');
        this._spawnFloatingText(coin.x + 5, coin.y, `${coin.value || -250} TAX!`, '#ff595e');
        this.showToast('COIN TAX! -250 SCORE!', 'clown', 75, '#ff595e');
        this._checkAchievements();
      } else {
        this.audio.play('coinFake');
        this._spawnDust(coin.x + 5, coin.y + 6, 12, '#ff595e');
        this._spawnFloatingText(coin.x + 5, coin.y, 'BAIT!', '#ff595e');
      }
    });

    this.eventBus.on('level:goal', () => {
      this._handleLevelClear();
    });

    this.eventBus.on('level:checkpoint', ({ checkpoint }) => {
      this.activeCheckpoint = {
        levelNum: this.currentLevelNum,
        x: checkpoint.spawnX,
        y: checkpoint.spawnY,
        col: checkpoint.col,
      };
      this.saveManager.addScore(250);
      this.saveManager.incrementStat('checkpointsReached');
      this.audio.play('checkpoint');
      this._spawnDust(checkpoint.x + 8, checkpoint.y + 12, 14, '#4ade80');
      this._spawnFloatingText(checkpoint.x + 8, checkpoint.y - 4, '+250 CHECKPOINT!', '#4ade80');
      this.showToast('CHECKPOINT REACHED!', 'smugFrog', 75, '#4ade80');
    });

    this.eventBus.on('goal:locked', ({ boss }) => {
      this.audio.play('bonk');
      this.showToast(`DEFEAT ${boss.name} FIRST! (STOMP ITS HEAD!)`, 'skull', 80, '#ff595e');
    });

    this.eventBus.on('boss:stomp', ({ boss }) => {
      const damaged = boss.takeDamage(this.camera, this.eventBus);
      if (damaged) {
        this.saveManager.addScore(300);
        this.audio.play('bossHit');
        this._spawnDust(boss.cx, boss.y, 12, '#ffd43b');
        this._spawnFloatingText(boss.cx, boss.y - 10, '+300 STOMP!', '#ffd43b');
      }
    });

    this.eventBus.on('boss:hurt', ({ boss, phase }) => {
      if (boss.style === 'ghost' && phase >= 2) {
        this.input.invertHorizontal = true;
        this.showToast('DUKE GASLIGHT FLIPPED YOUR CONTROLS!', 'boo', 85, '#c084fc');
      } else if (boss.isMega && phase === 3) {
        this.showToast('EMPEROR RIBBIT ENRAGED! PHASE 3!', 'skull', 85, '#ff595e');
      }
    });

    this.eventBus.on('boss:defeat', ({ boss }) => {
      const bonus = boss.isMega ? 5000 : 1500;
      this.saveManager.addScore(bonus);
      this.saveManager.recordBossDefeat(this.currentLevelNum);
      this.input.invertHorizontal = false;
      this.audio.play('bossDefeat');
      this.camera.shake(6, 18);
      this._spawnDust(boss.cx, boss.cy, 24, '#ffd43b');
      this._spawnFloatingText(boss.cx, boss.y - 12, `+${bonus} BOSS KO!`, '#4ade80');
      this.showToast(`${boss.name} DEFEATED! GRAB THE FLAGPOLE!`, 'smugFrog', 110, '#4ade80');
      this._checkAchievements();
    });
  }

  _triggerContext() {
    return {
      difficulty: this.currentLevel.difficulty,
      levelDeaths: this.levelDeathStreak,
      isLevelActive: () => this.state.is(STATES.PLAYING),
    };
  }

  loadLevel(levelNum, { showIntro = true, clearCarryover = false, clearCheckpoint = showIntro } = {}) {
    if (!this.isLevelUnlocked(levelNum)) {
      const world = Math.ceil(levelNum / 10);
      if (!this.isWorldUnlocked(world)) {
        this.showToast(`CLEAR ALL 10 IN WORLD ${world - 1} FIRST!`, 'skull', 95, '#ff595e');
      } else {
        const prevMeta = this.catalog.getLevelMeta(levelNum - 1);
        this.showToast(`LOCKED! CLEAR ${prevMeta.world}-${prevMeta.stage} FIRST!`, 'skull', 95, '#ff595e');
      }
      this.audio.play('bonk');
      return;
    }

    const def = ALL_LEVELS[levelNum];
    if (!def) {
      this.showToast('LEVEL NOT FOUND!', 'smugFrog', 95, '#60a5fa');
      this.audio.play('bonk');
      return;
    }

    if (clearCarryover) {
      this.carryoverByLevel.delete(levelNum);
    }
    if (clearCheckpoint) {
      this.activeCheckpoint = null;
    }

    this.scheduler.cancelByTag('level');
    this.scheduler.cancelByTag('laughSfx');
    this.hideDeathGif();
    this.dyingTicks = 0;
    this.triggers.reset();
    this.input.consumeJumpBuffer();
    this.input.invertHorizontal = false;
    this.particles.length = 0;
    this.floatingTexts.length = 0;
    this.attemptTicks = 0;
    this.mainLevelBackup = null;
    this.pipeTransition = null;
    this.activeWarpPrompt = null;

    if (this.currentLevelNum !== levelNum) {
      this.levelDeathStreak = 0;
      this.activeCheckpoint = null;
    }
    this.currentLevelNum = levelNum;

    const persistentMemes = this.carryoverByLevel.get(levelNum) || [];
    this.currentLevel = this.levelLoader.load(def, persistentMemes);
    this.remainingTicks = this.currentLevel.timeLimitSec * 60;

    // Respawn at midway mini-flag if already reached in this level!
    const cp =
      this.activeCheckpoint && this.activeCheckpoint.levelNum === levelNum
        ? this.activeCheckpoint
        : null;
    const startX = cp ? cp.x : this.currentLevel.spawn.x;
    const startY = cp ? cp.y : this.currentLevel.spawn.y;
    if (cp) {
      if (this.currentLevel.checkpoint) {
        this.currentLevel.checkpoint.activated = true;
      }
      // Pre-mark already-passed xPast triggers behind the checkpoint so Section 1 doesn't refire
      for (const t of this.currentLevel.triggers) {
        if (t.when === 'xPast' && t.col !== undefined && t.col < cp.col) {
          t.fired = true;
        }
      }
    }

    this.player = new Player(startX, startY);

    this.camera.configure({
      worldWidth: this.currentLevel.worldWidth,
      worldHeight: this.currentLevel.worldHeight,
      ...this.currentLevel.cameraConfig,
    });
    this.camera.snapTo(this.player);

    this.audio.startBgm(this.currentLevel.world);

    if (showIntro) {
      this.state.transition(STATES.INTRO, { force: true });
      this.scheduler.after(
        56,
        () => {
          if (this.state.is(STATES.INTRO)) {
            this.state.transition(STATES.PLAYING);
          }
        },
        'level'
      );
    } else {
      this.state.transition(STATES.PLAYING, { force: true });
    }
  }

  showToast(text, portrait = null, ticks = 110, color = '#ffd43b') {
    this.toast = { text, portrait, ticks, color };
  }

  showDeathGif(reason, caption, streak = 1, ticks = 120) {
    const gif = pickLaughGif(reason, streak, this.lastLaughGifId);
    this.lastLaughGifId = gif.id;
    this.deathGifTicks = ticks;

    const ui = this._gifUi;
    if (!ui?.root) return;
    ui.root.style.setProperty('--gif-accent', gif.accent);
    if (ui.img) {
      ui.img.src = gif.src;
      ui.img.alt = gif.alt;
    }
    if (ui.badge) ui.badge.textContent = gif.badge;
    if (ui.streak) ui.streak.textContent = streak > 1 ? `x${streak}` : '';
    if (ui.caption) ui.caption.textContent = caption;
    ui.root.setAttribute('aria-hidden', 'false');
    ui.root.classList.remove('is-visible');
    void ui.root.offsetWidth; // re-trigger pop animation on rapid streak deaths
    ui.root.classList.add('is-visible');
  }

  hideDeathGif() {
    this.deathGifTicks = 0;
    const ui = this._gifUi;
    if (!ui?.root) return;
    ui.root.classList.remove('is-visible');
    ui.root.setAttribute('aria-hidden', 'true');
  }

  _handlePlayerDeath(reason, deathX, deathY) {
    if (!this.state.is(STATES.PLAYING)) return;

    // Classic Super Mario pit pop-up so the player clearly sees the frog knocked out!
    if (reason === 'pit' && this.currentLevel) {
      this.player.y = Math.min(this.player.y, this.currentLevel.worldHeight - 10);
    }
    this.player.kill();
    if (reason === 'pit') {
      this.player.vy = -255;
      this.player.vx = 0;
    }
    this.state.transition(STATES.DYING);
    this.dyingTicks = 0;
    this.scheduler.cancelByTag('level');
    this.scheduler.cancelByTag('respawn');
    this.audio.stopBgm();

    this.levelDeathStreak += 1;
    this.saveManager.recordDeath(this.currentLevelNum, reason);
    this._checkAchievements();
    this.camera.shake(4, 10);
    this.audio.play(reason === 'meme' || reason === 'hud' ? 'vineBoom' : 'die');
    this._spawnDust(this.player.cx, this.player.cy, 12, '#9ef06c');

    const roastVars = {
      totalDeaths: this.saveManager.data.totalDeaths,
      streak: this.levelDeathStreak,
      world: this.currentLevel.world,
      stage: this.currentLevel.stage,
    };

    const roast = getDeathRoast(reason, roastVars);
    this.lastDeathReason = reason;
    this.lastDeathRoast = roast.text;

    // Keep the cause-matched laughing GIF visible while waiting for manual Reset/Retry
    this.showDeathGif(reason, roast.text, this.levelDeathStreak, 99999);
    this.scheduler.after(
      14,
      () => {
        if (this.state.is(STATES.DYING)) this.audio.play('laugh');
      },
      'laughSfx'
    );

    // World 3 Carryover Roast persistence (capped at 3 FIFO + spawn safe-zone)
    if (this.currentLevel.carryoverEnabled) {
      this._maybeAddCarryoverRoast(deathX, deathY, roastVars);
    }
  }

  _maybeAddCarryoverRoast(deathX, deathY, roastVars) {
    const level = this.currentLevel;
    const clampedX = Math.max(24, Math.min(level.worldWidth - 68, deathX - 20));
    const clampedY = Math.max(56, Math.min(level.worldHeight - 54, deathY - 8));

    const distFromSpawn = Math.hypot(clampedX - level.spawn.x, clampedY - level.spawn.y);
    if (distFromSpawn < PHYSICS.SPAWN_SAFE_RADIUS) return;
    if (this.activeCheckpoint && this.activeCheckpoint.levelNum === level.levelNum) {
      const distFromCp = Math.hypot(clampedX - this.activeCheckpoint.x, clampedY - this.activeCheckpoint.y);
      if (distFromCp < PHYSICS.SPAWN_SAFE_RADIUS) return;
    }

    const info = getCarryoverCaption(roastVars);
    const steppingStone = level.carryoverSteppingStone;
    const meme = new LethalMeme({
      x: clampedX,
      y: clampedY,
      w: 58,
      h: 20,
      behavior: 'carryover',
      caption: info.caption,
      subCaption: steppingStone ? 'STEP ON ME' : 'CARRYOVER',
      portrait: null,
      bgColor: steppingStone ? '#14532d' : '#2b1222',
      accentColor: steppingStone ? '#40c057' : '#ff595e',
      lethal: !steppingStone,
      solid: steppingStone,
      persistOnRespawn: true,
    });

    const list = this.carryoverByLevel.get(level.levelNum) || [];
    list.push(meme);
    while (list.length > PHYSICS.CARRYOVER_MAX) {
      list.shift();
    }
    this.carryoverByLevel.set(level.levelNum, list);
  }

  _handleLevelClear() {
    if (!this.state.is(STATES.PLAYING)) return;

    // Check fake-touch flagpole betrayal (first touch is a trap, real flagpole relocates!)
    const goal = this.currentLevel?.goal;
    if (goal && goal.betrayConfig) {
      const cfg = goal.betrayConfig;
      goal.betrayConfig = null;
      goal.betrayFlashTicks = 24;
      this.saveManager.incrementStat('flagpoleBetrayals');
      this._checkAchievements();
      this.camera.shake(4, 12);
      this.audio.play('fakeClear');
      this._spawnDust(goal.cx, goal.cy, 14, '#ff595e');
      this.showToast(cfg.toast || 'WRONG FLAGPOLE! CATCH IT!', 'clown', 85, '#ff595e');

      if (cfg.spawnBoo) {
        this.currentLevel.memes.push(
          new LethalMeme({
            x: Math.max(24, goal.x - 96),
            y: goal.y + 8,
            w: 32,
            h: 22,
            behavior: 'booChase',
            speed: 82,
            caption: 'SIKE!',
            portrait: 'boo',
          })
        );
      }

      if (cfg.sink) {
        goal.sinkAndPop(cfg.col, cfg.row);
      } else {
        goal.x = cfg.col * TILE_SIZE + 1;
        goal.baseY = cfg.row * TILE_SIZE - goal.h + TILE_SIZE;
        goal.y = goal.baseY;
        goal.targetX = goal.x;
        goal.targetY = goal.baseY;
      }
      if (cfg.spikyBase) goal.spikyBase = true;
      if (cfg.floatTiles) goal.floatUpBy(cfg.floatTiles * TILE_SIZE, 105);
      return;
    }

    this.state.transition(STATES.CLEAR);
    this.activeCheckpoint = null;
    this.scheduler.cancelByTag('level');

    const elapsedSec = Math.max(0.1, Math.round((this.attemptTicks / 60) * 10) / 10);
    const deathless = this.levelDeathStreak === 0;
    const { isNewBest } = this.saveManager.recordClear(this.currentLevelNum, {
      deathless,
      elapsedSec,
    });
    this.lastClearTimeSec = elapsedSec;
    this.lastClearIsNewBest = isNewBest;
    this.lastClearWasDeathless = deathless;

    // Classic Mario arcade clear bonus: 1000 base + 500 flawless + remaining time bonus
    const timeLeftSec = Math.max(0, Math.ceil(this.remainingTicks / 60));
    const flawlessBonus = deathless ? 500 : 0;
    const speedBonus = Math.min(500, timeLeftSec * 10);
    this.lastClearBonus = 1000 + flawlessBonus + speedBonus;
    this.saveManager.addScore(this.lastClearBonus);
    this._checkAchievements();

    this.audio.stopBgm();
    this.audio.play('clear');
    this._spawnDust(this.player.cx, this.player.cy, 18, '#ffd43b');
  }

  _handleMysteryBox(tile, level) {
    const kind = tile.mysteryType;
    if (!kind || kind === 'custom') return;

    const dir = this.player && this.player.cx > tile.cx ? -1 : 1;

    switch (kind) {
      case 'coinBurst': {
        const pts = 200;
        this.saveManager.recordCoin();
        this.saveManager.recordCoin();
        this.saveManager.addScore(pts);
        this.audio.play('coin');
        this._spawnDust(tile.cx, tile.y - 4, 10, '#ffd43b');
        this._spawnFloatingText(tile.cx, tile.y - 8, `+${pts}`, '#ffd43b');
        break;
      }

      case 'taxBurst': {
        this.saveManager.addScore(-200);
        this.audio.play('coinTax');
        this.camera.shake(3, 8);
        this._spawnDust(tile.cx, tile.y - 4, 10, '#ff595e');
        this._spawnFloatingText(tile.cx, tile.y - 8, '-200 TAX!', '#ff595e');
        break;
      }

      case 'mushroom': {
        this.audio.play('powerup');
        level.hazards.push(
          new Hazard({
            x: tile.x,
            y: tile.y,
            w: TILE_SIZE,
            h: TILE_SIZE,
            kind: 'mushroom',
            vx: 66 * dir,
            vy: 0,
            gravity: 680,
            reason: 'mushroom',
            physicsItem: true,
            riseTicks: 18,
          })
        );
        break;
      }

      case 'homingMushroom': {
        this.audio.play('powerup');
        level.hazards.push(
          new Hazard({
            x: tile.x,
            y: tile.y,
            w: TILE_SIZE,
            h: TILE_SIZE,
            kind: 'homingMushroom',
            vx: 76 * dir,
            vy: 0,
            gravity: 680,
            reason: 'mushroom',
            physicsItem: true,
            riseTicks: 18,
          })
        );
        break;
      }

      case 'trollStar': {
        this.audio.play('powerup');
        level.hazards.push(
          new Hazard({
            x: tile.x,
            y: tile.y,
            w: TILE_SIZE,
            h: TILE_SIZE,
            kind: 'trollStar',
            vx: 84 * dir,
            vy: -160,
            gravity: 640,
            reason: 'star',
            physicsItem: true,
            riseTicks: 16,
          })
        );
        break;
      }

      default:
        break;
    }
  }

  _executeAction(action, level, player) {
    switch (action.type) {
      case 'vanishTiles': {
        for (const t of level.tiles) {
          if (t.tag === action.tag && t.active) {
            t.startFall();
          }
        }
        break;
      }

      case 'slideTiles': {
        for (const t of level.tiles) {
          if (t.tag === action.tag && t.active) {
            t.startSlide(action.vx || 0, action.vy || 0, action.ticks || 30);
          }
        }
        break;
      }

      case 'spawnSpike': {
        const sx = action.atPlayerX
          ? Math.max(16, Math.min(level.worldWidth - TILE_SIZE - 16, player.cx - TILE_SIZE * 0.5))
          : (action.col ?? 0) * TILE_SIZE;
        const h = new Hazard({
          x: sx,
          y: (action.row ?? 0) * TILE_SIZE,
          w: TILE_SIZE,
          h: TILE_SIZE,
          kind: 'spike',
          dir: action.dir || 'up',
          vx: action.vx || 0,
          vy: action.vy || 0,
          gravity: action.gravity || 0,
          reason: 'spike',
        });
        if (action.moveTicks !== undefined) {
          h.moveTicks = action.moveTicks;
        }
        level.hazards.push(h);
        break;
      }

      case 'moveGoal': {
        if (level.goal) {
          level.goal.runAwayBy((action.deltaTiles || 3) * TILE_SIZE, action.speed || 140, {
            hop: Boolean(action.hop),
          });
        }
        break;
      }

      case 'jukeGoal': {
        if (level.goal) {
          const dir = player.cx < level.goal.cx ? -1 : 1;
          const dist = (action.deltaTiles || 5) * TILE_SIZE;
          const targetX = Math.max(
            32,
            Math.min(level.worldWidth - 32, level.goal.x + dir * dist)
          );
          level.goal.jukeTo(targetX, action.speed || 225);
          this.audio.play('flip');
        }
        break;
      }

      case 'floatGoal': {
        if (level.goal) {
          level.goal.floatUpBy((action.deltaTiles || 3) * TILE_SIZE, action.speed || 95);
          this.audio.play('flip');
        }
        break;
      }

      case 'sinkGoal': {
        if (level.goal) {
          level.goal.sinkAndPop(action.popCol ?? 4, action.popRow ?? 17);
          this.audio.play('pipe');
        }
        break;
      }

      case 'spikyGoal': {
        if (level.goal) {
          level.goal.spikyBase = action.enabled !== undefined ? action.enabled : true;
          this.audio.play('bonk');
        }
        break;
      }

      case 'teleportGoal': {
        if (level.goal) {
          level.goal.runningAway = false;
          level.goal.x = (action.col ?? 4) * TILE_SIZE + 1;
          level.goal.baseY = (action.row ?? 17) * TILE_SIZE - level.goal.h + TILE_SIZE;
          level.goal.y = level.goal.baseY;
          level.goal.targetX = level.goal.x;
          level.goal.targetY = level.goal.baseY;
        }
        break;
      }

      case 'flipConveyors': {
        for (const t of level.tiles) {
          if (t.kind === 'conveyor' && t.active) {
            t.conveyorSpeed = -t.conveyorSpeed;
          }
        }
        this.camera.shake(2, 6);
        this.audio.play('flip');
        break;
      }

      case 'flipGravity': {
        player.gravityDir = action.dir ?? -player.gravityDir;
        player.grounded = false;
        player.standingTile = null;
        player.vy = 40 * player.gravityDir;
        this.camera.shake(3, 8);
        this.audio.play('flip');
        break;
      }

      case 'invertControls': {
        this.input.invertHorizontal =
          action.enabled !== undefined ? action.enabled : !this.input.invertHorizontal;
        this.camera.shake(3, 8);
        this.audio.play('flip');
        break;
      }

      case 'spawnMeme': {
        const w = action.w || 64;
        const h = action.h || 24;
        const x = action.atPlayerX
          ? Math.max(16, Math.min(level.worldWidth - w - 16, player.cx - w * 0.5))
          : (action.col ?? 10) * TILE_SIZE;
        const y = (action.row ?? 2) * TILE_SIZE;

        level.memes.push(
          new LethalMeme({
            x,
            y,
            w,
            h,
            vx: action.vx || 0,
            vy: action.vy || 0,
            behavior: action.behavior || 'slamDown',
            caption: action.caption || 'SKILL ISSUE',
            subCaption: action.subCaption || '',
            portrait: action.portrait ?? null,
            bgColor: action.bgColor || '#1b1d2b',
            accentColor: action.accentColor || '#ff595e',
            lethal: action.lethal ?? true,
            solid: action.solid ?? false,
            targetX: action.targetCol !== undefined ? action.targetCol * TILE_SIZE : null,
            targetY: action.targetRow !== undefined ? action.targetRow * TILE_SIZE : null,
            speed: action.speed ?? level.difficulty.hazardSpeed,
          })
        );
        break;
      }

      case 'detachHud': {
        const slot = action.slot || 'time';
        if (level.detachedHudSlots.has(slot)) break;
        level.detachedHudSlots.add(slot);

        // Detach from exact on-screen HUD bar coordinates into world space!
        const screenX = HUD_SLOT_SCREEN_X[slot] ?? 200;
        const worldPos = this.camera.screenToWorld(screenX, 4);
        // Position slightly ahead of player if HUD slot was far behind so the gag always hits
        const dropX = Math.max(player.x + 28, Math.min(level.worldWidth - 70, worldPos.x));

        const hudMeme = new LethalMeme({
          x: dropX,
          y: 4,
          w: 58,
          h: 20,
          behavior: 'hudDrop',
          caption: action.caption || slot.toUpperCase(),
          hudSlot: slot,
          targetY: level.worldHeight - 32 - 20,
        });
        hudMeme.reason = 'hud';
        level.memes.push(hudMeme);
        this.showToast(`THE ${slot.toUpperCase()} HUD DETACHED!`, 'skull', 80, '#ff595e');
        break;
      }

      case 'toast': {
        this.showToast(action.text, action.portrait || null, action.ticks || 105);
        break;
      }

      case 'playSfx': {
        this.audio.play(action.sfx);
        break;
      }

      default:
        break;
    }
  }

  _spawnDust(x, y, count, color) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 120,
        vy: (Math.random() - 0.8) * 110,
        life: 16 + Math.floor(Math.random() * 14),
        size: Math.random() > 0.5 ? 3 : 2,
        color,
      });
    }
  }

  _spawnFloatingText(x, y, text, color = '#ffd43b') {
    this.floatingTexts.push({ x, y, text, color, life: 40 });
  }

  _updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= 1;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += 320 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= 1;
      ft.y -= 28 * dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  _nextLevelNum() {
    return Math.min(60, this.currentLevelNum + 1);
  }

  update(dt, tick) {
    this.tickCount = tick;
    this.state.tick();

    // Poll W3C Gamepad API each fixed tick (Xbox / PlayStation / Switch controllers)
    if (this.input.pollGamepad()) {
      this.showToast('GAMEPAD CONNECTED!', 'smugFrog', 85, '#4ade80');
    }

    const isPaused = this.state.is(STATES.PAUSED);

    // Advance floating Achievement Unlocked banner queue
    if (this.activeAchievementBanner) {
      this.activeAchievementBanner.ticks -= 1;
      if (this.activeAchievementBanner.ticks <= 0) {
        this.activeAchievementBanner = null;
      }
    }
    if (!this.activeAchievementBanner && this.achievementQueue.length > 0) {
      const nextAch = this.achievementQueue.shift();
      this.activeAchievementBanner = { ach: nextAch, ticks: 165 };
    }

    if (!isPaused) {
      this.scheduler.update();
      this.audio.update();

      if (this.toast && this.toast.ticks > 0) {
        this.toast.ticks -= 1;
      }

      if (this.deathGifTicks > 0 && !this.state.is(STATES.DYING)) {
        this.deathGifTicks -= 1;
        if (this.deathGifTicks <= 0 || !this.state.is(STATES.PLAYING)) {
          this.hideDeathGif();
        }
      }
    }

    // Global hotkeys (separate BGM & SFX toggles + Fullscreen)
    if (this.input.wasPressed('KeyB')) {
      const bgmMuted = this.audio.toggleBgm();
      this._syncToolbar?.();
      this.showToast(bgmMuted ? 'MUSIC OFF' : 'MUSIC ON', null, 50, '#93c5fd');
    }
    if (this.input.wasPressed('KeyM')) {
      const sfxMuted = this.audio.toggleSfx();
      this._syncToolbar?.();
      this.showToast(sfxMuted ? 'SFX MUTED' : 'SFX ON', null, 50, '#93c5fd');
    }
    if (this.input.wasPressed('KeyF')) {
      const bezel = document.getElementById('cabinet-bezel');
      if (!document.fullscreenElement) {
        bezel?.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    }

    // State-specific update
    if (this.state.is(STATES.TITLE)) {
      this._updateTitle();
    } else if (this.state.is(STATES.OVERWORLD)) {
      this._updateOverworldMap();
    } else if (this.state.is(STATES.WORLD_MAP)) {
      this._updateWorldProgressMap();
    } else if (this.state.is(STATES.SHOP)) {
      this._updateShop();
    } else if (this.state.is(STATES.TROPHIES)) {
      this._updateTrophies();
    } else if (this.state.is(STATES.INTRO)) {
      if (this.input.wasAnyPressed(['Enter', 'Space']) || this.input.pointer.clicked) {
        this.scheduler.cancelByTag('level');
        this.state.transition(STATES.PLAYING);
      }
    } else if (this.state.is(STATES.PAUSED)) {
      this._updatePaused();
    } else if (this.state.is(STATES.DYING)) {
      this._updateDying(dt);
    } else if (this.state.is(STATES.PLAYING)) {
      this._updateGameplay(dt);
    } else if (this.state.is(STATES.CLEAR)) {
      this._updateParticles(dt);
      const clickMap =
        this.input.pointer.clicked &&
        this.input.pointer.x >= 322 &&
        this.input.pointer.x <= 442 &&
        this.input.pointer.y >= 198 &&
        this.input.pointer.y <= 228;
      if (clickMap || this.input.wasPressed('Escape')) {
        this.openOverworldMap(this._nextLevelNum());
      } else if (this.input.wasAnyPressed(['Enter', 'Space']) || this.input.pointer.clicked) {
        this.audio.play('menuSelect');
        if (this.currentLevelNum >= 60) {
          this.toggleWorldProgressMap();
        } else {
          this.loadLevel(this._nextLevelNum(), { showIntro: true, clearCarryover: true });
        }
      }
    }

    this.input.endTick();
  }

  _updateTitle() {
    if (this.input.wasAnyPressed(['Enter', 'Space']) || this.input.pointer.clicked) {
      this.audio.play('menuSelect');
      this.openOverworldMap(this.getHighestUnlockedLevelNum());
    }
  }

  _updateOverworldMap() {
    this.worldMap.update();

    if (this.input.wasPressed('Escape')) {
      this.audio.play('menuMove');
      this.state.transition(STATES.TITLE);
      return;
    }

    if (this.input.wasPressed('KeyK')) {
      this.openShop();
      return;
    }
    if (this.input.wasPressed('KeyT')) {
      this.openTrophies();
      return;
    }

    const cur = this.worldMap.selectedLevelNum;

    // Move frog forward/backward along the winding path
    if (this.input.wasAnyPressed(['ArrowRight', 'KeyD'])) {
      this._tryHopMapTo(Math.min(60, cur + 1));
    } else if (this.input.wasAnyPressed(['ArrowLeft', 'KeyA'])) {
      this._tryHopMapTo(Math.max(1, cur - 1));
    }

    // Pointer click on footer CTAs (SKINS, TROPHY, PLAY) or map nodes
    if (this.input.pointer.clicked) {
      const { x, y } = this.input.pointer;
      // Footer SKINS button
      if (x >= 288 && x <= 364 && y >= 272 && y <= 308) {
        this.openShop();
        return;
      }
      // Footer TROPHY button
      if (x >= 370 && x <= 446 && y >= 272 && y <= 308) {
        this.openTrophies();
        return;
      }
      // Footer PLAY CTA
      if (x >= 452 && x <= 562 && y >= 272 && y <= 308) {
        this.audio.play('menuSelect');
        this.loadLevel(cur, { showIntro: true, clearCarryover: true });
        return;
      }

      // Check clickable map nodes
      const worldX = x + this.worldMap.cameraX;
      for (const node of this.worldMap.nodes) {
        const dist = Math.hypot(worldX - node.x, y - node.y);
        if (dist <= 16) {
          if (node.levelNum === cur) {
            this.audio.play('menuSelect');
            this.loadLevel(cur, { showIntro: true, clearCarryover: true });
          } else {
            this._tryHopMapTo(node.levelNum);
          }
          return;
        }
      }
    }

    if (this.input.wasAnyPressed(['Enter', 'Space'])) {
      this.audio.play('menuSelect');
      this.loadLevel(cur, { showIntro: true, clearCarryover: true });
    }
  }

  _updateShop() {
    if (this.input.wasPressed('Escape')) {
      this.openOverworldMap(this.worldMap.selectedLevelNum);
      return;
    }

    const total = FROG_SKINS.length;
    if (this.input.wasAnyPressed(['ArrowRight', 'KeyD'])) {
      this.shopIndex = (this.shopIndex + 1) % total;
      this.audio.play('menuMove');
    } else if (this.input.wasAnyPressed(['ArrowLeft', 'KeyA'])) {
      this.shopIndex = (this.shopIndex - 1 + total) % total;
      this.audio.play('menuMove');
    } else if (this.input.wasAnyPressed(['ArrowDown', 'KeyS'])) {
      this.shopIndex = (this.shopIndex + 4) % total;
      this.audio.play('menuMove');
    } else if (this.input.wasAnyPressed(['ArrowUp', 'KeyW'])) {
      this.shopIndex = (this.shopIndex - 4 + total) % total;
      this.audio.play('menuMove');
    }

    if (this.input.wasAnyPressed(['Enter', 'Space'])) {
      this._activateShopSkin(FROG_SKINS[this.shopIndex].id);
      return;
    }

    if (this.input.pointer.clicked) {
      const { x, y } = this.input.pointer;
      // Top-right BACK [ESC] button
      if (x >= 472 && x <= 562 && y >= 10 && y <= 34) {
        this.openOverworldMap(this.worldMap.selectedLevelNum);
        return;
      }

      // 4x2 grid of skin cards: w=128, h=92, gap=10, start=(17, 58)
      for (let i = 0; i < total; i++) {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const cx = 17 + col * 138;
        const cy = 58 + row * 102;
        if (x >= cx && x <= cx + 128 && y >= cy && y <= cy + 92) {
          this.shopIndex = i;
          this._activateShopSkin(FROG_SKINS[i].id);
          return;
        }
      }
    }
  }

  _activateShopSkin(skinId) {
    const res = this.saveManager.buyOrEquipSkin(skinId);
    if (res.status === 'purchased') {
      this.audio.play('buy');
      this.showToast(`UNLOCKED ${res.skin.name.toUpperCase()}!`, 'smugFrog', 85, '#4ade80');
      this._checkAchievements();
      this._syncToolbar?.();
    } else if (res.status === 'equipped') {
      this.audio.play('menuSelect');
      this.showToast(`EQUIPPED ${res.skin.name.toUpperCase()}!`, null, 60, '#ffd43b');
      this._syncToolbar?.();
    } else if (res.status === 'insufficient') {
      this.audio.play('bonk');
      this.showToast(`NEED ${res.needed} MORE COINS!`, 'clown', 75, '#ff595e');
    }
  }

  _updateTrophies() {
    if (this.input.wasAnyPressed(['Escape', 'Enter', 'Space'])) {
      this.openOverworldMap(this.worldMap.selectedLevelNum);
      return;
    }

    if (this.input.pointer.clicked) {
      const { x, y } = this.input.pointer;
      if (x >= 472 && x <= 562 && y >= 10 && y <= 34) {
        this.openOverworldMap(this.worldMap.selectedLevelNum);
      }
    }
  }

  _updateWorldProgressMap() {
    if (this.input.wasAnyPressed(['Escape', 'Enter', 'Space'])) {
      this.openOverworldMap(this.worldMap.selectedLevelNum);
      return;
    }

    if (this.input.pointer.clicked) {
      const { x, y } = this.input.pointer;
      const stops = [
        { world: 1, x: 102, y: 112 },
        { world: 2, x: 288, y: 102 },
        { world: 3, x: 474, y: 116 },
        { world: 4, x: 474, y: 214 },
        { world: 5, x: 288, y: 224 },
        { world: 6, x: 102, y: 214 },
      ];
      for (const stop of stops) {
        const cx = stop.x - 76;
        const cy = stop.y - 37;
        if (x >= cx && x <= cx + 152 && y >= cy && y <= cy + 74) {
          if (!this.isWorldUnlocked(stop.world)) {
            this.showToast(
              `LOCKED! CLEAR ALL 10 IN WORLD ${stop.world - 1} FIRST!`,
              'skull',
              95,
              '#ff595e'
            );
            this.audio.play('bonk');
            return;
          }
          // Jump to the furthest unlocked level inside that world
          const start = (stop.world - 1) * 10 + 1;
          let target = start;
          for (let n = start; n < start + 10; n++) {
            if (this.isLevelUnlocked(n)) target = n;
          }
          this.audio.play('menuSelect');
          this.openOverworldMap(target);
          return;
        }
      }
    }
  }

  _tryHopMapTo(targetLevelNum) {
    if (targetLevelNum === this.worldMap.selectedLevelNum) return;

    if (!this.isLevelUnlocked(targetLevelNum)) {
      const targetWorld = Math.ceil(targetLevelNum / 10);
      if (!this.isWorldUnlocked(targetWorld)) {
        this.showToast(
          `WORLD ${targetWorld} LOCKED! CLEAR ALL 10 IN WORLD ${targetWorld - 1}!`,
          'skull',
          95,
          '#ff595e'
        );
      } else {
        const prevMeta = this.catalog.getLevelMeta(targetLevelNum - 1);
        this.showToast(
          `LOCKED! CLEAR ${prevMeta.world}-${prevMeta.stage} FIRST!`,
          'skull',
          85,
          '#ff595e'
        );
      }
      this.audio.play('bonk');
      return;
    }

    this.worldMap.hopToLevel(targetLevelNum);
    this.audio.play('jump');
    this._syncToolbar?.();
  }

  _updatePaused() {
    if (this.input.wasAnyPressed(['KeyP', 'Enter', 'Space'])) {
      this.togglePause();
      return;
    }
    if (this.input.wasPressed('Escape')) {
      this.openOverworldMap(this.currentLevelNum);
      return;
    }
    if (this.input.wasPressed('KeyR')) {
      this.audio.play('menuMove');
      this.showToast('ROOM RESET!', null, 45, '#93c5fd');
      this.loadLevel(this.currentLevelNum, { showIntro: false, clearCarryover: true });
      return;
    }

    if (this.input.pointer.clicked) {
      const { x, y } = this.input.pointer;
      // RESUME [P] button: x 146..244, y 178..208
      if (x >= 146 && x <= 244 && y >= 178 && y <= 208) {
        this.togglePause();
        return;
      }
      // RESET [R] button: x 252..338, y 178..208
      if (x >= 252 && x <= 338 && y >= 178 && y <= 208) {
        this.audio.play('menuMove');
        this.showToast('ROOM RESET!', null, 45, '#93c5fd');
        this.loadLevel(this.currentLevelNum, { showIntro: false, clearCarryover: true });
        return;
      }
      // MAP [ESC] button: x 346..430, y 178..208
      if (x >= 346 && x <= 430 && y >= 178 && y <= 208) {
        this.openOverworldMap(this.currentLevelNum);
        return;
      }
    }
  }

  _updateDying(dt) {
    this.dyingTicks += 1;

    // Super Mario-style freeze-frame hit-stop (first 10 ticks), then frog hops & tumbles off-screen!
    if (this.dyingTicks > 10 && this.player) {
      this.player.updateAnim(dt);
    }
    this._updateParticles(dt);
    if (this.camera.shakeTicks > 0) {
      this.camera.update(null, 0);
    }

    if (this.input.wasPressed('Escape')) {
      this.openOverworldMap(this.currentLevelNum);
      return;
    }

    // Allow manual R reset after the brief shock beat, and Space/Enter/click once the Frog Out message appears
    if (this.dyingTicks >= 12 && this.input.wasPressed('KeyR')) {
      this.retryAfterDeath();
      return;
    }

    if (this.dyingTicks >= 34) {
      if (this.input.wasAnyPressed(['Enter', 'Space'])) {
        this.retryAfterDeath();
        return;
      }
      if (this.input.pointer.clicked) {
        const { x, y } = this.input.pointer;
        // MAP [ESC] button: x 266..380, y 202..230
        if (x >= 266 && x <= 380 && y >= 202 && y <= 230) {
          this.openOverworldMap(this.currentLevelNum);
          return;
        }
        // RESET / RETRY [R] button (or anywhere else on the canvas to resume easily on mobile!)
        this.retryAfterDeath();
      }
    }
  }

  _updateGameplay(dt) {
    if (this.input.wasPressed('KeyP') && !this.pipeTransition) {
      this.togglePause();
      return;
    }

    if (this.input.wasPressed('Escape')) {
      this.openOverworldMap(this.currentLevelNum);
      return;
    }

    // Manual full room reset (clears World 3 Carryover Roasts too!)
    if (this.input.wasPressed('KeyR')) {
      this.scheduler.cancelByTag('respawn');
      this.audio.play('menuMove');
      this.showToast('ROOM RESET!', null, 45, '#93c5fd');
      this.loadLevel(this.currentLevelNum, { showIntro: false, clearCarryover: true });
      return;
    }

    const level = this.currentLevel;

    // Handle active Mario pipe descent / emerge transition
    if (this.pipeTransition) {
      this._updatePipeTransition();
      this._updateParticles(dt);
      return;
    }

    // Update animated/moving tiles, goal, boss, hazards, memes
    for (const t of level.tiles) t.update(dt);
    if (level.goal) level.goal.update(dt);
    if (level.boss && level.boss.alive) {
      level.boss.update(dt, this.player, level, this.camera, this.eventBus);
      if (level.boss.engaged) {
        // Banish trailing hallway Boo ghosts once the boss showdown begins
        for (const m of level.memes) {
          if (m.active && m.behavior === 'booChase') {
            m.active = false;
            this._spawnDust(m.cx, m.cy, 8, '#c084fc');
          }
        }
      }
    }
    for (const h of level.hazards) h.update(dt, level, this.player, this.camera, this.eventBus);
    for (const m of level.memes) m.update(dt, this.player, level, this.camera, this.eventBus);

    if (this.state.is(STATES.PLAYING)) {
      this.attemptTicks += 1;

      // Decremental Mario countdown timer -> player dies when TIME hits 000!
      if (this.remainingTicks > 0) {
        const prevSec = Math.ceil(this.remainingTicks / 60);
        this.remainingTicks -= 1;
        const nextSec = Math.ceil(this.remainingTicks / 60);
        if (nextSec !== prevSec && nextSec > 0 && nextSec <= 10) {
          this.audio.play('timeWarn');
        }
        if (this.remainingTicks <= 0) {
          this.eventBus.emit('player:die', {
            reason: 'timeout',
            x: this.player.x,
            y: this.player.y,
          });
          this.player.updateAnim(dt);
          this._updateParticles(dt);
          return;
        }
      }

      this.physics.update(level, this.player, this.input, this.camera, dt);
      this.triggers.update(level, this.player, this._triggerContext());
      this._checkWarpPipes();
    }

    this.player.updateAnim(dt);
    this.camera.update(this.player, dt);
    this._updateParticles(dt);
  }

  _checkWarpPipes() {
    this.activeWarpPrompt = null;
    const level = this.currentLevel;
    const p = this.player;
    if (!level || !p || !p.alive || !p.grounded || p.gravityDir < 0) return;

    // Check sub-level EXIT pipe first
    if (level.isSubLevel && level.exitPipe) {
      const ep = level.exitPipe;
      const pipeLeft = ep.col * TILE_SIZE;
      const pipeRight = (ep.col + 2) * TILE_SIZE;
      const pipeTop = ep.row * TILE_SIZE;
      if (
        p.cx >= pipeLeft + 2 &&
        p.cx <= pipeRight - 2 &&
        Math.abs(p.y + p.h - pipeTop) <= 4
      ) {
        this.activeWarpPrompt = { kind: 'exit', pipe: ep };
        if (this.input.downHeld) {
          this._startPipeEnter({ kind: 'exit', pipe: ep, pipeTopY: pipeTop });
        }
        return;
      }
    }

    // Check enterable warpPipes in main level
    if (!level.warpPipes || level.warpPipes.length === 0) return;
    for (const wp of level.warpPipes) {
      const pipeLeft = wp.col * TILE_SIZE;
      const pipeRight = (wp.col + 2) * TILE_SIZE;
      const pipeTop = wp.row * TILE_SIZE;
      if (
        p.cx >= pipeLeft + 2 &&
        p.cx <= pipeRight - 2 &&
        Math.abs(p.y + p.h - pipeTop) <= 4
      ) {
        this.activeWarpPrompt = { kind: 'enter', pipe: wp };
        if (this.input.downHeld) {
          this._startPipeEnter({ kind: 'enter', pipe: wp, pipeTopY: pipeTop });
        }
        return;
      }
    }
  }

  _startPipeEnter({ kind, pipe, pipeTopY }) {
    this.activeWarpPrompt = null;
    this.audio.play('pipe');
    this.player.vx = 0;
    this.player.vy = 0;
    // Center frog cleanly on the 2-wide pipe opening
    this.player.x = pipe.col * TILE_SIZE + TILE_SIZE - this.player.w * 0.5;
    this.pipeTransition = {
      phase: 'down',
      kind,
      pipe,
      pipeTopY,
      startY: this.player.y,
      ticks: 0,
      totalTicks: 24,
    };
  }

  _updatePipeTransition() {
    const pt = this.pipeTransition;
    pt.ticks += 1;
    const progress = Math.min(1, pt.ticks / pt.totalTicks);

    if (pt.phase === 'down') {
      this.player.y = pt.startY + progress * (this.player.h + 4);
      if (pt.ticks >= pt.totalTicks) {
        if (pt.kind === 'enter') {
          this._enterSubLevel(pt.pipe);
        } else {
          this._exitSubLevel();
        }
      }
    } else if (pt.phase === 'up') {
      this.player.y = pt.pipeTopY + 2 - progress * (this.player.h + 2);
      if (pt.ticks >= pt.totalTicks) {
        this.player.y = pt.pipeTopY - this.player.h;
        this.player.grounded = true;
        this.pipeTransition = null;
      }
    }
  }

  _enterSubLevel(warpPipe) {
    // Save main level snapshot so exiting returns right where we left off
    this.mainLevelBackup = {
      level: this.currentLevel,
      cameraX: this.camera.x,
      cameraConfig: { ...this.currentLevel.cameraConfig },
      returnCol: warpPipe.returnCol ?? warpPipe.col,
      returnRow: warpPipe.returnRow ?? warpPipe.row,
      invertHorizontal: this.input.invertHorizontal,
      remainingTicks: this.remainingTicks,
    };

    this.scheduler.cancelByTag('level');
    this.scheduler.cancelByTag('laughSfx');
    this.hideDeathGif();
    this.dyingTicks = 0;
    this.triggers.reset();
    this.input.consumeJumpBuffer();
    this.input.invertHorizontal = false;
    this.particles.length = 0;

    const subDef = {
      ...warpPipe.subLevel,
      levelNum: this.currentLevelNum,
      isSubLevel: true,
    };
    this.currentLevel = this.levelLoader.load(subDef, []);
    this.remainingTicks = this.currentLevel.timeLimitSec * 60;
    this.player.reset(this.currentLevel.spawn.x, this.currentLevel.spawn.y);

    this.camera.configure({
      worldWidth: this.currentLevel.worldWidth,
      worldHeight: this.currentLevel.worldHeight,
    });
    this.camera.snapTo(this.player);
    this.audio.startBgm(2); // Classic underground chiptune groove in sub-levels!
    this.pipeTransition = null;
    this.saveManager.incrementStat('subLevelsEntered');
    this._checkAchievements();
    this.showToast(
      this.currentLevel.subTitle ? `SECRET PIPE: ${this.currentLevel.subTitle}` : 'SECRET SUB-LEVEL!',
      'smugFrog',
      95,
      '#4ade80'
    );
    this._syncToolbar?.();
  }

  _exitSubLevel() {
    if (!this.mainLevelBackup) {
      this.pipeTransition = null;
      return;
    }

    const backup = this.mainLevelBackup;
    this.mainLevelBackup = null;
    this.scheduler.cancelByTag('level');
    this.scheduler.cancelByTag('laughSfx');
    this.hideDeathGif();
    this.dyingTicks = 0;
    this.triggers.reset();
    this.particles.length = 0;

    this.currentLevel = backup.level;
    this.input.invertHorizontal = backup.invertHorizontal;
    this.remainingTicks = backup.remainingTicks ?? this.currentLevel.timeLimitSec * 60;
    this.camera.configure({
      worldWidth: this.currentLevel.worldWidth,
      worldHeight: this.currentLevel.worldHeight,
      ...backup.cameraConfig,
    });

    const exitX = backup.returnCol * TILE_SIZE + TILE_SIZE - this.player.w * 0.5;
    const pipeTopY = backup.returnRow * TILE_SIZE;
    this.player.reset(exitX, pipeTopY + 2);
    this.camera.snapTo(this.player);

    this.audio.startBgm(this.currentLevel.world);
    this.audio.play('pipe');

    // Rise smoothly up out of the destination pipe!
    this.pipeTransition = {
      phase: 'up',
      pipeTopY,
      ticks: 0,
      totalTicks: 22,
    };
    this._syncToolbar?.();
  }
}

const canvas = document.getElementById('game-canvas');
const game = new RibbitRageGame(canvas);
game.start();
window.__ribbitRage = game;
