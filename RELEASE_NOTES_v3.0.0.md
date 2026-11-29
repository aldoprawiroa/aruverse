# ARUVERSE v3.0.0

**Live Site:** https://aruverse.arudo999.workers.dev

## What's New in v3.0.0

### 9 New Playable Worlds (30 Worlds Total · 14 Multiplayer Titles)
ARUVERSE expands dramatically with a major Couple, Duo Co-op, Tabletop Duel, and 3D Engineering Lab wave:
1. **Midnight Ramen Duo**: Run a rainy neon Tokyo midnight ramen yatai together in Online Duo, Split-Table Co-op, or Solo Head-Chef mode across 6 shifts and Endless rush.
2. **Whisper Vault: Clockwork Code**: Asymmetric 2-player Victorian clockwork safe-cracking where the Tinkerer operates the 3D brass vault while the Archivist decodes the Blueprint Grimoire.
3. **Eclipse Labyrinth**: 3D isometric temple puzzle across 10 celestial chambers guiding Sun Spirit Solis and Moon Spirit Umbra through lava, lunar water, prisms, and pressure plates.
4. **Cozy Duo Terrarium**: Build a tranquil miniature hex sanctuary inside a glass orb together over PeerJS, complete with sakura groves, glowing cottages, wish lanterns, and atmosphere presets.
5. **Starlight Carrom**: Tactile 3D walnut-and-brass carrom and marble flick duel with Classic Carrom, Celestial Knockout, 3 board finishes, Solo AI, Pass & Play, and Online 1v1.
6. **Atelier Striker: 3D Air Hockey**: Fast 1v1 3D air hockey with km/h speed telemetry, same-device multi-touch duels, PeerJS Online 1v1, and adaptive AI.
7. **Sync Sketch: Dual Draw**: Co-op drawing atelier featuring Blind Split-Half behind a velvet curtain, 5-Second Relay, Free Sketch Lounge, and Polaroid keepsake exports.
8. **FreqSync: Wavelength 3D**: 3D retro-futuristic brass-and-walnut mind-reading tabletop with 4 EN/ID decks, Pass & Play privacy shutter, Online Duo, and Solo mode.
9. **Architeuthis AX-10: Teuthis**: 100% procedural 3D robotic giant squid teardown simulator with 220-link quaternion FK arms, 10-blade mechanical iris, live telemetry, and radial disassembly.

### 100% Real Gameplay Screenshots (90/90 Optimized WebP)
- Every single one of the 30 playable worlds now features 3 genuine, live-captured gameplay screenshots compressed to WebP (`25.01 MB -> 5.18 MB`, 79.3% lighter for mobile visitors) with zero placeholder art.
- Removed duplicate unbundled `src/assets/images/` copies from the 5 Vite-bundled new games to keep the repository and Cloudflare edge bundle lean.

### Deep Portal & Game Audit Fixes
- Fixed broken `/src/assets/images/` 404 image paths inside *Lab Alkimia*, *Midnight Apex*, *Numpuz Atelier 3D*, and *Swarm Protocol*.
- Fixed `PORTAL_ROOM_UPDATE` `gameId` alignment in *Cozy Duo Terrarium* and *FreqSync: Wavelength 3D* so live invite links synchronize cleanly with the portal bar.
- Added `base: './'` and mobile `touch-action: none` canvas protection to *Architeuthis AX-10: Teuthis*.
- Added browser/mobile Back-button (`popstate`) handling when exiting in-game view so mobile swipe-back returns cleanly to the ARUVERSE Hub.
- Fixed Profile Modal quick-launch stacking with the Mobile Landscape Orientation Warning.
- Tightened same-origin `postMessage` security and verified all 30 worlds across Desktop, Mobile Portrait, and Mobile Landscape.
