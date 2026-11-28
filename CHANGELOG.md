# Changelog

All notable changes to **ARUVERSE** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-11-28

### Added
- **ARUVERSE Brand & Interactive Creative Lab Architecture**: Complete re-architecture from a single-genre arcade draft into a scalable digital museum & playground supporting games, 3D scientific simulations, cozy sandboxes, and tactile physics toys.
- **Two-Phase Spatial UX**:
  - Full-viewport (`100dvh`) Cinematic Entrance Gate with adaptive obsidian atmosphere and zero top navigation clutter.
  - Interactive Exhibition Hub with Curated Spotlight carousel, live adaptive aura lighting per exhibit, category filter pills (`All`, `Games`, `Simulations`, `3D Toys`, `Sandboxes`), `Multiplayer Only` filter, and instant search (`/` or `Ctrl+K` / `Cmd+K`).
- **18 Playable Interactive Worlds**:
  - **Simulations (2)**: *Observatorium Tata Surya*, *Lab Alkimia*.
  - **Multiplayer Games (5)**: *Hill Climb Racing*, *Mont Blanc Descent*, *Crater Clash: Tactical Artillery*, *Lava Tiles: Party Knockoff*, *Gilded Bluff: Tavern Dice*.
  - **Solo Games & Arcade (8)**: *Midnight Apex*, *Swarm Protocol*, *Wizard Chess 3D*, *Numpuz Atelier 3D*, *Pixel Jet Patrol*, *Pulsebound*, *Mono Serpent*, *Clockwork Flight*.
  - **Sandboxes & 3D Toys (3)**: *Pocket World: Terrarium*, *Brain Jelly 3D*, *Jelly Punching Bag*.
- **Real Gameplay Screenshot Thumbnails**: Wired 16:10 gameplay screenshots for exhibits in `src/assets/thumbnails/`.
- **Mobile-First Playability**: Responsive breakpoints from `360px` to ultrawide, `env(safe-area-inset-*)` support, mobile Bottom Sheet launch inspector, and auto-collapsing floating in-game pill.
- **Multiplayer Room Code & Deep-Link System**: `?game=<id>&room=<CODE>` invite links, `PORTAL_ROOM_UPDATE` `postMessage` sync without iframe reloads, and clipboard fallback support.
- **Release Pipeline & Edge Hosting Support**: Updated `scripts/release.mjs` to validate all 18 Vite and static bundles, scoped Tailwind CSS v4 scanning for sub-2s portal builds, and added `public/_headers` for instant cache invalidation on Cloudflare Pages.
