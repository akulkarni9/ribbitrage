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
- **Midway Checkpoint Mini-Flags** — Every main level features a midway checkpoint flag placed on guaranteed safe ground; touching it raises the green/gold pennant (`+250` pts) and respawns you there when you retry or press `R` (`RESET`).
- **5 World Mini-Bosses + 3-Phase Mega-Boss** — Every `X-10` gauntlet ends with a crowned boss guarding a locked flagpole barrier, culminating in **Emperor Ribbit** (Level 60).
- **Tight Retro Platformer Game Feel** — Fixed 60 Hz physics loop, coyote time, jump buffering, variable jump height, double jump, corner correction, pause mode (`P`), and a classic Super Mario–style `"FROG OUT!"` knockout sequence with manual reset to resume.
- **Troll Mechanics & Dynamic Traps** — Invisible Kaizo blocks, **trap-throwing Troll Clouds** (innocent sky clouds that smirk, spark lightning, and drop spikes, bouncing stars, or sliding mushrooms), trapped Mystery `?` Boxes (troll mushrooms, homing purple mushrooms, bouncing fake stars), Fool's Gold & Tax Coins, warp-pipe sub-levels, patrolling saws, Thwomps, rotating firebars, pop-up spikes, rockets, carryover roasts, gravity flips, control inversions, and fleeing/betraying flagpoles.
- **20 Cause-Matched Animated Laughing GIFs** — Original 64×64 pixel-art `.gif` reaction cards strictly matched to all 13 death causes (`spike`, `thwomp`, `rocket`, `cloud`, `pit`, `lava`, `coin`, `mushroom`, `star`, `meme`, `hud`, `timeout`, and `boss`) so every knockout shows a relevant roast without back-to-back repeats.
- **Frog Skins Shop (8 Pixel Costumes)** — Spend collected coins (or unlock via hilarious milestones like 50 deaths or beating Level 60) to equip *Classic*, *Clown*, *Ninja*, *Frost*, *Ghost*, *Lava*, *Golden*, and *Emperor Frog* skins with pixel accessories across every stage and map.
- **Deathless Crowns, Best Clear Times & 12 Trophies** — Clear stages with `0` deaths to earn gleaming gold crowns on the Overworld Map, chase personal-best clear times, and unlock 12 retro achievements with live fanfare banners.
- **100% Original Procedural Web Audio Chiptunes** — 6 world-specific looping 8-bit soundtracks and 24 synthesized retro SFX, with **independent BGM (`B`) and SFX (`M`) toggles**.
- **Desktop, Mobile & Gamepad Controls** — Keyboard on laptops/PCs, plug-and-play **Xbox / PlayStation / Switch controller** support via the W3C Gamepad API, and an automatic multi-touch retro gamepad (`<`, `v PIPE`, `>`, `JUMP ×2`) on phones and tablets.

---

## Worlds & Bosses

| World | Name | Biome & Signature Twists | X-10 Boss |
| :---: | :--- | :--- | :--- |
| **1** | Hop & Pray Hills | Overworld — vanishing bricks, Kaizo blocks, Troll Clouds, warp-pipe sub-levels | King Ribbit-Trap |
| **2** | Toadally Unfair Tunnels | Underground — slamming Impact-font memes gain lethal hitboxes | Lord Bonk |
| **3** | Leap of Nope | Sky — crumbling bridges, Troll Clouds, Carryover Roasts (persist across respawns) | Captain Cloud-Roast |
| **4** | Butter-Feet Peaks | Ice — slippery traction, flipping conveyors, Troll Clouds, ceiling gravity flips | General Frostbite |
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
| Pause / Resume | `P` |
| Reset / Resume After Knockout | `R` *(or `Space` / `Enter` on the Frog Out screen)* |
| Toggle Music (BGM) | `B` |
| Toggle Sound Effects (SFX) | `M` |
| Frog Skins Shop / Trophies | `K` / `T` *(on Overworld Map)* |
| Overworld / Progress Map | `Esc` |
| Toggle Fullscreen | `F` |

### Gamepad / Controller (Xbox / PlayStation / Switch)
- **Move / Enter Pipe:** Left Stick or D-Pad
- **Jump / Double Jump / Confirm:** `A` / `Cross` or `X` / `Square`
- **Pause:** `Start` / `Options` · **Reset:** `Y` / `Triangle` or `LB`/`RB` · **Map / Back:** `B` / `Circle`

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

