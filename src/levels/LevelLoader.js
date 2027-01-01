import { TILE_SIZE, VIRTUAL_HEIGHT } from '../core/constants.js';
import { Boss } from '../entities/Boss.js';
import { Goal, Hazard } from '../entities/Hazard.js';
import { LethalMeme } from '../entities/LethalMeme.js';
import { Tile } from '../entities/Tile.js';
import { aabbOverlap } from '../systems/PhysicsSystem.js';
import { getDifficultyProfile } from './Difficulty.js';

/**
 * Parses ASCII tile grids + declarative trigger overlays + difficulty defaults
 * into a live playable level instance.
 */
export class LevelLoader {
  constructor(catalog) {
    this.catalog = catalog;
  }

  load(definition, persistentCarryoverMemes = []) {
    const meta = this.catalog.getLevelMeta(definition.levelNum);
    const difficulty = getDifficultyProfile(definition.levelNum);
    const minRows = Math.floor(VIRTUAL_HEIGHT / TILE_SIZE);
    const rawGrid = definition.grid;
    const cols = Math.max(...rawGrid.map((r) => r.length));
    const rowOffset = Math.max(0, minRows - rawGrid.length);
    const padLine = '.'.repeat(cols);
    const grid = [...Array(rowOffset).fill(padLine), ...rawGrid];
    const rows = grid.length;

    const tiles = [];
    const hazards = [];
    const memes = [];
    const coins = [];
    let spawn = { x: 2 * TILE_SIZE, y: (rows - 4) * TILE_SIZE };
    let goal = null;

    const tagLookup = new Map();
    const mysteryLookup = new Map();
    if (definition.tileTags) {
      for (const entry of definition.tileTags) {
        const cStart = entry.colStart ?? entry.col;
        const cEnd = entry.colEnd ?? entry.col;
        const rStart = (entry.rowStart ?? entry.row) + rowOffset;
        const rEnd = (entry.rowEnd ?? entry.row) + rowOffset;
        for (let r = rStart; r <= rEnd; r++) {
          for (let c = cStart; c <= cEnd; c++) {
            if (entry.tag) tagLookup.set(`${c},${r}`, entry.tag);
            if (entry.mysteryType) mysteryLookup.set(`${c},${r}`, entry.mysteryType);
          }
        }
      }
    }

    for (let r = 0; r < rows; r++) {
      const line = grid[r];
      for (let c = 0; c < line.length; c++) {
        const ch = line[c];
        const tag = tagLookup.get(`${c},${r}`) || null;

        switch (ch) {
          case '.':
          case ' ':
            break;
          case 'P':
            spawn = { x: c * TILE_SIZE + 1, y: r * TILE_SIZE + 2 };
            break;
          case 'G':
            goal = new Goal({ col: c, row: r, style: 'flagpole' });
            break;
          case '#':
            tiles.push(new Tile({ col: c, row: r, kind: 'ground', solid: true, tag }));
            break;
          case 'B':
            tiles.push(new Tile({ col: c, row: r, kind: 'brick', solid: true, tag }));
            break;
          case '?':
            tiles.push(
              new Tile({
                col: c,
                row: r,
                kind: 'question',
                solid: true,
                tag,
                mysteryType: mysteryLookup.get(`${c},${r}`) || null,
              })
            );
            break;
          case 'C':
            tiles.push(
              new Tile({
                col: c,
                row: r,
                kind: 'crumble',
                solid: true,
                crumbleDelay: difficulty.crumbleDelayTicks,
                tag,
              })
            );
            break;
          case 'F':
            // Fake solid: looks like ground, frog drops right through!
            tiles.push(new Tile({ col: c, row: r, kind: 'fakeSolid', solid: false, tag }));
            break;
          case 'K':
            // Kaizo invisible troll block: hidden until head-bonked from underneath!
            tiles.push(new Tile({ col: c, row: r, kind: 'invisible', solid: false, tag }));
            break;
          case 'I':
            tiles.push(new Tile({ col: c, row: r, kind: 'ice', solid: true, tag }));
            break;
          case '>':
            tiles.push(
              new Tile({
                col: c,
                row: r,
                kind: 'conveyor',
                solid: true,
                conveyorSpeed: 68,
                tag,
              })
            );
            break;
          case '<':
            tiles.push(
              new Tile({
                col: c,
                row: r,
                kind: 'conveyor',
                solid: true,
                conveyorSpeed: -68,
                tag,
              })
            );
            break;
          case 'M':
            tiles.push(
              new Tile({
                col: c,
                row: r,
                kind: 'moving',
                solid: true,
                moveRangeX: 28,
                moveSpeed: 1.8,
                tag,
              })
            );
            break;
          case 'T':
            tiles.push(new Tile({ col: c, row: r, kind: 'pipeTop', solid: true, tag }));
            break;
          case '|':
            tiles.push(new Tile({ col: c, row: r, kind: 'pipeBody', solid: true, tag }));
            break;
          case '^':
            hazards.push(
              new Hazard({
                x: c * TILE_SIZE,
                y: r * TILE_SIZE,
                w: TILE_SIZE,
                h: TILE_SIZE,
                kind: 'spike',
                dir: 'up',
                reason: 'spike',
                tag,
              })
            );
            break;
          case 'v':
            hazards.push(
              new Hazard({
                x: c * TILE_SIZE,
                y: r * TILE_SIZE,
                w: TILE_SIZE,
                h: TILE_SIZE,
                kind: 'spike',
                dir: 'down',
                reason: 'spike',
                tag,
              })
            );
            break;
          case 'o':
            coins.push({
              x: c * TILE_SIZE + 3,
              y: r * TILE_SIZE + 2,
              w: 10,
              h: 12,
              col: c,
              row: r,
              kind: 'real',
              value: 100,
              active: true,
              tag,
            });
            break;
          case '$':
            // Fool's Gold: looks identical to a spinning coin, lethal trap on touch!
            coins.push({
              x: c * TILE_SIZE + 3,
              y: r * TILE_SIZE + 2,
              w: 10,
              h: 12,
              col: c,
              row: r,
              kind: 'trapLethal',
              value: 0,
              active: true,
              tag,
            });
            break;
          case '%':
            // Coin Tax trap: looks identical to a coin, steals -250 score on touch!
            coins.push({
              x: c * TILE_SIZE + 3,
              y: r * TILE_SIZE + 2,
              w: 10,
              h: 12,
              col: c,
              row: r,
              kind: 'trapTax',
              value: -250,
              active: true,
              tag,
            });
            break;
          case '~':
            tiles.push(new Tile({ col: c, row: r, kind: 'lava', solid: false, tag }));
            hazards.push(
              new Hazard({
                x: c * TILE_SIZE,
                y: r * TILE_SIZE + 4,
                w: TILE_SIZE,
                h: TILE_SIZE - 4,
                kind: 'lava',
                reason: 'lava',
                tag,
              })
            );
            break;
          default:
            break;
        }
      }
    }

    // Spawn explicit dynamic hazards (saws, thwomps, firebars, popSpikes, rockets)
    if (definition.dynamicHazards) {
      for (const spec of definition.dynamicHazards) {
        hazards.push(this._buildDynamicHazard(spec, rowOffset, difficulty));
      }
    }

    // Spawn initial level memes (e.g. Boo-memes or sliding ice memes)
    if (definition.initialMemes) {
      for (const spec of definition.initialMemes) {
        memes.push(
          new LethalMeme({
            ...spec,
            x: spec.col !== undefined ? spec.col * TILE_SIZE : spec.x,
            y: spec.row !== undefined ? (spec.row + rowOffset) * TILE_SIZE : spec.y,
            speed: spec.speed ?? difficulty.hazardSpeed * 0.65,
          })
        );
      }
    }

    // Re-attach World 3 carryover roasts from previous attempts
    for (const cm of persistentCarryoverMemes) {
      memes.push(cm);
    }

    // Optional initial flagpole modifiers (spikyBase, fake-touch betrayConfig)
    if (goal && definition.goalConfig) {
      if (definition.goalConfig.spikyBase) {
        goal.spikyBase = true;
      }
      if (definition.goalConfig.betrayTo) {
        goal.betrayConfig = {
          ...definition.goalConfig.betrayTo,
          row: definition.goalConfig.betrayTo.row + rowOffset,
        };
      }
    }

    // Clone trigger objects and adjust row coordinates for vertical padding
    const shiftAction = (a) => ({
      ...a,
      ...(a.row !== undefined ? { row: a.row + rowOffset } : {}),
      ...(a.targetRow !== undefined ? { targetRow: a.targetRow + rowOffset } : {}),
      ...(a.popRow !== undefined ? { popRow: a.popRow + rowOffset } : {}),
    });
    const triggers = (definition.triggers || []).map((t) => ({
      ...t,
      ...(t.y !== undefined ? { y: t.y + rowOffset } : {}),
      do: Array.isArray(t.do) ? t.do.map(shiftAction) : shiftAction(t.do),
      fired: false,
      cooldown: 0,
    }));

    // Enrich main levels with classic floating Mario ?-mystery boxes when sparse,
    // and assign balanced deterministic outcomes (mushrooms, stars, coins, taxes)
    if (!definition.isSubLevel) {
      this._populateMysteryBoxes({
        grid,
        cols,
        rows,
        tiles,
        coins,
        spawn,
        goal,
        triggers,
        levelNum: meta.levelNum,
        world: meta.world,
      });
    } else {
      this._assignMysteryTypes(tiles, triggers, meta.levelNum, meta.world);
    }

    const warpPipes = (definition.warpPipes || []).map((wp) => ({
      ...wp,
      row: wp.row + rowOffset,
      returnRow: wp.returnRow !== undefined ? wp.returnRow + rowOffset : undefined,
    }));

    const exitPipe = definition.exitPipe
      ? { ...definition.exitPipe, row: definition.exitPipe.row + rowOffset }
      : null;

    const timeLimitSec =
      definition.timeLimitSec ??
      (definition.isSubLevel
        ? 35
        : Math.max(35, Math.min(110, Math.round(cols * 0.85 + 15 - (meta.world - 1) * 2))));

    // Optional Mini-Boss (X-10) or Mega-Boss (Level 60)
    const boss = definition.boss
      ? new Boss({
          ...definition.boss,
          row: (definition.boss.row ?? 12) + rowOffset,
          floorRow: (definition.boss.floorRow ?? 15) + rowOffset,
        })
      : null;

    // Midway Checkpoint Mini-Flag on every main level (skipped on short sub-levels)
    const checkpoint = definition.isSubLevel
      ? null
      : this._buildCheckpoint({
          grid,
          cols,
          rows,
          tiles,
          hazards,
          memes,
          spawn,
          goal,
          triggers,
          definition,
          rowOffset,
        });

    return {
      ...meta,
      difficulty,
      cols,
      rows,
      worldWidth: cols * TILE_SIZE,
      worldHeight: rows * TILE_SIZE,
      timeLimitSec,
      spawn,
      checkpoint,
      goal,
      boss,
      tiles,
      hazards,
      memes,
      coins,
      triggers,
      warpPipes,
      exitPipe,
      isSubLevel: Boolean(definition.isSubLevel),
      subTitle: definition.subTitle || '',
      cameraConfig: definition.camera || {},
      harmlessRoasts: definition.harmlessRoasts ?? meta.world === 1,
      carryoverEnabled: definition.carryoverEnabled ?? meta.world === 3,
      carryoverSteppingStone: Boolean(definition.carryoverSteppingStone),
      detachedHudSlots: new Set(),
      hint: definition.hint || '',
    };
  }

