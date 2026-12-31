import { WORLD_1_LEVELS } from './world1.js';
import { WORLD_2_LEVELS } from './world2.js';
import { WORLD_3_LEVELS } from './world3.js';
import { WORLD_4_LEVELS } from './world4.js';
import { WORLD_5_LEVELS } from './world5.js';
import { WORLD_6_LEVELS } from './world6.js';

/**
 * Combined registry of all 60 handcrafted Ribbit Rage levels (Worlds 1–6).
 */
export const ALL_LEVELS = {
  ...WORLD_1_LEVELS,
  ...WORLD_2_LEVELS,
  ...WORLD_3_LEVELS,
  ...WORLD_4_LEVELS,
  ...WORLD_5_LEVELS,
  ...WORLD_6_LEVELS,
};
