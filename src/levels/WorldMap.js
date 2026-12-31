import { VIRTUAL_WIDTH } from '../core/constants.js';

const WORLD_SPAN = 520;
const START_X = 68;
const NODE_STEP_X = 44;

// Undulating Mario-style vertical offsets for stages 1..10 within each world
const STAGE_Y_OFFSETS = [182, 146, 128, 158, 198, 184, 142, 124, 156, 174];

/**
 * Generates and manages the 60-node winding Overworld Path Map across
 * all 6 worlds, including World Gates and smooth frog hopping animation.
 */
export class WorldMap {
  constructor(catalog) {
    this.catalog = catalog;
    this.nodes = [];
    this.worldRegions = [];
    this.gates = [];

    this._buildPath();

    // Frog cursor & smooth hop interpolation
    this.selectedLevelNum = 1;
    const first = this.nodes[0];
    this.frogX = first.x;
    this.frogY = first.y;
    this.frogFacing = 1;
    this.hopFromX = first.x;
    this.hopFromY = first.y;
    this.hopToX = first.x;
    this.hopToY = first.y;
    this.hopProgress = 1;
    this.hopArc = 0;

    // Smooth horizontal map camera
    this.cameraX = 0;
    this.totalWidth = this.nodes[this.nodes.length - 1].x + 120;
  }

  _buildPath() {
    for (let w = 1; w <= 6; w++) {
      const worldOriginX = START_X + (w - 1) * WORLD_SPAN;
      const worldMeta = this.catalog.worlds[w - 1];

      this.worldRegions.push({
        world: w,
        name: worldMeta.name,
        biome: worldMeta.biome,
        startX: worldOriginX - 40,
        endX: worldOriginX + 9 * NODE_STEP_X + 46,
      });

      for (let s = 1; s <= 10; s++) {
        const levelNum = (w - 1) * 10 + s;
        const meta = this.catalog.getLevelMeta(levelNum);
        const x = worldOriginX + (s - 1) * NODE_STEP_X;
        // Slight wave variation per world so each region feels hand-crafted
        const waveShift = w % 2 === 0 ? -6 : 6;
        const y = STAGE_Y_OFFSETS[s - 1] + (s % 2 === 0 ? waveShift : -waveShift * 0.5);

        this.nodes.push({
          ...meta,
          x,
          y,
          isBoss: s === 10,
        });
      }

      if (w < 6) {
        const fromNode = this.nodes[w * 10 - 1];
        const nextOriginX = START_X + w * WORLD_SPAN;
        const nextY = STAGE_Y_OFFSETS[0] + ((w + 1) % 2 === 0 ? 3 : -3);
        this.gates.push({
          fromWorld: w,
          toWorld: w + 1,
          x: Math.round((fromNode.x + nextOriginX) * 0.5),
          y: Math.round((fromNode.y + nextY) * 0.5),
        });
      }
    }
  }

  getNode(levelNum) {
    return this.nodes[Math.max(0, Math.min(this.nodes.length - 1, levelNum - 1))];
  }

  snapToLevel(levelNum) {
    const node = this.getNode(levelNum);
    this.selectedLevelNum = node.levelNum;
    this.frogX = node.x;
    this.frogY = node.y;
    this.hopFromX = node.x;
    this.hopFromY = node.y;
    this.hopToX = node.x;
    this.hopToY = node.y;
    this.hopProgress = 1;
    this.hopArc = 0;
    this.cameraX = this._clampCam(node.x - VIRTUAL_WIDTH * 0.42);
  }

  hopToLevel(levelNum) {
    const target = this.getNode(levelNum);
    if (target.x !== this.frogX) {
      this.frogFacing = target.x > this.frogX ? 1 : -1;
    }
    this.selectedLevelNum = target.levelNum;
    this.hopFromX = this.frogX;
    this.hopFromY = this.frogY;
    this.hopToX = target.x;
    this.hopToY = target.y;
    this.hopProgress = 0;
  }

  update() {
    if (this.hopProgress < 1) {
      this.hopProgress = Math.min(1, this.hopProgress + 0.11);
      const t = this.hopProgress;
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      this.frogX = this.hopFromX + (this.hopToX - this.hopFromX) * ease;
      this.frogY = this.hopFromY + (this.hopToY - this.hopFromY) * ease;
      this.hopArc = Math.sin(t * Math.PI) * 16;
    } else {
      this.hopArc = 0;
    }

    const desiredCam = this._clampCam(this.frogX - VIRTUAL_WIDTH * 0.42);
    this.cameraX += (desiredCam - this.cameraX) * 0.14;
  }

  _clampCam(x) {
    return Math.max(0, Math.min(Math.max(0, this.totalWidth - VIRTUAL_WIDTH), x));
  }
}