  _populateMysteryBoxes({ grid, cols, rows, tiles, coins, spawn, goal, triggers, levelNum, world }) {
    const existing = tiles.filter((t) => t.kind === 'question');
    const desired = cols >= 80 ? 3 : 2;
    const spawnCol = Math.floor(spawn.x / TILE_SIZE);
    const goalCol = goal ? Math.floor(goal.x / TILE_SIZE) : cols - 5;
    const groundRow = rows - 2;
    const boxRow = groundRow - 4;
    const occupied = new Set(tiles.map((t) => `${t.col},${t.row}`));
    const coinCells = new Set(coins.map((c) => `${c.col},${c.row}`));
    const placedCols = existing.map((t) => t.col);

    if (existing.length < desired && boxRow >= 4) {
      for (let c = 5; c < cols - 5 && placedCols.length < desired; c++) {
        if (Math.abs(c - spawnCol) < 4 || Math.abs(c - goalCol) < 4) continue;
        if (placedCols.some((pc) => Math.abs(pc - c) < 10)) continue;

        const floorCh = grid[groundRow]?.[c];
        if (floorCh !== '#' && floorCh !== 'I' && floorCh !== '>' && floorCh !== '<') continue;

        // Require clear open air from boxRow-1 down to groundRow-1 (no pipes/spikes/bricks/coins)
        let clear = true;
        for (let r = boxRow - 1; r < groundRow; r++) {
          const ch = grid[r]?.[c];
          if (ch !== '.' && ch !== ' ') {
            clear = false;
            break;
          }
          if (occupied.has(`${c},${r}`) || coinCells.has(`${c},${r}`)) {
            clear = false;
            break;
          }
        }
        if (!clear) continue;

        const tile = new Tile({ col: c, row: boxRow, kind: 'question', solid: true });
        tiles.push(tile);
        occupied.add(`${c},${boxRow}`);
        placedCols.push(c);
      }
    }

    this._assignMysteryTypes(tiles, triggers, levelNum, world);
  }

