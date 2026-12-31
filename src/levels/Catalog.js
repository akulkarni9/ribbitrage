/**
 * Full 6-world, 60-level roster for Ribbit Rage.
 */

export const WORLDS = [
  {
    world: 1,
    name: 'Hop & Pray Hills',
    biome: 'Overworld',
    levels: [
      'Totally Normal Jump',
      'Trust The Brick',
      'Free Coin? Sure.',
      'Mind The Gap...s',
      'Pipe Dreams',
      'Ceiling Has Trust Issues',
      'Stairway To Oops',
      'Flagpole Cardio',
      'Double-Cross Meadow',
      'The Great Frog Betrayal',
    ],
  },
  {
    world: 2,
    name: 'Toadally Unfair Tunnels',
    biome: 'Underground',
    levels: [
      'Wait, It Has A Hitbox?!',
      'Bonk Block Boulevard',
      'Corner Camper',
      'Heavy Text Energy',
      'Pipe-a-Meme',
      'Low Ceiling, Big Ego',
      'Meme-Go-Round',
      "Don't Look Up",
      'Ratio Rush',
      'Underground Meme Stampede',
    ],
  },
  {
    world: 3,
    name: 'Leap of Nope',
    biome: 'Sky',
    levels: [
      'Your Past Haunts You',
      'Stand Still, Get Grilled',
      'Stepping Stone Of Shame',
      'Cloud Nine-ty Deaths',
      'Elevator To Nowhere',
      'No Turning Back',
      'Clutter In The Clouds',
      'Autoscroll Anxiety',
      'Sky-High Bait',
      'The Stratosphere Of Splat',
    ],
  },
  {
    world: 4,
    name: 'Butter-Feet Peaks',
    biome: 'Ice',
    levels: [
      'Who Greased The Floor?',
      'Treadmill Of Doom',
      'Newton Took The Day Off',
      'Sliding Meme Hockey',
      'Icicle Roulette',
      'Ceiling Frog',
      'Frictionless Fakeout',
      'Flip-Flop Frostbite',
      'Avalanche Of Memes',
      'Zero-Traction Nightmare',
    ],
  },
  {
    world: 5,
    name: 'Croak & Dagger Manor',
    biome: 'Ghost House',
    levels: [
      'Left Is The New Right',
      "Don't Turn Your Back",
      'Walk Through Walls (Or Not)',
      'Course Clear! ...Just Kidding',
      "Schrodinger's Pipe",
      'Staring Contest',
      'Brain-Melt Hallway',
      'The Haunted Flagpole',
      'Trust Nothing In Here',
      'Mansion Of Pure Gaslighting',
    ],
  },
  {
    world: 6,
    name: 'Crispy Frog Castle',
    biome: 'Lava Castle',
    levels: [
      'Watch The Clock... Literally',
      'Your Deaths Fight Back',
      'World Title Drop',
      'Are You Sure? [OK]',
      'Lava Floor Is Also A Lie',
      'HUD Ambush',
      'Greatest Hits Remix',
      'The Game Is Cheating Now',
      'One Pixel From Victory',
      'Ultimate Ribbit Rage',
    ],
  },
];

export class LevelCatalog {
  constructor() {
    this.worlds = WORLDS;
    this.allLevels = [];
    for (const w of WORLDS) {
      w.levels.forEach((name, i) => {
        const stage = i + 1;
        const levelNum = (w.world - 1) * 10 + stage;
        this.allLevels.push({
          levelNum,
          world: w.world,
          stage,
          worldName: w.name,
          biome: w.biome,
          name,
          isGauntlet: stage === 10,
        });
      });
    }
  }

  getLevelMeta(levelNum) {
    return this.allLevels[levelNum - 1] || this.allLevels[0];
  }

  getWorldLevels(worldNum) {
    return this.allLevels.filter((l) => l.world === worldNum);
  }
}
