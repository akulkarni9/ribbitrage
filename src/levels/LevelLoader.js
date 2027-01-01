import { TILE_SIZE, VIRTUAL_HEIGHT } from '../core/constants.js';
import { Boss } from '../entities/Boss.js';
import { Goal, Hazard } from '../entities/Hazard.js';
import { LethalMeme } from '../entities/LethalMeme.js';
import { Tile } from '../entities/Tile.js';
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

    return {
      ...meta,
      difficulty,
      cols,
      rows,
      worldWidth: cols * TILE_SIZE,
      worldHeight: rows * TILE_SIZE,
      timeLimitSec,
      spawn,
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
}