# 6. Build & zip portal-ready HTML5 bundle (outputs to release/ribbit-rage-html5.zip)
npm run pack
```

---

## Architecture

Ribbit Rage separates **deterministic engine systems**, **entity state**, and **declarative level data**, connected through a central `EventBus` and driven by a fixed 60 Hz timestep loop (zero `setTimeout`/`setInterval` calls in gameplay logic).

### System Architecture

```mermaid
flowchart TD
    subgraph UI["Browser & Cabinet UI"]
        HTML["index.html + styles.css"]
        Canvas["HTML5 Canvas 2D (576x320 HiDPI)"]
        TouchPad["Multi-Touch Gamepad (Mobile/Tablet)"]
        GifPopup["Laughing GIF Popup (public/gifs/*.gif)"]
    end

    subgraph Core["Core Runtime (src/core & src/main.js)"]
        Main["RibbitRageGame Coordinator"]
        Loop["GameLoop (rAF + 60Hz Accumulator)"]
        State["GameState FSM (TITLE / OVERWORLD / WORLD_MAP / SHOP / TROPHIES / INTRO / PLAYING / PAUSED / DYING / CLEAR)"]
        Sched["ActionScheduler (Tick Queue)"]
        Cam["Camera (Mario Pan + Shake)"]
        Bus["EventBus (Pub/Sub)"]
    end

    subgraph Systems["Decoupled Systems (src/systems)"]
        Input["InputSystem (Keyboard + Pointer + Touch)"]
        Physics["PhysicsSystem (AABB, Coyote, Buffer, Checkpoints, Boss Stomp)"]
        Trigger["TriggerSystem (Zones, Idle, Bonks, Streaks)"]
        Render["RenderSystem + Sprites"]
        Audio["AudioSystem (Web Audio 8-Bit Synth)"]
    end

    subgraph Data["Level & Content Pipeline (src/levels)"]
        Catalog["Catalog + Difficulty + WorldMap"]
        Levels["world1..world6 (60 Levels) + subLevels"]
        Loader["LevelLoader (Grid + Dynamic Traps + Troll Clouds + Checkpoints + Mystery Boxes)"]
        Roasts["MemeRegistry + LaughGifRegistry (20 Cause-Matched GIFs)"]
    end

    subgraph Entities["Live Entities (src/entities)"]
        Player["Player"]
        Tile["Tile"]
        Hazard["Hazard + TrollCloud + Checkpoint + Goal"]
        Meme["LethalMeme"]
        Boss["Boss (Mini-Boss & Emperor Ribbit)"]
    end

    subgraph Persist["Persistence (src/state)"]
        Save["SaveManager (localStorage)"]
    end

    HTML --> Main
    TouchPad --> Input
    Loop --> Main
    Main --> State
    Main --> Sched
    Main --> Cam
    Main --> Input
    Main --> Physics
    Main --> Trigger
    Main --> Render
    Main --> Audio
    Main --> Save

    Catalog --> Loader
    Levels --> Loader
    Loader --> Entities
    Main --> Entities

    Physics --> Bus
    Trigger --> Bus
    Input --> Bus
    Boss --> Bus
    Bus --> Main
    Bus --> Audio

    Roasts --> GifPopup
    Roasts --> Meme
    Render --> Canvas
```

### Fixed 60 Hz Gameplay Tick Loop

```mermaid
flowchart LR
    RAF["requestAnimationFrame"] --> Acc["Fixed 60Hz Accumulator (dt = 1/60s)"]
    Acc --> Sched["ActionScheduler & Timers"]
    Sched --> Phys["PhysicsSystem (Move, AABB, Coins, Pipes, Checkpoints, Boss)"]
    Phys --> Ent["Update Tiles, Hazards, LethalMemes, Boss"]
    Ent --> Trig["TriggerSystem (Trap Events)"]
    Trig --> Cam["Camera Follow & Shake"]
    Cam --> End["InputSystem.endTick()"]
    End --> Draw["RenderSystem (HiDPI Canvas + HUD)"]
```

### Project Structure

```text
├── index.html
├── styles.css                    # Arcade cabinet framing, HiDPI layout, responsive touch UI
├── vite.config.js                # Relative base ('./') for Vercel & indie portals (itch.io)
├── public/
│   ├── favicon.svg / favicon-32x32.png / apple-touch-icon.png  # Pixel-art frog icons
│   └── gifs/                     # 20 cause-matched animated 64x64 pixel-art laughing GIFs
├── src/
│   ├── main.js                   # Top-level RibbitRageGame coordinator
│   ├── core/                     # Fixed 60Hz GameLoop, FSM GameState, EventBus, Camera, ActionScheduler
│   ├── entities/                 # Entity, Player, Tile, Hazard (incl. TrollCloud), LethalMeme, Boss
│   ├── systems/                  # InputSystem, PhysicsSystem, TriggerSystem, RenderSystem, Sprites, AudioSystem
│   ├── levels/                   # 60 levels (world1–world6), subLevels, Catalog, Difficulty, LevelLoader, WorldMap, MemeRegistry, LaughGifRegistry
│   └── state/                    # SaveManager, FrogSkins (8 costumes), Achievements (12 trophies)
└── tests/                        # 50 Node test runner unit & integration tests (99.74% line coverage)
```

---

## Testing & Coverage

Ribbit Rage uses Node's built-in test runner (`node --test`) with zero external test dependencies:

- **Test Suite:** 50/50 passing (covers core engine, physics, boss combat, Troll Clouds, midway checkpoints, all 60 levels + sub-levels, Frog Skins Shop, Deathless Crowns, 12 Achievements, keyboard/touch/gamepad input, separate BGM/SFX audio synth, and all 20 cause-matched GIFs)
- **Coverage:** **99.74%** lines · **93.09%** branches · **99.68%** functions

```bash
# Quick pass/fail test run
npm test

# Full test run with coverage table
npm run test:coverage
```

---

## Deploying

- **Vercel:** Connect this repository in Vercel — Vite is auto-detected (`Build Command: npm run build`, `Output Directory: dist`).
- **Indie Portals (itch.io / Newgrounds):** Run `npm run pack` to build and package `release/ribbit-rage-html5.zip` (root `index.html` with relative `./` paths).

---

## Feedback & Bug Reports

Found a bug, an impossible jump, or have a hilarious new troll trap / meme idea? Please report it using [GitHub Issues](https://github.com/akulkarni9/ribbitrage/issues).

---

## License

This project is licensed under the [MIT License](./LICENSE).
