import test from 'node:test';
import assert from 'node:assert/strict';

import { LevelCatalog } from '../src/levels/Catalog.js';
import { getDifficultyProfile } from '../src/levels/Difficulty.js';
import { ALL_LEVELS } from '../src/levels/index.js';
import { LevelLoader } from '../src/levels/LevelLoader.js';
import { aabbOverlap } from '../src/systems/PhysicsSystem.js';

const VALID_GLYPHS = new Set(['.', ' ', 'P', 'G', '#', 'B', '?', 'C', 'F', 'K', 'I', '>', '<', 'M', 'T', '|', '^', 'v', '~', 'o', '$', '%']);
const VALID_WHEN = new Set(['zone', 'xPast', 'jumpCount', 'doubleJump', 'idle', 'tileBonk', 'approachGoal', 'elapsed', 'deathStreak']);
const VALID_ACTION = new Set([
  'vanishTiles',
  'slideTiles',
  'spawnSpike',
  'moveGoal',
  'jukeGoal',
  'floatGoal',
  'sinkGoal',
  'spikyGoal',
  'teleportGoal',
  'flipGravity',
  'flipConveyors',
  'invertControls',
  'spawnMeme',
  'detachHud',
  'toast',
  'playSfx',
]);

test('All 60 levels exist across 6 worlds x 10 levels and match Catalog', () => {
  const catalog = new LevelCatalog();
  assert.equal(catalog.worlds.length, 6);
  assert.equal(catalog.allLevels.length, 60);

  for (let n = 1; n <= 60; n++) {
    assert.ok(ALL_LEVELS[n], `Missing level definition for level ${n}`);
    assert.equal(ALL_LEVELS[n].levelNum, n);
  }
});

test('Difficulty profile scales monotonically across 1..60 with X-10 gauntlet spikes', () => {
  const lv1 = getDifficultyProfile(1);
  const lv30 = getDifficultyProfile(30);
  const lv60 = getDifficultyProfile(60);

  assert.ok(lv60.hazardSpeed > lv30.hazardSpeed);
  assert.ok(lv30.hazardSpeed > lv1.hazardSpeed);
  assert.ok(lv60.hesitationTicks < lv1.hesitationTicks);
  assert.ok(lv60.trapDelayTicks <= lv1.trapDelayTicks);

  for (const bossNum of [10, 20, 30, 40, 50, 60]) {
    const boss = getDifficultyProfile(bossNum);
    const prev = getDifficultyProfile(bossNum - 1);
    assert.equal(boss.isGauntlet, true);
    assert.ok(boss.hazardSpeed > prev.hazardSpeed, `Level ${bossNum} gauntlet should spike speed`);
  }
});

