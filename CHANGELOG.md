# Changelog

All notable changes to **ARUVERSE** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [3.0.0] - 2026-11-29

### Added
- **9 Brand-New Playable Worlds (Now 30 Playable Worlds Total, 14 Multiplayer Titles)**:
  - *Midnight Ramen Duo* (3D Neon Tokyo Co-op Ramen Yatai, Online Duo / Split-Table / Solo)
  - *Whisper Vault: Clockwork Code* (2-Player Asymmetric 3D Safe-Cracking & Blueprint Grimoire)
  - *Eclipse Labyrinth* (3D Isometric Co-op Temple Puzzle across 10 Celestial Chambers)
  - *Cozy Duo Terrarium* (2-Player PeerJS Glass Orb Miniature Diorama Sandbox)
  - *Starlight Carrom* (3D Celestial Carrom & Marble Flick 1v1 Tabletop Duel)
  - *Atelier Striker: 3D Air Hockey* (Same-Device 2P, Online 1v1 & AI 3D Air Hockey)
  - *Sync Sketch: Dual Draw* (Blind Split-Half, 5-Second Relay & Free Sketch Duo Drawing Atelier)
  - *FreqSync: Wavelength 3D* (3D Brass & Walnut Couple Mind-Reading Tabletop)
  - *Architeuthis AX-10: Teuthis* (100% Procedural 3D Robotic Giant Squid Engineering Teardown)
- **90/90 Real Gameplay Screenshots (Optimized WebP)**: Every single one of the 30 playable worlds now ships with 3 authentic, live-captured gameplay screenshots compressed to WebP (`25.01 MB -> 5.18 MB`, 79.3% smaller, zero placeholder or AI mock thumbnails).
- **Mobile & Browser Back-Button Navigation**: Entering full-screen gameplay pushes browser history state and handles `popstate` so pressing Back on mobile or desktop returns cleanly to the ARUVERSE Hub instead of exiting the site.

### Fixed
- **Broken Asset 404s in 4 Existing Games**: Converted hardcoded root-relative `/src/assets/images/...` paths to relative `./src/assets/images/...` across *Lab Alkimia*, *Midnight Apex*, *Numpuz Atelier 3D*, and *Swarm Protocol* and rebuilt all 4 bundles.
- **Portal Room-Code Bridge IDs**: Aligned `PORTAL_ROOM_UPDATE` `gameId` payloads in *Cozy Duo Terrarium* (`cozy-duo-terrarium`) and *FreqSync: Wavelength 3D* (`freqsync-wavelength`) so live invite links update reliably inside the portal player bar.
- **Architeuthis AX-10 Static Mount & Mobile Touch**: Added `base: './'` to Vite config and `touch-action: none` on the 3D canvas for crisp mobile orbiting without browser pull-to-refresh interference.
- **Profile Modal Quick-Launch Stacking**: Closing `ProfileSettingsModal` before triggering `handleLaunchExperience` or `handleSelectExperience` prevents modal overlap with `OrientationWarningModal` on portrait phones.
- **Same-Origin PostMessage & Hosting Copy**: Tightened `ARUVERSE_PLAYER_PROFILE` `postMessage` targetOrigin to `window.location.origin` and updated fallback hosting instructions to Cloudflare Workers.

## [2.0.0] - 2026-11-29

### Added
- **3 New Playable Worlds (Now 21 Total)**:
  - *Red Five* (3D Orbital Starfighter Combat)
  - *Dusk Depths* (Retro Pixel-Art 3D Submarine Stealth Hunt)
  - *Reef Lagoon* (3D Sunlit Lagoon Ecosystem Sandbox with GPU Water Caustics)
- **Scalable Discover + Library Storefront Architecture**:
  - **Discover Mode**: Auto-rotating Curated Hero Spotlight (6s interval with hover/modal pause) + curated horizontal shelves (*Recently Played*, *Saved Favorites*, *Play Together (2-6P)*, *Couple & Duo Friendly*, *Competitive & High-Score*, *Chill, Cozy & Interactive Labs*, *Best on PC*, and *Pocket & Quick Play*).
  - **Library Mode**: Multi-facet sticky filter bar (Category, Multi-Select Vibes, Device Fit, Saved Only, Live Search, and Sort: Featured / Newest / A-Z) with `Load more exhibits` pagination and a dedicated thumb-friendly Mobile Filter Bottom Sheet.
- **3-Photo Gameplay Crossfade Thumbnails**: Up to 3 distinct real gameplay screenshots per world with smooth 900ms GPU opacity crossfade, deterministic per-card stagger, and interactive micro-indicators.
- **Local Player Profile, Stats & History (`localStorage`)**:
  - Bespoke editorial session-aware Default Player Name popup with live handle preview, recommendation note, and `"Don't show this again"` opt-out checkbox.
  - Full **Profile & Settings** modal/sheet tracking Total Plays, Total Time Played, Worlds Explored, Most Played, Recently Played, Play History log, avatar accent color, and portal preferences.
  - Automatic default player name forwarding (`?player=`, `localStorage`, and `ARUVERSE_PLAYER_PROFILE` `postMessage`) wired directly into all 5 multiplayer games while keeping in-game editing available.
- **Mobile Landscape Orientation Guidance**: Two-step warning flow for portrait mobile users launching landscape-recommended games, featuring live orientation detection, Left `I Understand & Continue` / Right `I Don't Understand`, and an animated phone rotation visual guide (Portrait -> Rotate 90° -> Landscape).
- **Overlapping Editorial Gate -> Hub Transition**: Eliminated header layout jumps and blank gaps with a synchronized fixed-overlay cross-transition.

## [1.0.0] - 2026-11-28

### Added
- Initial public release of **ARUVERSE** with 18 playable interactive worlds, adaptive obsidian museum aesthetic, multiplayer `?game=&room=` deep-link sync, and Cloudflare Workers Static Assets deployment.
