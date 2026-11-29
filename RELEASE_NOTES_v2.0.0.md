# ARUVERSE v2.0.0: Discovery Storefront, Local Profile & 21 Playable Worlds

**ARUVERSE v2.0.0** is a major architectural upgrade built to scale smoothly to dozens of interactive worlds across desktop and mobile.

## What's New in v2.0.0

### 3 Brand-New Worlds (21 Total Playable)
- **Red Five**: 3D orbital starfighter dogfighter with Chase, Cockpit, and Orbit cams, S-Foils, and asteroid combat.
- **Dusk Depths**: Retro pixel-art 3D WebGL2 submarine stealth hunt with sonar, periscope reticles, and live Torpedo Cam.
- **Reef Lagoon**: Interactive 3D Maldives-style sunlit lagoon sandbox with GPU water ripples, caustics, rain, whirlpools, and 7 marine species.

### Scalable Discovery & Multi-Facet Library
- **Discover Mode** with auto-rotating Hero Spotlight and curated horizontal shelves (*Recently Played*, *Saved Favorites*, *Play Together (2-6P)*, *Couple & Duo*, *Competitive*, *Chill & Labs*, *Best on PC*, and *Pocket & Quick Play*).
- **Library Mode** with Category tabs, multi-select Vibes, Device Fit (`Best on PC · Mobile OK`, `PC & Mobile`, `Pocket`), Saved Only, Search (`/` or `Ctrl+K`), Sort (`Featured`, `Newest`, `A-Z`), `Load more` pagination, and a dedicated Mobile Filter Bottom Sheet.
- **3-Photo Gameplay Crossfade**: Real gameplay screenshot triplets with staggered 900ms GPU crossfades.

### Local Player Profile, Stats & Default Name Sync
- Editorial session-aware Default Player Name prompt with `"Don't show this again"` checkbox and recommendation note.
- Full **Profile & Settings** panel tracking Total Plays, Time Played, Worlds Explored, Most Played, Recently Played, and chronological Play History in `localStorage`.
- Default player name automatically pre-fills across all 5 multiplayer titles (*Hill Climb Racing*, *Mont Blanc Descent*, *Crater Clash*, *Lava Tiles*, *Gilded Bluff*) while remaining editable in-game.

### Mobile Landscape Orientation Visual Guide
- Portrait mobile players launching landscape-recommended titles receive a clean orientation warning (`I Understand & Continue` / `I Don't Understand`) paired with an animated Portrait -> Rotate 90° -> Landscape visual guide.