test('Every one of the 60 levels loads cleanly with valid grids, spawns, goals, triggers, and tags', () => {
  const catalog = new LevelCatalog();
  const loader = new LevelLoader(catalog);

  for (let n = 1; n <= 60; n++) {
    const def = ALL_LEVELS[n];
    const grid = def.grid;
    assert.ok(Array.isArray(grid) && grid.length >= 17, `Level ${n} grid must have >= 17 rows`);

    const width = grid[0].length;
    assert.ok(width >= 44, `Level ${n} should be wide enough to side-scroll (${width} cols)`);
    let spawns = 0;
    let goals = 0;
    for (let r = 0; r < grid.length; r++) {
      assert.equal(grid[r].length, width, `Level ${n} row ${r} has inconsistent width`);
      for (const ch of grid[r]) {
        assert.ok(VALID_GLYPHS.has(ch), `Level ${n} has unknown glyph "${ch}"`);
        if (ch === 'P') spawns += 1;
        if (ch === 'G') goals += 1;
      }
    }
    assert.equal(spawns, 1, `Level ${n} must have exactly 1 player spawn`);
    assert.equal(goals, 1, `Level ${n} must have exactly 1 goal`);

    const loaded = loader.load(def);
    assert.ok(loaded.goal, `Level ${n} missing loaded goal`);
    assert.ok(loaded.rows >= 20, `Level ${n} should pad to >= 20 rows for 576x320 viewport`);
    assert.ok(
      loaded.timeLimitSec >= 35 && loaded.timeLimitSec <= 125,
      `Level ${n} timeLimitSec out of range (${loaded.timeLimitSec})`
    );
    if (n % 10 === 0) {
      assert.ok(loaded.timeLimitSec >= 75, `Gauntlet level ${n} should have >= 75s timer`);
    }

    // Verify player spawn does not overlap solid tiles or lethal hazards
    const playerBox = { x: loaded.spawn.x, y: loaded.spawn.y, w: 13, h: 14 };
    for (const t of loaded.tiles) {
      if (t.solid) {
        assert.equal(
          aabbOverlap(playerBox, t),
          false,
          `Level ${n} spawn overlaps solid tile at (${t.col}, ${t.row})`
        );
      }
    }
    for (const h of loaded.hazards) {
      assert.equal(aabbOverlap(playerBox, h.getHitbox()), false, `Level ${n} spawn overlaps hazard`);
    }

    // Collect existing tile tags and verify all trigger references are valid
    const tileTags = new Set(loaded.tiles.map((t) => t.tag).filter(Boolean));
    for (const trig of loaded.triggers) {
      assert.ok(VALID_WHEN.has(trig.when), `Level ${n} invalid trigger condition "${trig.when}"`);
      if (trig.when === 'tileBonk' && trig.tag) {
        assert.ok(tileTags.has(trig.tag), `Level ${n} tileBonk tag "${trig.tag}" not found on any tile`);
      }
      const actions = Array.isArray(trig.do) ? trig.do : [trig.do];
      for (const a of actions) {
        assert.ok(VALID_ACTION.has(a.type), `Level ${n} invalid action type "${a.type}"`);
        if ((a.type === 'vanishTiles' || a.type === 'slideTiles') && a.tag) {
          assert.ok(tileTags.has(a.tag), `Level ${n} action "${a.type}" tag "${a.tag}" missing`);
        }
      }
    }

    // Verify every X-10 gauntlet is genuinely longer (>= 90 columns)
    if (n % 10 === 0) {
      assert.ok(width >= 90, `Gauntlet level ${n} should be >= 90 cols wide (got ${width})`);
    }
  }
});

test('No level contains an impossible uncrossable void (> 8 consecutive empty columns)', () => {
  const solidChars = new Set(['#', 'B', '?', 'C', 'I', '>', '<', 'M', 'T', '|']);

  for (let n = 1; n <= 60; n++) {
    const grid = ALL_LEVELS[n].grid;
    const width = grid[0].length;
    let emptyRun = 0;
    let maxEmptyRun = 0;

    for (let c = 0; c < width; c++) {
      let hasPlatform = false;
      for (let r = 0; r < grid.length; r++) {
        if (solidChars.has(grid[r][c])) {
          hasPlatform = true;
          break;
        }
      }
      if (hasPlatform) {
        emptyRun = 0;
      } else {
        emptyRun += 1;
        if (emptyRun > maxEmptyRun) maxEmptyRun = emptyRun;
      }
    }

    assert.ok(
      maxEmptyRun <= 8,
      `Level ${n} has ${maxEmptyRun} consecutive empty columns without any platform or ceiling`
    );
  }
});