  _buildDynamicHazard(spec, rowOffset, difficulty) {
    const x = spec.col !== undefined ? spec.col * TILE_SIZE : spec.x || 0;
    const y = spec.row !== undefined ? (spec.row + rowOffset) * TILE_SIZE : spec.y || 0;
    const spdScale = 0.8 + difficulty.memeAggression * 0.28;

    return new Hazard({
      ...spec,
      x,
      y,
      w:
        spec.w ??
        (spec.kind === 'trollCloud'
          ? 44
          : spec.kind === 'thwomp'
            ? 24
            : spec.kind === 'rocket'
              ? 22
              : spec.kind === 'saw'
                ? 18
                : TILE_SIZE),
      h:
        spec.h ??
        (spec.kind === 'trollCloud'
          ? 20
          : spec.kind === 'thwomp'
            ? 26
            : spec.kind === 'rocket'
              ? 14
              : spec.kind === 'saw'
                ? 18
                : TILE_SIZE),
      speed: spec.speed ? Math.round(spec.speed * spdScale) : Math.round(72 * spdScale),
      patrolMin:
        spec.patrolMinCol !== undefined
          ? spec.patrolMinCol * TILE_SIZE
          : spec.patrolMinRow !== undefined
            ? (spec.patrolMinRow + rowOffset) * TILE_SIZE
            : spec.patrolMin,
      patrolMax:
        spec.patrolMaxCol !== undefined
          ? spec.patrolMaxCol * TILE_SIZE
          : spec.patrolMaxRow !== undefined
            ? (spec.patrolMaxRow + rowOffset) * TILE_SIZE
            : spec.patrolMax,
      floorY: spec.floorRow !== undefined ? (spec.floorRow + rowOffset) * TILE_SIZE : spec.floorY,
      minX: spec.minCol !== undefined ? spec.minCol * TILE_SIZE : spec.minX,
      maxX: spec.maxCol !== undefined ? spec.maxCol * TILE_SIZE : spec.maxX,
      reason:
        spec.reason ||
        (spec.kind === 'firebar'
          ? 'lava'
          : spec.kind === 'thwomp'
            ? 'thwomp'
            : spec.kind === 'rocket'
              ? 'rocket'
              : 'spike'),
    });
  }

