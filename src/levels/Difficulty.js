/**
 * Monotonic difficulty scaling curve across Levels 1..60 (6 worlds x 10 levels),
 * with extra spikes on every 10th-level gauntlet (1-10, 2-10, ..., 6-10).
 */
export function getDifficultyProfile(levelNum) {
  const clamped = Math.max(1, Math.min(60, levelNum));
  const t = (clamped - 1) / 59; // 0.0 -> 1.0
  const world = Math.ceil(clamped / 10);
  const stage = ((clamped - 1) % 10) + 1;
  const isGauntlet = stage === 10;
  const gauntletBoost = isGauntlet ? 1.18 : 1.0;

  return {
    levelNum: clamped,
    world,
    stage,
    isGauntlet,
    // Faster trap triggers as level rises
    trapDelayTicks: Math.max(4, Math.round((16 - t * 11) / gauntletBoost)),
    // Faster sliding hazards and chasing memes
    hazardSpeed: Math.round((95 + t * 115) * gauntletBoost),
    memeAggression: Number(((0.5 + t * 1.1) * gauntletBoost).toFixed(2)),
    // Tighter hesitation window before idle punishers fire (ticks at 60Hz)
    hesitationTicks: Math.max(75, Math.round((210 - t * 115) / gauntletBoost)),
    // Crumble tile duration before falling
    crumbleDelayTicks: Math.max(8, Math.round((22 - t * 12) / gauntletBoost)),
  };
}
