/**
 * Registry of animated laughing pixel-art GIFs displayed when the frog dies.
 * Served statically from /gifs/ (public/gifs/*.gif) — 100% original & offline-safe.
 */
export const LAUGH_GIFS = [
  {
    id: 'frog-wheeze',
    src: './gifs/frog-wheeze.gif',
    alt: 'Frog wheezing with laughter and tears',
    badge: 'LMFAO!',
    accent: '#40c057',
    reasons: ['pit', 'spike', 'timeout', 'default'],
  },
  {
    id: 'point-laugh',
    src: './gifs/point-laugh.gif',
    alt: 'Smug frog pointing and laughing at player',
    badge: 'GET REKT!',
    accent: '#ffd43b',
    reasons: ['spike', 'coin', 'mushroom', 'default'],
  },
  {
    id: 'clown-honk',
    src: './gifs/clown-honk.gif',
    alt: 'Clown honking nose and cackling',
    badge: 'HONK HONK!',
    accent: '#ff595e',
    reasons: ['coin', 'mushroom', 'star', 'meme', 'hud'],
  },
  {
    id: 'skull-cackle',
    src: './gifs/skull-cackle.gif',
    alt: 'Skull rattling jaw and cackling',
    badge: 'RIP BOZO!',
    accent: '#e2e8f0',
    reasons: ['pit', 'lava', 'timeout', 'spike'],
  },
  {
    id: 'troll-clap',
    src: './gifs/troll-clap.gif',
    alt: 'Smug frog sarcastically slow-clapping',
    badge: '10/10 FAIL',
    accent: '#69db7c',
    reasons: ['pit', 'meme', 'hud', 'star', 'default'],
  },
  {
    id: 'boss-mock',
    src: './gifs/boss-mock.gif',
    alt: 'Emperor Ribbit cackling in flames',
    badge: 'BOW DOWN!',
    accent: '#f97316',
    reasons: ['boss', 'lava'],
  },
  {
    id: 'frog-rofl',
    src: './gifs/frog-rofl.gif',
    alt: 'Upside-down frog kicking legs rolling on the floor laughing',
    badge: 'ROFL!',
    accent: '#40c057',
    reasons: ['pit', 'spike', 'meme', 'default'],
  },
  {
    id: 'shroom-smirk',
    src: './gifs/shroom-smirk.gif',
    alt: 'Evil bouncing troll mushroom flashing and laughing',
    badge: 'TASTY?!',
    accent: '#c084fc',
    reasons: ['mushroom', 'star'],
  },
  {
    id: 'flag-flex',
    src: './gifs/flag-flex.gif',
    alt: 'Runaway flagpole sprinting away waving bye',
    badge: 'TOO SLOW!',
    accent: '#ff595e',
    reasons: ['timeout', 'spike', 'pit'],
  },
  {
    id: 'coin-scam',
    src: './gifs/coin-scam.gif',
    alt: 'Spinning golden coin flipping into an evil laughing scam face',
    badge: 'SCAMMED!',
    accent: '#ffd43b',
    reasons: ['coin', 'star'],
  },
  {
    id: 'ghost-giggle',
    src: './gifs/ghost-giggle.gif',
    alt: 'Cheeky Boo ghost giggling with tongue sticking out',
    badge: 'BOO LOL!',
    accent: '#c084fc',
    reasons: ['meme', 'hud', 'lava'],
  },
  {
    id: 'frog-popcorn',
    src: './gifs/frog-popcorn.gif',
    alt: 'Smug frog in 3D glasses munching popcorn watching you fail',
    badge: 'CINEMA!',
    accent: '#38bdf8',
    reasons: ['pit', 'lava', 'meme', 'timeout', 'default'],
  },
];

/**
 * Picks a context-aware laughing GIF for a player death, avoiding immediate repeats.
 */
export function pickLaughGif(reason = 'default', streak = 1, lastId = null, rand = Math.random) {
  let pool = LAUGH_GIFS.filter((g) => g.reasons.includes(reason));
  if (pool.length === 0) {
    pool = LAUGH_GIFS;
  }

  // On high death streaks (>= 4), mix in the whole roster for extra comedic variety
  if (streak >= 4 && reason !== 'boss') {
    pool = LAUGH_GIFS;
  }

  const nonRepeating = pool.filter((g) => g.id !== lastId);
  const candidates = nonRepeating.length > 0 ? nonRepeating : pool;
  const idx = Math.floor(rand() * candidates.length) % candidates.length;
  return candidates[idx];
}