  _assignMysteryTypes(tiles, triggers, levelNum, world) {
    const customBonkTags = new Set(
      triggers.filter((t) => t.when === 'tileBonk' && t.tag).map((t) => t.tag)
    );
    const questionTiles = tiles
      .filter((t) => t.kind === 'question')
      .sort((a, b) => a.col - b.col);

    // Balanced pool per world: always mix legit coin jackpots with troll mushrooms & stars!
    const trapPool =
      world === 1
        ? ['mushroom', 'trollStar', 'taxBurst', 'mushroom']
        : world === 2
          ? ['homingMushroom', 'mushroom', 'trollStar', 'taxBurst']
          : ['homingMushroom', 'trollStar', 'mushroom', 'taxBurst'];

    questionTiles.forEach((tile, idx) => {
      if (tile.mysteryType) return;
      if (tile.tag && customBonkTags.has(tile.tag)) {
        tile.mysteryType = 'custom';
        return;
      }
      // First unassigned box on odd levels gives a real coin jackpot (baiting trust!),
      // subsequent boxes pop mushrooms, chasing mushrooms, fake stars, or coin taxes!
      if ((idx + levelNum) % 3 === 0) {
        tile.mysteryType = 'coinBurst';
      } else {
        tile.mysteryType = trapPool[(levelNum + idx) % trapPool.length];
      }
    });
  }

