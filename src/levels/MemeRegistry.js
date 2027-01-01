/**
 * Context-aware roast captions and meme templates with dynamic token replacement.
 */

const ROASTS_BY_REASON = {
  pit: [
    'GRAVITY: 1, FROG: 0',
    'NICE LEAP INTO THE VOID (#{totalDeaths})',
    'FORGOT TO JUMP? ({streak}x HERE)',
    'FLOOR SOLD SEPARATELY',
  ],
  spike: [
    'POINTY! WHO COULD HAVE GUESSED?',
    'FROG KEBAB #{totalDeaths}',
    'SPIKE SAYS HELLO ({streak}x)',
    'THAT BLOCK HAD TRUST ISSUES',
  ],
  meme: [
    'GET BONKED BY A MEME',
    'CERTIFIED SKILL ISSUE #{totalDeaths}',
    'YES, IT HAS A HITBOX ({streak}x)',
    'L + RATIO + CROAKED',
  ],
  hud: [
    'TIME LITERALLY RAN OUT ON YOU',
    'EVEN THE UI HATES YOU (#{totalDeaths})',
    'FOURTH WALL: SHATTERED',
  ],
  lava: [
    'EXTRA CRISPY FROG LEGS',
    'HOT! DO NOT SWIM ({streak}x)',
  ],
  coin: [
    'FOOL\'S GOLD! GREEDY FROG #{totalDeaths}',
    'ALL THAT GLITTERS IS A TRAP ({streak}x)',
    'GREED CLAIMED ANOTHER FROG!',
    'COIN SAID: NOT TODAY!',
  ],
  mushroom: [
    'THAT WAS NOT A 1-UP! (#{totalDeaths})',
    'NEVER EAT FLOOR MUSHROOMS! ({streak}x)',
    'POWER-DOWN MUSHROOM LOL',
    'CLASSIC MARIO MUSCLE MEMORY GOT YOU!',
  ],
  star: [
    'NOT INVINCIBLE LOL (#{totalDeaths})',
    'FAKE STAR! STILL SQUISHY! ({streak}x)',
    'SHINY = DEADLY!',
  ],
  timeout: [
    'TIME\'S UP! TOO SLOW (#{totalDeaths})',
    'CLOCK HIT ZERO! FROG CROAKED ({streak}x)',
    'WERE YOU ADMIRING THE CLOUDS?',
  ],
  boss: [
    'STOMP THE BOSS\'S HEAD, NOT ITS FACE! (#{totalDeaths})',
    'BOSS SAID: SKILL ISSUE ({streak}x)',
    'FLAT FROG PANCAKE!',
  ],
  cloud: [
    'NEVER TRUST A PUFFY CLOUD! (#{totalDeaths})',
    'FORECAST: 100% CHANCE OF TROLL! ({streak}x)',
    'THAT CLOUD HAD PERSONAL BEEF!',
  ],
  thwomp: [
    'THWOMP TURNED YOU INTO FROG PANCAKE! (#{totalDeaths})',
    'LOOK UP BEFORE WALKING UNDER STONE! ({streak}x)',
    'SQUISHED FLAT!',
  ],
  rocket: [
    'EXPRESS ROCKET DELIVERY! (#{totalDeaths})',
    'DIDN\'T SEE THAT MISSILE COMING? ({streak}x)',
    'BOOM! CRISPY AMPHIBIAN!',
  ],
};

const CARRYOVER_CAPTIONS = [
  'RIP FROG #{totalDeaths}',
  'DIED HERE LOL',
  'TRY AGAIN ({streak}x)',
  'SO CLOSE (NOT REALLY)',
  'OOPSIE SPOT',
];

const PORTRAITS = ['smugFrog', 'clown', 'skull'];

function formatTokens(template, vars) {
  return template
    .replaceAll('{totalDeaths}', String(vars.totalDeaths ?? 1))
    .replaceAll('{streak}', String(vars.streak ?? 1))
    .replaceAll('{world}', String(vars.world ?? 1))
    .replaceAll('{stage}', String(vars.stage ?? 1));
}

export function getDeathRoast(reason, vars) {
  const pool = ROASTS_BY_REASON[reason] || ROASTS_BY_REASON.meme;
  const idx = ((vars.totalDeaths || 0) + (vars.streak || 0)) % pool.length;
  const portrait = PORTRAITS[idx % PORTRAITS.length];
  return {
    text: formatTokens(pool[idx], vars),
    portrait,
  };
}

export function getCarryoverCaption(vars) {
  const idx = (vars.totalDeaths || 0) % CARRYOVER_CAPTIONS.length;
  return {
    caption: formatTokens(CARRYOVER_CAPTIONS[idx], vars),
    portrait: PORTRAITS[idx % PORTRAITS.length],
  };
}
