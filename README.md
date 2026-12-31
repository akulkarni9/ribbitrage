# Ribbit Rage

> **Trust no brick. Stomp the bosses. Survive the memes.**

### Play Online
- **Web (Vercel):** https://ribbitrage.vercel.app
- **itch.io:** https://akulkarni9.itch.io/ribbitrage
- **Newgrounds:** https://www.newgrounds.com/portal/view/1072079

A 60-level retro **Super Mario–inspired lethal-meme troll platformer** built in **pure Vanilla JavaScript (ES Modules), HTML5 Canvas 2D, and Web Audio API** — zero runtime game frameworks and zero copyrighted external assets.

Double-jump through 6 chaotic worlds, dodge betraying flagpoles and weaponized HUD elements, dive into trapped warp-pipe sub-levels, stomp 5 World Mini-Bosses, and survive the 3-phase Mega-Boss **Emperor Ribbit** in Level 60 — all while animated pixel-art laughing GIFs roast every mistake.

---

## Highlights

- **60 Handcrafted Levels Across 6 Worlds** — Monotonically scaling difficulty from `1-1` through `6-10`, connected by a classic Mario-style Overworld Path Map and zoomed-out Progress Map.
- **5 World Mini-Bosses + 3-Phase Mega-Boss** — Every `X-10` gauntlet ends with a crowned boss guarding a locked flagpole barrier, culminating in **Emperor Ribbit** (Level 60).
- **Tight Retro Platformer Game Feel** — Fixed 60 Hz physics loop, coyote time, jump buffering, variable jump height, double jump, corner correction, and `< 200ms` instant respawns.
- **Troll Mechanics & Dynamic Traps** — Invisible Kaizo blocks, trapped Mystery `?` Boxes (troll mushrooms, homing purple mushrooms, bouncing fake stars), Fool's Gold & Tax Coins, warp-pipe sub-levels, patrolling saws, Thwomps, rotating firebars, pop-up spikes, rockets, carryover roasts, gravity flips, control inversions, and fleeing/betraying flagpoles.
- **Animated Laughing GIF Roasts** — 6 original pixel-art `.gif` reaction cards pop up on death with context-aware roasts and streak counters.
- **100% Original Procedural Web Audio Chiptunes** — 6 world-specific looping 8-bit soundtracks and 20 synthesized retro SFX.
- **Auto-Adaptive Controls** — Clean keyboard controls on laptops/PCs; automatic multi-touch on-screen gamepad (`<`, `v PIPE`, `>`, `JUMP ×2`) on phones and tablets.

---

## Worlds & Bosses

| World | Name | Biome & Signature Twists | X-10 Boss |
| :---: | :--- | :--- | :--- |
| **1** | Hop & Pray Hills | Overworld — vanishing bricks, Kaizo blocks, warp-pipe sub-levels | King Ribbit-Trap |
| **2** | Toadally Unfair Tunnels | Underground — slamming Impact-font memes gain lethal hitboxes | Lord Bonk |
| **3** | Leap of Nope | Sky — crumbling bridges, Carryover Roasts (persist across respawns) | Captain Cloud-Roast |
| **4** | Butter-Feet Peaks | Ice — slippery traction, flipping conveyors, ceiling gravity flips | General Frostbite |
| **5** | Croak & Dagger Manor | Ghost House — Boo-memes, fake clear banners, control inversions | Duke Gaslight |
| **6** | Crispy Frog Castle | Lava Castle — weaponized falling HUD, Level 60 grand remix | **Emperor Ribbit** *(Mega-Boss)* |

---

## Controls

### Desktop (Laptop / PC)
| Action | Keys |
| :--- | :--- |
| Move | `A` / `D` or `Left` / `Right` Arrows |
| Jump / Double Jump | `Space`, `W`, `Up` Arrow, or `Z` |
| Enter Warp Pipe | `S` or `Down` Arrow *(while standing on a warp pipe)* |
| Reset Room | `R` |
| Mute / Unmute Audio | `M` |
| Overworld / Progress Map | `Esc` |
| Toggle Fullscreen | `F` |

### Mobile & Tablets
- Touch devices automatically display a **multi-touch retro gamepad** (`<`, `v PIPE`, `>`, and `JUMP ×2`) and hide the desktop keyboard bar.

---

## Getting Started

**Requirements:** Node.js `>= 20` and npm.

```bash
# 1. Install dependencies (Vite dev/build tooling only)
npm install

# 2. Start local dev server (http://localhost:5173)
npm run dev

# 3. Run unit & integration tests
npm test

# 4. Run tests with coverage report
npm run test:coverage

# 5. Build production bundle (outputs to dist/)
npm run build
```

---

## Architecture

```text
├── index.html
├── styles.css                    # Arcade cabinet framing, HiDPI layout, responsive touch UI
├── vite.config.js                # Relative base ('./') for Vercel & indie portals (itch.io)
├── public/gifs/                  # 6 original animated 64x64 pixel-art laughing GIFs
├── src/
│   ├── main.js                   # Top-level RibbitRageGame coordinator
│   ├── core/                     # Fixed 60Hz GameLoop, FSM GameState, EventBus, Camera, ActionScheduler
│   ├── entities/                 # Entity, Player, Tile, Hazard, LethalMeme, Boss
│   ├── systems/                  # InputSystem, PhysicsSystem, TriggerSystem, RenderSystem, Sprites, AudioSystem
│   ├── levels/                   # 60 levels (world1–world6), subLevels, Catalog, Difficulty, LevelLoader, WorldMap, MemeRegistry, LaughGifRegistry
│   └── state/                    # SaveManager (localStorage persistence)
└── tests/                        # 43 Node test runner unit & integration tests (~99.8% line coverage)
```

---

## Deploying

- **Vercel:** Connect this repository in Vercel — Vite is auto-detected (`Build Command: npm run build`, `Output Directory: dist`).
- **Indie Portals (itch.io / Newgrounds):** Run `npm run build` and zip the contents of `dist/`. Relative asset paths (`base: './'`) are already configured.

---

## License

This project is licensed under the [MIT License](./LICENSE).