  _buildCheckpoint({ grid, cols, rows, tiles, hazards, memes, spawn, goal, triggers, definition, rowOffset }) {
    if (definition.checkpoint) {
      const c = definition.checkpoint.col;
      const r = definition.checkpoint.row + rowOffset;
      return {
        x: c * TILE_SIZE,
        y: (r - 1) * TILE_SIZE,
        w: TILE_SIZE,
        h: TILE_SIZE * 2,
        col: c,
        row: r,
        spawnX: c * TILE_SIZE + 1,
        spawnY: r * TILE_SIZE + (TILE_SIZE - 14),
        activated: false,
      };
    }

    // Never place a checkpoint on tiles slated to vanish or slide away
    const unstableTags = new Set();
    const gravityFlips = [];
    for (const trig of triggers) {
      const actions = Array.isArray(trig.do) ? trig.do : [trig.do];
      for (const a of actions) {
        if ((a.type === 'vanishTiles' || a.type === 'slideTiles') && a.tag) {
          unstableTags.add(a.tag);
        }
        if (a.type === 'flipGravity' && trig.when === 'xPast' && trig.col !== undefined) {
          gravityFlips.push({ col: trig.col, dir: a.dir ?? -1 });
        }
      }
    }
    gravityFlips.sort((a, b) => a.col - b.col);

    const tileAt = new Map();
    for (const t of tiles) {
      tileAt.set(`${t.col},${t.row}`, t);
    }

    const gravityAtCol = (c) => {
      let g = 1;
      for (const f of gravityFlips) {
        if (f.col <= c) g = f.dir;
      }
      return g;
    };

    const spawnCol = Math.round(spawn.x / TILE_SIZE);
    const goalCol = goal ? Math.round(goal.x / TILE_SIZE) : cols - 4;
    const minCol = Math.min(goalCol - 4, spawnCol + 6);
    const maxCol = Math.max(minCol, goalCol - 6);
    const midCol = Math.floor((spawnCol + goalCol) * 0.5);
    const stableGroundChars = new Set(['#', 'B', 'I']);

    const tryColumn = (c, allowCrumble = false) => {
      if (c < minCol || c > maxCol) return null;
      if (gravityAtCol(c) !== 1) return null;

      // Keep checkpoints on playable ground / mid platforms (never on top of high ceilings!)
      const minGroundRow = Math.max(4, rows - 8);
      for (let groundRow = rows - 1; groundRow >= minGroundRow; groundRow--) {
        const ch = grid[groundRow]?.[c];
        const isStable = stableGroundChars.has(ch) || (allowCrumble && (ch === 'C' || ch === '>' || ch === '<'));
        if (!isStable) continue;

        const groundTile = tileAt.get(`${c},${groundRow}`);
        if (groundTile && groundTile.tag && unstableTags.has(groundTile.tag)) continue;

        const standRow = groundRow - 1;
        const aboveRow = groundRow - 2;
        if (aboveRow < 2) continue;
        const chStand = grid[standRow]?.[c];
        const chAbove = grid[aboveRow]?.[c];
        if ((chStand !== '.' && chStand !== ' ') || (chAbove !== '.' && chAbove !== ' ')) continue;

        const spawnBox = {
          x: c * TILE_SIZE + 1,
          y: standRow * TILE_SIZE + (TILE_SIZE - 14),
          w: 13,
          h: 14,
        };
        const dangerBox = {
          x: c * TILE_SIZE - 8,
          y: (standRow - 1) * TILE_SIZE,
          w: TILE_SIZE + 16,
          h: TILE_SIZE * 2,
        };

        let blocked = false;
        for (const t of tiles) {
          if (t.solid && aabbOverlap(spawnBox, t)) {
            blocked = true;
            break;
          }
        }
        if (blocked) continue;

        for (const h of hazards) {
          if (h.kind === 'trollCloud' || h.kind === 'rocket') continue;
          if (h.hitsPlayer(spawnBox) || aabbOverlap(dangerBox, h)) {
            blocked = true;
            break;
          }
        }
        if (blocked) continue;

        for (const m of memes) {
          if (aabbOverlap(spawnBox, m)) {
            blocked = true;
            break;
          }
        }
        if (blocked) continue;

        return {
          x: c * TILE_SIZE,
          y: (standRow - 1) * TILE_SIZE,
          w: TILE_SIZE,
          h: TILE_SIZE * 2,
          col: c,
          row: standRow,
          spawnX: spawnBox.x,
          spawnY: spawnBox.y,
          activated: false,
        };
      }
      return null;
    };

    // Pass 1: Search outward from horizontal midpoint for a 100% stable solid platform
    for (let d = 0; d <= cols; d++) {
      const right = tryColumn(midCol + d, false);
      if (right) return right;
      if (d > 0) {
        const left = tryColumn(midCol - d, false);
        if (left) return left;
      }
    }

    // Fallback: allow conveyor/crumble if an entire level has no static mid ground
    for (let d = 0; d <= cols; d++) {
      const right = tryColumn(midCol + d, true);
      if (right) return right;
      if (d > 0) {
        const left = tryColumn(midCol - d, true);
        if (left) return left;
      }
    }

    return null;
  }
}
