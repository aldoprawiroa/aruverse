# ARUVERSE

> A personal interactive universe of homemade games, 3D simulations, cozy sandboxes, and tactile physics toys, crafted for desktop and mobile browsers.

[![Live Demo](https://img.shields.io/badge/live-aruverse.arudo999.workers.dev-facc15?style=flat-square&labelColor=0e0e13)](https://aruverse.arudo999.workers.dev)
[![Version](https://img.shields.io/badge/release-v3.0.0-ffffff?style=flat-square&labelColor=0e0e13)](./CHANGELOG.md)
[![Interactive Worlds](https://img.shields.io/badge/worlds-30_playable-38bdf8?style=flat-square&labelColor=0e0e13)](#exhibition-catalog)
[![Multiplayer](https://img.shields.io/badge/multiplayer-14_live_P2P_titles-f59e0b?style=flat-square&labelColor=0e0e13)](#multiplayer-room-sync)
[![License: MIT](https://img.shields.io/badge/license-MIT-34d399?style=flat-square&labelColor=0e0e13)](./LICENSE)

**Live Site:** [https://aruverse.arudo999.workers.dev](https://aruverse.arudo999.workers.dev)

**ARUVERSE** is a museum-grade personal web arcade and creative coding showcase built by [Aldo Prawiro Akbar](https://github.com/aldoprawiroa). Instead of limiting itself to one genre, ARUVERSE provides a restrained architectural obsidian frame where wildly different worlds (from 3D orbital astronomy and cellular-automata alchemy labs to P2P multiplayer racers, gothic 3D chess, and soft-body WebGL2 toys) live side by side and launch full-screen with zero downloads.

---

## Highlights

- **Two-Phase Spatial Experience**: Opens with a full-viewport (`100dvh`) Cinematic Entrance Gate free of cluttered navigation tabs, transitioning smoothly into the Interactive Exhibition Hub.
- **Adaptive Ambient Museum Aura**: The obsidian backdrop and orbital light field smoothly shift accent colors to match whichever exhibit is spotlighted, hovered, or inspected.
- **Scalable Discovery & Filtering**: Curated Spotlight banner, category filter pills (`All`, `Games`, `Simulations`, `3D Toys`, `Sandboxes`), `Multiplayer Only` toggle, and instant live search (`/` or `Ctrl+K` / `Cmd+K`).
- **Mobile-First & Touch-Ready**: Dedicated responsive breakpoints (`360px` to ultrawide), `100dvh` layouts, `env(safe-area-inset-*)` notch padding, thumb-friendly mobile Bottom Sheet inspector, and unobtrusive auto-collapsing in-game controls.
- **Live Multiplayer Room Sync**: Supports `?game=<id>&room=<CODE>` deep-link invites and live `PORTAL_ROOM_UPDATE` `postMessage` synchronization without reloading the active game iframe.
- **Drop-In Static Architecture**: Every game, simulation, and toy runs as a self-contained static bundle inside `public/games/<id>/`, ready for instant zero-watermark edge deployment on Cloudflare Pages, Vercel, or GitHub Pages.

---

## Exhibition Catalog

ARUVERSE **v3.0.0** ships with **30 playable worlds** across 4 categories (**22 Games**, **3 Simulations**, **3 Sandboxes**, and **2 3D Physics Toys**), including **14 online multiplayer / co-op titles** and **90 real gameplay screenshots** (3 per world).

### New Worlds in v3.0.0: Couple, Duo & 3D Lab Expansion (9)
| Title | Category | Mode | Highlights |
| :--- | :--- | :--- | :--- |
| **Midnight Ramen Duo** | Games | 2P Co-op Kitchen | 3D neon Tokyo midnight ramen yatai with Online Duo, Split-Table Co-op, Solo switching, 6 shifts & Endless |
| **Whisper Vault: Clockwork Code** | Games | 2P Asymmetric Co-op | 3D Victorian brass vault for the Tinkerer + interactive Blueprint Grimoire manual for the Archivist |
| **Eclipse Labyrinth** | Games | 2P Temple Co-op | 3D isometric temple puzzle across 10 celestial chambers guiding Sun Spirit Solis & Moon Spirit Umbra |
| **Cozy Duo Terrarium** | Sandboxes | 2P Cozy Sandbox | Live PeerJS 2-player glass-orb miniature hex diorama with cottages, sakura groves, wish lanterns & atmospheres |
| **Starlight Carrom** | Games | 1v1 Tabletop Duel | 3D walnut-and-brass carrom & marble flick duel with Classic Carrom, Celestial Knockout, Solo AI & Online 1v1 |
| **Atelier Striker: 3D Air Hockey** | Games | 1v1 Air Hockey | 3D tabletop air hockey with km/h speed telemetry, same-device multi-touch 2P, Online 1v1 & adaptive AI |
| **Sync Sketch: Dual Draw** | Games | 2P Drawing Atelier | Blind Split-Half behind a velvet curtain, 5-Second Relay, Free Sketch Lounge & Polaroid keepsake exports |
| **FreqSync: Wavelength 3D** | Games | 2P Mind-Reading | 3D brass-and-walnut mind-reading tabletop with 4 curated EN/ID decks, Pass & Play privacy shutter & Online Duo |
| **Architeuthis AX-10: Teuthis** | Simulations | 3D Engineering Sim | 100% procedural 3D robotic giant squid teardown with 220-link FK arms, 10-blade iris & live telemetry |

### Featured Worlds from v2.0.0 (3)
| Title | Category | Mode | Highlights |
| :--- | :--- | :--- | :--- |
| **Red Five** | Games | 3D Dogfighter | T-65 X-Wing orbital combat above a sunlit planet, S-Foils, Chase/Cockpit/Orbit cams, asteroid dogfights |
| **Dusk Depths** | Games | Naval Stealth | Retro pixel-art 3D WebGL2 submarine hunt, acoustic stealth, sonar ping, periscope, live Torpedo Cam |
| **Reef Lagoon** | Sandboxes | Marine Sandbox | Sunlit Maldives-style 3D lagoon with GPU water ripples, caustics, rain, whirlpools, and 7 marine species |

### Simulations & Elemental Labs (2)
| Title | Genre | Mode | Highlights |
| :--- | :--- | :--- | :--- |
| **Observatorium Tata Surya** | 3D Solar System & Black Hole Lab | Interactive Lab | Procedural planet shaders, orbital mechanics, planet comparator, Gargantua black hole experiment, space audio |
| **Lab Alkimia** | 2D Falling Sand & Reaction Simulator | Interactive Lab | 25+ reactive cellular-automata materials, infrared thermal camera, glow bloom, gravity modes, preset scenarios |

### Multiplayer Games: 2-6 Players (5)
| Title | Genre | Mode | Highlights |
| :--- | :--- | :--- | :--- |
| **Hill Climb Racing** | 2D Physics Off-Road Racer | Solo & Multiplayer (2-6) | Coil-spring suspension physics, fuel/coin pickups, nitro boost, synchronized multiplayer ghost rooms |
| **Mont Blanc Descent** | 3D Alpine Ski Racing | Solo & Multiplayer (2-6) | 3,842m glacier couloirs, carving physics, slalom gates, rear/first-person cameras, live room racing |
| **Crater Clash: Tactical Artillery** | 2D Destructible Terrain Artillery | Solo & Multiplayer (2-6) | Pixel-accurate crater carving, 10 warheads, 4 tank chassis, AI bots, pass-and-play & PeerJS P2P rooms |
| **Lava Tiles: Party Knockoff** | 3D Party Knockout Arena | Solo & Multiplayer (2-6) | Multi-tier crumbling hex platforms over rising lava, dash-shoves, AI bots, online party rooms |
| **Gilded Bluff: Tavern Dice** | 3D Social Bluff & Tavern Dice | Solo & Multiplayer (2-6) | Candlelit 3D Liar Dice table, dramatic cup reveals, tavern relics, cunning AI personas & online rooms |

### Solo Games & Arcade (8)
| Title | Genre | Mode | Highlights |
| :--- | :--- | :--- | :--- |
| **Midnight Apex** | 3D Synthwave Highway Drift | Solo Arcade | Reflective wet asphalt shaders, procedural supercar lighting, chase/hood cams, synthesized V10 audio |
| **Swarm Protocol** | 2D Neon Arena Roguelite | Solo Action | 60 FPS reactive warping cyber grid, 3 operatives, 8 evolving auto-weapons, boss encounters |
| **Wizard Chess 3D** | 3D Gothic Strategy Chess | Solo vs AI | Candlelit stone cathedral, sculpted pieces, animated melee captures, stone shatter physics, tactical AI |
| **Numpuz Atelier 3D** | Artisan 3D Sliding Number Puzzle | Solo Speedrun | Tactile wooden/stone 3D board, procedural ASMR audio, 8 luxury material themes, 3x3 to 8x8 grids |
| **Pixel Jet Patrol** | Low-Poly Pixel Flight Experience | Solo Flight | Stylized dithered sunset flight over autumn lakes, barrel rolls, afterburners, missiles, 3 camera modes ([Repo](https://github.com/aldoprawiroa/Pixel-Jet-Patrol)) |
| **Pulsebound** | Timing-Based Endless Runner | Solo Arcade | Deterministic hold-to-charge jumps, amber Perfect Landing combo zones, futuristic parallax skyline ([Repo](https://github.com/aldoprawiroa/Pulsebound)) |
| **Mono Serpent** | Monochrome Pocket LCD Snake | Solo Arcade | Classic pocket LCD tribute, Endless & Obstacle arenas, 4 LCD tints, swipe & built-in D-pad ([Repo](https://github.com/aldoprawiroa/Mono-Serpent)) |
| **Clockwork Flight** | Brass & Steam Contraption Flyer | Solo Arcade | Steampunk mechanical bird, parallax airship skyline, riveted brass pipes, steam/spark effects ([Repo](https://github.com/aldoprawiroa/FlappyBird-SteamPunk)) |

### Sandboxes & 3D Physics Toys (3)
| Title | Category | Mode | Highlights |
| :--- | :--- | :--- | :--- |
| **Pocket World: Terrarium** | Sandboxes | Solo Sandbox | Faceted miniature planet inside a glass orb on a walnut stand, cottages, trees, boats, weather & scenic tour |
| **Brain Jelly 3D** | 3D Toys | Interactive Toy | Expressive WebGL2 soft-body gummy brain specimen, mood reactions, flavour shaders, firmness/damping controls ([Repo](https://github.com/aldoprawiroa/Jelly-Brain-3D)) |
| **Jelly Punching Bag** | 3D Toys | Interactive Toy | 100% gummy confectionery heavy bag, jab & charged power punches, kg force meter, flavour & wrap swaps ([Repo](https://github.com/aldoprawiroa/Jelly-Punching-Bag)) |

---

## Multiplayer Room Sync

Multiplayer titles support seamless room sharing across the portal and embedded iframes:

1. **Deep-Link Invites**: Open `/?game=mont-blanc&room=7K4Q` (or `?exp=<id>`) to jump directly into the exhibit inspector with the room code pre-filled. Add `&launch=1` to enter full-screen immediately.
2. **Live `postMessage` Sync**: When a player creates or switches a room inside an embedded multiplayer game, the game posts:
   ```ts
   window.parent.postMessage(
     { type: 'PORTAL_ROOM_UPDATE', gameId: 'hill-climb', roomCode: '7K4Q' },
     '*'
   );
   ```
   ARUVERSE updates the browser URL query and the floating `Copy Link` button in real time without reloading the running game.

---

## Project Architecture

```text
aruverse/
├── index.html                  # Root HTML, metadata, typography
├── public/
│   ├── _headers                # Edge cache headers (instant HTML updates, immutable assets)
│   └── games/                  # 18 self-contained static builds mounted at ./games/<id>/
│       ├── observatorium-tata-surya/
│       ├── midnight-apex/
│       ├── hill-climb/
│       └── ... (18 playable worlds)
├── scripts/
│   └── release.mjs             # Multi-project build, bundle validation, and dist verification
├── src/
│   ├── App.tsx                 # Two-phase spatial state, deep-link routing, ambient theme sync
│   ├── index.css               # Tailwind CSS v4 (scoped to src/ + index.html) & GPU animations
│   ├── assets/thumbnails/      # 16:10 gameplay screenshot thumbnails
│   ├── components/
│   │   ├── EntranceGate.tsx    # Phase 1 full-viewport atmospheric entrance
│   │   ├── MuseumHeader.tsx    # Floating glass header & Multiplayer Guide modal
│   │   ├── ExhibitionHub.tsx   # Featured Spotlight, sticky filter/search bar, scalable grid
│   │   ├── ExhibitArtwork.tsx  # 16:10 screenshot cover stage with safe fallback
│   │   ├── ExperienceModal.tsx # Desktop modal / mobile Bottom Sheet launch inspector
│   │   ├── ExperiencePlayer.tsx# 100vw x 100dvh iframe player with auto-collapsing pill
│   │   └── LabBackdrop.tsx     # Obsidian atmosphere, orbital hairlines & adaptive aura
│   ├── data/
│   │   └── experiences.ts      # Typed catalog registry for all playable worlds & blueprints
│   └── utils/
│       ├── portalLogic.ts      # Deep-link parser, room sanitizer, filter & clipboard helpers
│       ├── portalLogic.test.ts # Automated Node.js test suite
│       └── uiSound.ts          # Procedural Web Audio UI sound effects
└── package.json
```

---

## Tech Stack

- **Framework**: React 19 + TypeScript + Vite 8
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Motion**: Motion (`motion/react`) with GPU-only transforms and `prefers-reduced-motion` support
- **Icons & Audio**: `lucide-react` + procedural Web Audio API (`uiSound.ts`)
- **Testing**: Node.js built-in test runner (`node:test`) + `esbuild`

---

## Local Development

### Prerequisites
- Node.js 20+ and npm

### Commands
```bash
# Install dependencies
npm install

# Start development server (http://localhost:3000)
npm run dev

# Type-check with TypeScript
npm run lint

# Run unit tests
npm test

# Production build (portal only, using packaged public/games/)
npm run build

# Full release verification (validates all 18 game bundles + builds portal)
npm run release

# Preview production build locally
npm run preview
```

---

## Adding a New World to ARUVERSE

ARUVERSE is built to scale cleanly to dozens of experiments:

1. **Build your app with relative paths** (`base: './'` in `vite.config.ts`, or plain relative HTML/JS/CSS).
2. **Copy the static build** into `public/games/<your-id>/index.html`.
3. **Add a 16:10 gameplay screenshot** to `src/assets/thumbnails/<your-id>.png` (or `.jpg`).
4. **Register the entry** in `src/data/experiences.ts` and add `<your-id>` to the matching list in `scripts/release.mjs`.
5. Run `npm run lint && npm test && npm run release` to verify everything builds cleanly.

---

## Deployment (Zero Watermark & Instant Edge Updates)

### Cloudflare Workers with Static Assets (Recommended)
ARUVERSE is configured out of the box with [`wrangler.jsonc`](./wrangler.jsonc) and [`public/_headers`](./public/_headers) for **Cloudflare Workers Static Assets** (zero watermarks, unlimited free static bandwidth, instant global edge propagation):

1. Push this repository to GitHub (`main` branch).
2. In the Cloudflare Dashboard, open **Workers & Pages -> Create application -> Import a repository** and select `aldoprawiroa/aruverse`.
3. Keep the default deploy command (`npx wrangler deploy`): Wrangler automatically runs `npm run release` (validating all 18 bundles and building `dist/`) via `wrangler.jsonc` and publishes straight to the edge.
4. `public/_headers` ensures `index.html` always serves fresh (`no-cache`) on every push while hashed `/assets/*` files cache immutably.

*(Alternatively, this repo also deploys directly to **Cloudflare Pages** with build command `npm run release` and output directory `dist`.)*

---

## License

MIT License. Copyright (c) 2026 Aldo Prawiro Akbar. See [LICENSE](./LICENSE) for details.
