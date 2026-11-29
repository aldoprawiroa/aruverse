# Changelog

All notable changes to **ARUVERSE** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