test('All warp pipes reference real pipeTop tiles and load valid sub-levels with exit pipes', () => {
  const catalog = new LevelCatalog();
  const loader = new LevelLoader(catalog);
  let totalWarpPipes = 0;

  for (let n = 1; n <= 60; n++) {
    const loaded = loader.load(ALL_LEVELS[n]);
    for (const wp of loaded.warpPipes) {
      totalWarpPipes += 1;
      const hasEntryPipeTop = loaded.tiles.some(
        (t) => t.kind === 'pipeTop' && t.col === wp.col && t.row === wp.row
      );
      assert.ok(
        hasEntryPipeTop,
        `Level ${n} warpPipe (${wp.col}, ${wp.row}) must align with an actual pipeTop tile`
      );

      if (wp.returnCol !== undefined && wp.returnRow !== undefined) {
        const hasReturnPipeTop = loaded.tiles.some(
          (t) => t.kind === 'pipeTop' && t.col === wp.returnCol && t.row === wp.returnRow
        );
        assert.ok(
          hasReturnPipeTop,
          `Level ${n} return pipe (${wp.returnCol}, ${wp.returnRow}) must align with a pipeTop tile`
        );
      }

      const subLoaded = loader.load({ ...wp.subLevel, levelNum: n, isSubLevel: true });
      assert.equal(subLoaded.isSubLevel, true);
      assert.ok(subLoaded.exitPipe, `Level ${n} sub-level must define an exitPipe`);
      assert.ok(subLoaded.triggers.length > 0, `Level ${n} sub-level should contain at least one trap trigger`);
      const hasExitPipeTop = subLoaded.tiles.some(
        (t) =>
          t.kind === 'pipeTop' &&
          t.col === subLoaded.exitPipe.col &&
          t.row === subLoaded.exitPipe.row
      );
      assert.ok(hasExitPipeTop, `Level ${n} sub-level exitPipe must align with a pipeTop tile`);

      const subTags = new Set(subLoaded.tiles.map((t) => t.tag).filter(Boolean));
      for (const trig of subLoaded.triggers) {
        assert.ok(VALID_WHEN.has(trig.when), `Level ${n} sub-level invalid trigger "${trig.when}"`);
        if (trig.when === 'tileBonk' && trig.tag) {
          assert.ok(subTags.has(trig.tag), `Level ${n} sub-level tileBonk tag "${trig.tag}" missing`);
        }
        const actions = Array.isArray(trig.do) ? trig.do : [trig.do];
        for (const a of actions) {
          assert.ok(VALID_ACTION.has(a.type), `Level ${n} sub-level invalid action "${a.type}"`);
          if ((a.type === 'vanishTiles' || a.type === 'slideTiles') && a.tag) {
            assert.ok(subTags.has(a.tag), `Level ${n} sub-level action tag "${a.tag}" missing`);
          }
        }
      }
    }
  }

  assert.ok(totalWarpPipes >= 7, `Expected at least 7 warp pipes across worlds, got ${totalWarpPipes}`);
});

test('All 60 levels include Mystery ?-Boxes with valid mushroom/star/coin/tax outcomes', () => {
  const catalog = new LevelCatalog();
  const loader = new LevelLoader(catalog);
  const validMystery = new Set(['custom', 'coinBurst', 'taxBurst', 'mushroom', 'homingMushroom', 'trollStar']);
  let mushroomCount = 0;
  let coinBoxCount = 0;

  for (let n = 1; n <= 60; n++) {
    const loaded = loader.load(ALL_LEVELS[n]);
    const qTiles = loaded.tiles.filter((t) => t.kind === 'question');
    assert.ok(qTiles.length >= 1, `Level ${n} should have at least 1 mystery ?-box`);
    for (const q of qTiles) {
      assert.ok(validMystery.has(q.mysteryType), `Level ${n} invalid mysteryType "${q.mysteryType}"`);
      if (q.mysteryType === 'mushroom' || q.mysteryType === 'homingMushroom') mushroomCount += 1;
      if (q.mysteryType === 'coinBurst') coinBoxCount += 1;
    }
  }

  assert.ok(mushroomCount >= 20, `Expected plenty of troll mushrooms across 60 levels (got ${mushroomCount})`);
  assert.ok(coinBoxCount >= 15, `Expected legit coin boxes across 60 levels (got ${coinBoxCount})`);
});

test('All 60 levels have explicit hand-placed dynamicHazards setpieces safe at spawn', () => {
  const catalog = new LevelCatalog();
  const loader = new LevelLoader(catalog);
  const dynamicKinds = new Set(['saw', 'thwomp', 'firebar', 'popSpike', 'rocket', 'trollCloud']);
  let totalHandPlaced = 0;
  let totalTrollClouds = 0;

  for (let n = 1; n <= 60; n++) {
    const def = ALL_LEVELS[n];
    assert.ok(
      Array.isArray(def.dynamicHazards) && def.dynamicHazards.length >= 1,
      `Level ${n} must define explicit hand-placed dynamicHazards`
    );
    if (n % 10 === 0) {
      assert.ok(
        def.dynamicHazards.length >= 4,
        `Gauntlet level ${n} must define >= 4 hand-placed dynamicHazards (got ${def.dynamicHazards.length})`
      );
    }

    const loaded = loader.load(def);
    const dyn = loaded.hazards.filter((h) => dynamicKinds.has(h.kind));
    assert.equal(dyn.length, def.dynamicHazards.length, `Level ${n} loaded dynamic count mismatch`);
    totalHandPlaced += dyn.length;
    totalTrollClouds += dyn.filter((h) => h.kind === 'trollCloud').length;

    const spawnBox = { x: loaded.spawn.x, y: loaded.spawn.y, w: 13, h: 14 };
    for (const h of dyn) {
      assert.ok(dynamicKinds.has(h.kind), `Level ${n} invalid dynamic trap kind "${h.kind}"`);
      assert.equal(
        h.hitsPlayer(spawnBox),
        false,
        `Level ${n} dynamic trap "${h.kind}" overlaps spawn!`
      );
      assert.ok(h.x >= 0 && h.x <= loaded.worldWidth, `Level ${n} dynamic trap "${h.kind}" out of X bounds`);
    }
  }

  assert.ok(totalHandPlaced >= 165, `Expected rich hand-placed dynamic trap setpieces across 60 levels (got ${totalHandPlaced})`);
  assert.ok(totalTrollClouds >= 15, `Expected >= 15 troll clouds across outdoor worlds (got ${totalTrollClouds})`);
});

