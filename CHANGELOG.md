# Changelog

All notable changes to **Ribbit Rage** are documented in this file.

## [v1.1.0] - 2027-01-02

Frog Skins Shop, Deathless Crowns & Best Clear Times, 12 Achievements Trophy Cabinet, W3C Gamepad Controller Support, and Independent BGM / SFX Audio Toggles.

### New Features
- **Frog Skins Shop (`SKINS` button / `K` on Overworld Map):** Spend collected coins (or hit milestone unlocks) to collect and equip **8 pixel-art frog skins** with custom palettes and accessories rendered across gameplay, maps, and menus: *Classic Ribbit*, *Clown Frog* (free at 50 deaths or 15c), *Ninja Frog* (headband), *Frost Frog* (beanie), *Ghost Frog* (halo), *Lava Frog* (horns), *Golden Frog* (shades), and *Emperor Frog* (crowned — free on clearing Level 60 or 120c).
- **Deathless Crowns & Best Clear Times:** Clearing any stage with `0` deaths earns a gleaming **Gold Crown** floating above its Overworld node, tracks per-world crown counts, and records personal-best clear times (`NEW BEST!` on Course Clear).
- **12 Achievements Trophy Cabinet (`TROPHY` button / `T` on Overworld Map):** Live sliding **TROPHY UNLOCKED!** fanfare banners and a 12-trophy cabinet (*First Hop*, *Flawless Ribbit*, *Trust Issues*, *Tax Victim*, *Forecast: Pain*, *Flag Betrayal*, *Secret Plumber*, *Boss Stomper*, *Drip Ribbit*, *Certified Clown*, *World Conqueror*, and *Ribbit Legend*).
- **Controller / Gamepad Support (`navigator.getGamepads()`):** Plug-and-play support for Xbox, PlayStation, and Switch Pro controllers (Left Stick / D-Pad move & pipe enter, A/X jump with variable height & double jump, Y/LB/RB reset, Start pause, B/Select map/back — including Ghost House control flips).
- **Separate BGM & SFX Audio Toggles:** Independent **`BGM ON/OFF` (`B`)** and **`SFX ON/OFF` (`M`)** controls in the cabinet bezel and keyboard hotkeys, plus new `buy` and `achievement` 8-bit chiptune SFX (24 total SFX).
- **Expanded Test Suite:** **50/50 passing tests** (**99.74%** line coverage, **93.09%** branches, **99.68%** functions).

## [v1.0.2] - 2027-01-02

Pause menu, Super Mario–style "Frog Out!" death flow, Level 60 Mega-Boss throne-room platforms, and midway checkpoint fixes.

### New Features
- **Pause Mode (`P` & Toolbar `PAUSE` Button):** Pressing `P` (or tapping `PAUSE` in the bezel bar) freezes gameplay, countdown timer, trap schedulers, and chiptune BGM with a classic 4-note retro pause chime and an interactive **PAUSED** menu (`RESUME [P]`, `RESET [R]`, `MAP [ESC]`).
- **Super Mario–Style "Frog Out!" Death Sequence:** Getting knocked out no longer auto-resets immediately — the world freezes, the frog dramatically hops and tumbles off-screen (including popping up out of pits) alongside the cause-matched laughing GIF, and a **FROG OUT!** card prompts you to hit `RESET (R)` or `SPACE` to resume.

### Improvements & Fixes
- **Level `6-10` Mega-Boss Arena Platforms:** Added 3 symmetrical stable brick battle platforms in **Emperor Ribbit's** throne room for agile head-stomping and shifted the approaching rocket patrol ahead of the arena.
- **Grounded Midway Checkpoints (`6-10` & `4-5`):** Clamped checkpoint placement to floor-level safe ground so midway mini-flags are always reachable on foot.
- **Checkpoint-Preserving Reset (`R` / `RESET`):** Pressing `R` or clicking `RESET` now respawns you at your active midway mini-flag instead of restarting from the beginning of the level.

## [v1.0.1] - 2027-01-01

Polish, boss-arena balance, SEO & social preview cards, and Node 24 CI upgrade.

### Improvements & Fixes
- **Level `5-10` Boss Arena Polish:** Added an elevated brick platform above the slamming fake `CLEAR!` bonk plus a far-side arena platform for stomping flying **Duke Gaslight**, shifted the rocket patrol before the arena, and removed the extra arena ghost.
- **Cleaner Boss Showdowns (`5-10` & `6-10`):** Any lingering hallway `booChase` ghosts now automatically poof away once a boss engages so every boss battle is a pure 1v1 showdown.
- **SEO & Social Sharing:** Added Google `VideoGame` JSON-LD structured data, `1200×630` Open Graph / Twitter preview banner (`og-image.png`), `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, and Google Search Console verification.
- **Zero-Warning Releases:** Upgraded `.github/workflows/release.yml` to `actions/checkout@v6`, `actions/setup-node@v6`, and Node.js 24.

## [v1.0.0] - 2027-01-01

First stable public release of **Ribbit Rage** — a 60-level retro Super Mario–inspired lethal-meme troll platformer built in pure Vanilla JavaScript, HTML5 Canvas 2D, and Web Audio API.

### Play Online
- **Web (Vercel):** https://ribbitrage.vercel.app
- **itch.io:** https://akulkarni9.itch.io/ribbitrage
- **Newgrounds:** https://www.newgrounds.com/portal/view/1072079

### Highlights
- **6 Worlds × 10 Levels (60 Handcrafted Stages):** Monotonically scaling difficulty from `1-1` through `6-10`, connected by a classic Mario-style Overworld Path Map and zoomed-out Progress Map.
- **5 World Mini-Bosses & 3-Phase Mega-Boss (`Emperor Ribbit`):** Every `X-10` gauntlet ends with a crowned boss guarding a locked flagpole barrier.
- **Midway Checkpoint Mini-Flags:** Safe automatic checkpoint flag in the middle of all 60 levels (`+250` pts, waves neon-green & gold once reached, respawns you on death; press `R` for a full room reset).
- **Troll Mechanics & Dynamic Traps:** Trap-throwing **Troll Clouds**, invisible Kaizo blocks, trapped Mystery `?` Boxes (troll mushrooms, homing purple mushrooms, bouncing fake stars), Fool's Gold & Tax Coins, 7 warp-pipe sub-levels, patrolling saws, Thwomps, rotating firebars, pop-up spikes, rockets, Carryover Roasts, gravity flips, control inversions, weaponized HUD elements, and fleeing/betraying flagpoles.
- **20 Cause-Matched Animated Laughing GIFs:** 100% original 64×64 pixel-art `.gif` reactions strictly matched to all 13 death causes.
- **Original 8-Bit Chiptune Engine:** 6 world soundtracks and 21 synthesized retro SFX via Web Audio API.
- **Auto-Adaptive Controls:** Crisp keyboard play on desktop/laptops and an automatic multi-touch retro gamepad (`<`, `v PIPE`, `>`, `JUMP ×2`) on mobile and tablets.
- **Portal-Ready Packaging & Quality:** Pixel-art frog favicon/touch icons, `release/ribbit-rage-html5.zip` for itch.io & Newgrounds, and **46/46 passing tests** (`99.56%` line coverage).
