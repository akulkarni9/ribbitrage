/**
 * Registry of animated laughing pixel-art GIFs displayed when the frog dies.
 * Strictly mapped by death cause so every knockout shows a relevant reaction!
 * Served statically from /gifs/ (public/gifs/*.gif) — 100% original & offline-safe.
 */
export const LAUGH_GIFS = [
  // Spike / saw / Thwomp / rocket traps
  {
    id: 'spike-ouch',
    src: './gifs/spike-ouch.gif',
    alt: 'Smug metallic spike laughing as frog launches away',
    badge: 'OUCH!',
    accent: '#ff595e',
    reasons: ['spike'],
  },
  {
    id: 'point-laugh',
    src: './gifs/point-laugh.gif',
    alt: 'Smug frog pointing and laughing at player',
    badge: 'GET REKT!',
    accent: '#ffd43b',
    reasons: ['spike', 'default'],
  },
  {
    id: 'skull-cackle',
    src: './gifs/skull-cackle.gif',
    alt: 'Skull rattling jaw and cackling',
    badge: 'RIP BOZO!',
    accent: '#e2e8f0',
    reasons: ['spike', 'lava'],
  },

  // Troll Cloud ambush drops
  {
    id: 'cloud-troll',
    src: './gifs/cloud-troll.gif',
    alt: 'Mischievous puffy cloud cackling while dropping spikes and lightning',
    badge: 'CLOUDED!',
    accent: '#38bdf8',
    reasons: ['cloud'],
  },

  // Bottomless pits & fake floors
  {
    id: 'pit-bye',
    src: './gifs/pit-bye.gif',
    alt: 'Frog plunging down a pit flailing into a cartoon poof',
    badge: 'SEE YA!',
    accent: '#ffd43b',
    reasons: ['pit'],
  },
  {
    id: 'frog-rofl',
    src: './gifs/frog-rofl.gif',
    alt: 'Upside-down frog kicking legs rolling on the floor laughing',
    badge: 'ROFL!',
    accent: '#40c057',
    reasons: ['pit', 'default'],
  },

  // Lava & rotating firebars
  {
    id: 'lava-toast',
    src: './gifs/lava-toast.gif',
    alt: 'Frog sizzling crispy over bubbling lava flames',
    badge: 'CRISPY!',
    accent: '#f97316',
    reasons: ['lava'],
  },

  // Fool's Gold coins & fake power-up stars
  {
    id: 'coin-scam',
    src: './gifs/coin-scam.gif',
    alt: 'Spinning golden coin flipping into an evil laughing scam face',
    badge: 'SCAMMED!',
    accent: '#ffd43b',
    reasons: ['coin', 'star'],
  },

  // Troll Mushrooms & chasing purple mushrooms
  {
    id: 'shroom-smirk',
    src: './gifs/shroom-smirk.gif',
    alt: 'Evil bouncing troll mushroom flashing and laughing',
    badge: 'TASTY?!',
    accent: '#c084fc',
    reasons: ['mushroom', 'star'],
  },
  {
    id: 'clown-honk',
    src: './gifs/clown-honk.gif',
    alt: 'Clown honking nose and cackling',
    badge: 'HONK HONK!',
    accent: '#ff595e',
    reasons: ['coin', 'mushroom', 'hud'],
  },

  // Lethal Memes, Boo-memes & Weaponized HUD
  {
    id: 'ghost-giggle',
    src: './gifs/ghost-giggle.gif',
    alt: 'Cheeky Boo ghost giggling with tongue sticking out',
    badge: 'BOO LOL!',
    accent: '#c084fc',
    reasons: ['meme', 'hud'],
  },
  {
    id: 'frog-popcorn',
    src: './gifs/frog-popcorn.gif',
    alt: 'Smug frog in 3D glasses munching popcorn watching you fail',
    badge: 'CINEMA!',
    accent: '#38bdf8',
    reasons: ['hud', 'meme'],
  },
  {
    id: 'frog-wheeze',
    src: './gifs/frog-wheeze.gif',
    alt: 'Frog wheezing with laughter and tears',
    badge: 'LMFAO!',
    accent: '#40c057',
    reasons: ['meme', 'cloud', 'default'],
  },

  // Countdown timeout
  {
    id: 'flag-flex',
    src: './gifs/flag-flex.gif',
    alt: 'Runaway flagpole sprinting away waving bye',
    badge: 'TOO SLOW!',
    accent: '#ff595e',
    reasons: ['timeout'],
  },
  {
    id: 'troll-clap',
    src: './gifs/troll-clap.gif',
    alt: 'Smug frog sarcastically slow-clapping',
    badge: '10/10 FAIL',
    accent: '#69db7c',
    reasons: ['timeout', 'pit'],
  },

  // Mini-Bosses & Mega-Boss Emperor Ribbit
  {
    id: 'boss-mock',
    src: './gifs/boss-mock.gif',
    alt: 'Emperor Ribbit cackling in flames',
    badge: 'BOW DOWN!',
    accent: '#f97316',
    reasons: ['boss'],
  },
];

/**
 * Picks a strictly cause-relevant laughing GIF for a player death, avoiding
 * immediate repeats within that cause's pool.
 */
export function pickLaughGif(reason = 'default', streak = 1, lastId = null, rand = Math.random) {
  let pool = LAUGH_GIFS.filter((g) => g.reasons.includes(reason));
  if (pool.length === 0) {
    pool = LAUGH_GIFS.filter((g) => g.reasons.includes('default'));
  }

  // On the first knockout of a cause (streak === 1), favor its dedicated primary GIF
  const primary = pool.find((g) => g.reasons[0] === reason) || pool[0];
  if (streak <= 1 && primary.id !== lastId) {
    return primary;
  }

  const nonRepeating = pool.filter((g) => g.id !== lastId);
  const candidates = nonRepeating.length > 0 ? nonRepeating : pool;
  const idx = Math.floor(rand() * candidates.length) % candidates.length;
  return candidates[idx];
}