test('Every 10th level (1-10..5-10) has a Mini-Boss and Level 60 has the Mega-Boss', () => {
  const catalog = new LevelCatalog();
  const loader = new LevelLoader(catalog);

  for (let n = 1; n <= 60; n++) {
    const loaded = loader.load(ALL_LEVELS[n]);
    if (n % 10 === 0) {
      assert.ok(loaded.boss, `Level ${n} must include a boss fight`);
      assert.equal(loaded.boss.alive, true);
      assert.ok(loaded.boss.name.length > 0);
      if (n === 60) {
        assert.equal(loaded.boss.isMega, true, 'Level 60 must be the Mega-Boss');
        assert.equal(loaded.boss.maxHp, 6, 'Mega-Boss should have 6 HP (3 phases)');
      } else {
        assert.equal(loaded.boss.isMega, false, `Level ${n} should be a Mini-Boss`);
        assert.ok(loaded.boss.maxHp >= 3 && loaded.boss.maxHp <= 4);
      }
      const spawnBox = { x: loaded.spawn.x, y: loaded.spawn.y, w: 13, h: 14 };
      assert.equal(aabbOverlap(spawnBox, loaded.boss), false, `Level ${n} boss overlaps spawn`);
      assert.ok(
        loaded.boss.arenaMinX < loaded.boss.arenaMaxX,
        `Level ${n} boss arena bounds invalid`
      );
    } else {
      assert.equal(loaded.boss, null, `Non-boss level ${n} should not spawn a boss`);
    }
  }
});

test('All 60 levels include a safe midway checkpoint mini-flag on solid ground', () => {
  const catalog = new LevelCatalog();
  const loader = new LevelLoader(catalog);

  for (let n = 1; n <= 60; n++) {
    const loaded = loader.load(ALL_LEVELS[n]);
    const cp = loaded.checkpoint;
    assert.ok(cp, `Level ${n} must include a midway checkpoint mini-flag`);
    assert.equal(cp.activated, false);

    const spawnCol = Math.round(loaded.spawn.x / 16);
    const goalCol = Math.round(loaded.goal.x / 16);
    assert.ok(cp.col > spawnCol + 4, `Level ${n} checkpoint too close to spawn`);
    assert.ok(cp.col < goalCol - 4, `Level ${n} checkpoint too close to goal`);
    assert.ok(cp.row >= 10, `Level ${n} checkpoint (${cp.col}, ${cp.row}) must not be placed on a high ceiling`);

    // Must have solid ground directly beneath checkpoint
    const floorUnder = loaded.tiles.some(
      (t) => t.solid && t.col === cp.col && t.row === cp.row + 1
    );
    assert.equal(floorUnder, true, `Level ${n} checkpoint at (${cp.col}, ${cp.row}) missing solid floor`);

    // Must not overlap solid tiles or lethal static hazards
    const cpBox = { x: cp.spawnX, y: cp.spawnY, w: 13, h: 14 };
    for (const t of loaded.tiles) {
      if (t.solid) {
        assert.equal(aabbOverlap(cpBox, t), false, `Level ${n} checkpoint overlaps solid tile`);
      }
    }
    for (const h of loaded.hazards) {
      if (h.kind === 'trollCloud' || h.kind === 'rocket') continue;
      assert.equal(h.hitsPlayer(cpBox), false, `Level ${n} checkpoint overlaps hazard (${h.kind})`);
    }
  }
});
