import redFive1 from '../assets/thumbnails/red-five-1.png';
import redFive2 from '../assets/thumbnails/red-five-2.png';
import redFive3 from '../assets/thumbnails/red-five-3.png';

import duskDepths1 from '../assets/thumbnails/dusk-depths-1.png';
import duskDepths2 from '../assets/thumbnails/dusk-depths-2.png';
import duskDepths3 from '../assets/thumbnails/dusk-depths-3.png';

import reefLagoon1 from '../assets/thumbnails/reef-lagoon-1.png';
import reefLagoon2 from '../assets/thumbnails/reef-lagoon-2.png';
import reefLagoon3 from '../assets/thumbnails/reef-lagoon-3.png';

import observatorium1 from '../assets/thumbnails/observatorium-1.png';
import observatorium2 from '../assets/thumbnails/observatorium-2.png';
import observatorium3 from '../assets/thumbnails/observatorium-3.png';

import midnightApex1 from '../assets/thumbnails/midnight-apex-1.png';
import midnightApex2 from '../assets/thumbnails/midnight-apex-2.png';
import midnightApex3 from '../assets/thumbnails/midnight-apex-3.png';

import hillClimb1 from '../assets/thumbnails/hill-climb-1.png';
import hillClimb2 from '../assets/thumbnails/hill-climb-2.png';
import hillClimb3 from '../assets/thumbnails/hill-climb-3.png';

import montBlanc1 from '../assets/thumbnails/mont-blanc-1.png';
import montBlanc2 from '../assets/thumbnails/mont-blanc-2.png';
import montBlanc3 from '../assets/thumbnails/mont-blanc-3.png';

import craterClash1 from '../assets/thumbnails/crater-clash-1.png';
import craterClash2 from '../assets/thumbnails/crater-clash-2.png';
import craterClash3 from '../assets/thumbnails/crater-clash-3.png';

import lavaTiles1 from '../assets/thumbnails/lava-tiles-1.png';
import lavaTiles2 from '../assets/thumbnails/lava-tiles-2.png';
import lavaTiles3 from '../assets/thumbnails/lava-tiles-3.png';

import gildedBluff1 from '../assets/thumbnails/gilded-bluff-1.png';
import gildedBluff2 from '../assets/thumbnails/gilded-bluff-2.png';
import gildedBluff3 from '../assets/thumbnails/gilded-bluff-3.png';

import labAlkimia1 from '../assets/thumbnails/lab-alkimia-1.png';
import labAlkimia2 from '../assets/thumbnails/lab-alkimia-2.png';
import labAlkimia3 from '../assets/thumbnails/lab-alkimia-3.png';

import swarmProtocol1 from '../assets/thumbnails/swarm-protocol-1.jpg';
import swarmProtocol2 from '../assets/thumbnails/swarm-protocol-2.jpg';
import swarmProtocol3 from '../assets/thumbnails/swarm-protocol-3.jpg';

import wizardChess1 from '../assets/thumbnails/wizard-chess-1.png';
import wizardChess2 from '../assets/thumbnails/wizard-chess-2.png';
import wizardChess3 from '../assets/thumbnails/wizard-chess-3.png';

import numpuz1 from '../assets/thumbnails/numpuz-1.png';
import numpuz2 from '../assets/thumbnails/numpuz-2.png';
import numpuz3 from '../assets/thumbnails/numpuz-3.png';

import pocketWorld1 from '../assets/thumbnails/pocket-world-1.png';
import pocketWorld2 from '../assets/thumbnails/pocket-world-2.png';
import pocketWorld3 from '../assets/thumbnails/pocket-world-3.png';

import jellyBrain1 from '../assets/thumbnails/jelly-brain-1.png';
import jellyBrain2 from '../assets/thumbnails/jelly-brain-2.png';
import jellyBrain3 from '../assets/thumbnails/jelly-brain-3.png';

import jellyBag1 from '../assets/thumbnails/jelly-bag-1.png';
import jellyBag2 from '../assets/thumbnails/jelly-bag-2.png';
import jellyBag3 from '../assets/thumbnails/jelly-bag-3.png';

import pixelJet1 from '../assets/thumbnails/pixel-jet-1.png';
import pixelJet2 from '../assets/thumbnails/pixel-jet-2.png';
import pixelJet3 from '../assets/thumbnails/pixel-jet-3.png';

import pulsebound1 from '../assets/thumbnails/pulsebound-1.png';
import pulsebound2 from '../assets/thumbnails/pulsebound-2.png';
import pulsebound3 from '../assets/thumbnails/pulsebound-3.png';

import monoSerpent1 from '../assets/thumbnails/mono-serpent-1.png';
import monoSerpent2 from '../assets/thumbnails/mono-serpent-2.png';
import monoSerpent3 from '../assets/thumbnails/mono-serpent-3.png';

import flappySteampunk1 from '../assets/thumbnails/flappy-steampunk-1.png';
import flappySteampunk2 from '../assets/thumbnails/flappy-steampunk-2.png';
import flappySteampunk3 from '../assets/thumbnails/flappy-steampunk-3.png';

export type ExperienceCategory = 'games' | 'simulations' | 'sandboxes' | 'toys';

export type DeviceFit = 'pc-recommended' | 'cross-platform' | 'mobile-first';

export type RecommendedOrientation = 'landscape' | 'portrait' | 'any';

export type ExperienceVibe =
  | 'couple'
  | 'competitive'
  | 'party'
  | 'chill'
  | 'quick-play'
  | 'puzzle';

export type SessionLength = '1-5 min' | '5-15 min' | '15+ min' | 'Open-Ended';

export interface ExperienceEntry {
  id: string;
  title: string;
  shortTitle: string;
  path: string;
  category: ExperienceCategory;
  status: 'playable' | 'coming-soon';
  featured?: boolean;
  supportsMultiplayer?: boolean;
  modeBadge: string;
  genre: string;
  playerCount: string;
  deviceFit: DeviceFit;
  deviceNote: string;
  recommendedOrientation: RecommendedOrientation;
  vibes: ExperienceVibe[];
  sessionLength: SessionLength;
  addedAt: string;
  tags: string[];
  controlsSummary: string;
  desktopControls: string;
  mobileControls: string;
  description: string;
  thumbnails: string[];
  coverImage?: string;
  accentColor: string;
  auraColor: string;
  year?: string;
  sourceRepo?: string;
}

function makeThumbnailTriplet(img1: string, img2: string = img1, img3: string = img1): [string, string, string] {
  return [img1, img2, img3];
}

export const PORTAL_CONFIG = {
  brandTitle: 'ARUVERSE',
  editionStamp: 'ARUVERSE · INTERACTIVE UNIVERSE',
  gateSubtitle:
    'Step into a growing personal universe of games, simulations, and interactive experiences, ready to play on desktop and mobile.',
  hubTitle: 'Exhibition Archive',
  hubSubtitle:
    'Discover curated worlds across multiplayer rooms, simulations, sandboxes, and tactile physics toys.',
  ctaLabel: 'Enter Aruverse',
};

export const CATEGORY_LABELS: Record<'all' | ExperienceCategory, string> = {
  all: 'All',
  games: 'Games',
  simulations: 'Simulations',
  toys: '3D Toys',
  sandboxes: 'Sandboxes',
};

export const DEVICE_FIT_LABELS: Record<DeviceFit, string> = {
  'pc-recommended': 'Best on PC · Mobile OK',
  'cross-platform': 'PC & Mobile',
  'mobile-first': 'Pocket Friendly',
};

export const DEVICE_FIT_BADGE_LABELS: Record<DeviceFit, string> = {
  'pc-recommended': 'Best on PC · Mobile OK',
  'cross-platform': 'PC & Mobile',
  'mobile-first': 'Pocket',
};

export const DEVICE_FIT_FILTER_LABELS: Record<'all' | DeviceFit, string> = {
  all: 'All Devices',
  'pc-recommended': 'Best on PC',
  'cross-platform': 'PC & Mobile',
  'mobile-first': 'Pocket',
};

export const VIBE_LABELS: Record<ExperienceVibe, string> = {
  couple: 'Couple / Duo',
  competitive: 'Competitive',
  party: 'Party (2-6P)',
  chill: 'Chill & Cozy',
  'quick-play': 'Quick Play',
  puzzle: 'Puzzle & Strategy',
};

export const ALL_VIBES: ExperienceVibe[] = [
  'couple',
  'competitive',
  'party',
  'chill',
  'quick-play',
  'puzzle',
];

const RAW_EXPERIENCES: Array<Omit<ExperienceEntry, 'coverImage'>> = [
  {
    id: 'red-five',
    title: 'Red Five',
    shortTitle: 'Red Five',
    path: './games/red-five/index.html',
    category: 'games',
    status: 'playable',
    featured: true,
    supportsMultiplayer: false,
    modeBadge: '3D Dogfighter',
    genre: '3D Orbital Starfighter Combat',
    playerCount: 'Solo Arcade',
    deviceFit: 'pc-recommended',
    deviceNote:
      'Best experienced on PC for wide-screen asteroid dogfights and mouse-aim flight. Fully playable on mobile with dual touch controls.',
    recommendedOrientation: 'landscape',
    vibes: ['competitive', 'quick-play'],
    sessionLength: '5-15 min',
    addedAt: '2026-11-29',
    tags: ['Three.js', 'Starfighter', 'Dogfight', 'Cockpit', 'Bloom'],
    controlsSummary:
      'Mouse to steer · W/S throttle · A/D roll · Q/E barrel roll · Shift boost · Click/Space fire · X S-Foils · V camera',
    desktopControls:
      'Mouse steers flight path · W / S throttle · A / D roll · Q / E barrel roll · Shift boost · Left-Click or Space to fire · V camera',
    mobileControls:
      'On-screen virtual flight stick · Dedicated Fire, Boost, Barrel Roll, and Camera / S-Foils toggles',
    description:
      'Pilot a T-65 X-Wing starfighter in low orbit above a sunlit planet. Toggle S-Foils, switch seamlessly between Chase, Cockpit, and Orbit cams, weave through asteroid belts, and intercept incoming enemy waves.',
    thumbnails: makeThumbnailTriplet(redFive1, redFive2, redFive3),
    accentColor: '#ef4444',
    auraColor: 'rgba(239, 68, 68, 0.26)',
    year: '2026',
  },
  {
    id: 'dusk-depths',
    title: 'Dusk Depths',
    shortTitle: 'Dusk Depths',
    path: './games/dusk-depths/index.html',
    category: 'games',
    status: 'playable',
    featured: true,
    supportsMultiplayer: false,
    modeBadge: 'Naval Stealth',
    genre: 'Retro Pixel-Art 3D Submarine Hunt',
    playerCount: 'Solo Tactical',
    deviceFit: 'pc-recommended',
    deviceNote:
      'Best experienced on PC for tactical radar, periscope reticles, and torpedo cam chases. Includes a full touch naval deck on mobile.',
    recommendedOrientation: 'landscape',
    vibes: ['competitive', 'puzzle'],
    sessionLength: '5-15 min',
    addedAt: '2026-11-29',
    tags: ['WebGL2', 'Submarine', 'Pixel 3D', 'Stealth', 'Naval'],
    controlsSummary:
      'W/S engines · A/D helm · Q/E depth · Tab lock · F fire torpedo · P sonar ping · G decoy · Space camera · K torpedo cam',
    desktopControls:
      'W / S engine telegraph · A / D helm · Q / E depth · Tab lock target · F fire · P sonar ping · G decoy · Space camera · K TCam',
    mobileControls:
      'Left-hand naval helm, engine & depth pad · Right-hand tactical Lock, Fire, Ping, and Decoy triggers',
    description:
      'Hunt enemy carrier task forces beneath a stylized dithered dusk ocean rendered in pure WebGL2. Manage acoustic noise, fire guided torpedoes with live Torpedo Cam, peer through the periscope, and evade depth charges.',
    thumbnails: makeThumbnailTriplet(duskDepths1, duskDepths2, duskDepths3),
    accentColor: '#ff7b3a',
    auraColor: 'rgba(255, 123, 58, 0.25)',
    year: '2026',
  },
  {
    id: 'reef-lagoon',
    title: 'Reef Lagoon',
    shortTitle: 'Reef Lagoon',
    path: './games/reef-lagoon/index.html',
    category: 'sandboxes',
    status: 'playable',
    featured: true,
    supportsMultiplayer: false,
    modeBadge: 'Marine Sandbox',
    genre: '3D Sunlit Lagoon Ecosystem',
    playerCount: 'Interactive Sandbox',
    deviceFit: 'cross-platform',
    deviceNote:
      'Crafted for tactile water ripples and marine creature tossing on both desktop mouse and mobile touchscreens.',
    recommendedOrientation: 'any',
    vibes: ['chill', 'quick-play'],
    sessionLength: 'Open-Ended',
    addedAt: '2026-11-29',
    tags: ['Three.js', 'Water Caustics', 'Marine Life', 'Sandbox', 'Cozy'],
    controlsSummary:
      'Tap water to ripple · Click or drag 7 marine species cards to launch · Grab & toss swimmers · R rain · W whirlpool',
    desktopControls:
      'Click water to ripple · Click or drag creature cards (1-7) · Grab & toss swimmers · R Rain · W Whirlpool · C Calm · H Hide',
    mobileControls:
      'Tap water to create caustics & waves · Drag or tap marine cards from bottom dock · Grab swimmers directly',
    description:
      'An interactive top-down 3D Maldives-style sunlit lagoon with real-time GPU water simulation, shimmering caustics, rain and whirlpool physics, and 7 procedural marine species from sharks and manta rays to breaching whales.',
    thumbnails: makeThumbnailTriplet(reefLagoon1, reefLagoon2, reefLagoon3),
    accentColor: '#22d3ee',
    auraColor: 'rgba(34, 211, 238, 0.25)',
    year: '2026',
  },
  {
    id: 'observatorium-tata-surya',
    title: 'Observatorium Tata Surya',
    shortTitle: 'Observatorium Tata Surya',
    path: './games/observatorium-tata-surya/index.html',
    category: 'simulations',
    status: 'playable',
    featured: true,
    supportsMultiplayer: false,
    modeBadge: '3D Simulation',
    genre: '3D Solar System & Black Hole Lab',
    playerCount: 'Interactive Lab',
    deviceFit: 'pc-recommended',
    deviceNote:
      'Best experienced on PC for wide-screen procedural shaders and precise orbit inspection. Fully playable on mobile touch.',
    recommendedOrientation: 'landscape',
    vibes: ['chill'],
    sessionLength: 'Open-Ended',
    addedAt: '2026-11-28',
    tags: ['Three.js', 'Astronomy', 'Shaders', 'Black Hole', 'Audio'],
    controlsSummary: 'Orbit camera, inspect planetary bodies, compare scales, and trigger gravity wells',
    desktopControls: 'Left-drag to orbit · Scroll to zoom · Click any planet to lock camera & inspect',
    mobileControls: 'One-finger drag to orbit · Pinch to zoom · Tap celestial bodies & bottom lab tray',
    description:
      'Museum-grade interactive 3D solar system featuring procedural planet shaders, real-time orbital mechanics, side-by-side planet comparator, Gargantua black hole experiments, and ambient space soundscape.',
    thumbnails: makeThumbnailTriplet(observatorium1, observatorium2, observatorium3),
    accentColor: '#38bdf8',
    auraColor: 'rgba(56, 189, 248, 0.24)',
    year: '2026',
  },
  {
    id: 'midnight-apex',
    title: 'Midnight Apex',
    shortTitle: 'Midnight Apex',
    path: './games/midnight-apex/index.html',
    category: 'games',
    status: 'playable',
    featured: true,
    supportsMultiplayer: false,
    modeBadge: '3D Drift Racer',
    genre: '3D Synthwave Highway Drift',
    playerCount: 'Solo Arcade',
    deviceFit: 'pc-recommended',
    deviceNote:
      'Best experienced on PC for wide-screen wet asphalt reflections and crisp steering control. Fully playable on mobile touch.',
    recommendedOrientation: 'landscape',
    vibes: ['competitive', 'quick-play'],
    sessionLength: '5-15 min',
    addedAt: '2026-11-27',
    tags: ['Three.js', '3D Racing', 'Synthwave', 'V10 Audio', 'Drift'],
    controlsSummary: 'A / D or Arrows to steer & drift · Space for Nitro · C to cycle chase/hood cameras',
    desktopControls: 'A / D or Arrow Keys to weave & drift · Space for Nitro boost · C for chase/hood camera',
    mobileControls: 'Touch left / right lanes to steer · Dedicated on-screen Nitro & camera toggles',
    description:
      'Photorealistic 3D synthwave endless highway racer set on wet midnight expressways with reflective asphalt shaders, procedural supercar lighting, dynamic chase/hood cameras, and V10 engine audio.',
    thumbnails: makeThumbnailTriplet(midnightApex1, midnightApex2, midnightApex3),
    accentColor: '#ec4899',
    auraColor: 'rgba(236, 72, 153, 0.24)',
    year: '2026',
  },
  {
    id: 'hill-climb',
    title: 'Hill Climb Racing',
    shortTitle: 'Hill Climb Racing',
    path: './games/hill-climb/index.html',
    category: 'games',
    status: 'playable',
    featured: true,
    supportsMultiplayer: true,
    modeBadge: '2-6 Multiplayer',
    genre: '2D Physics Off-Road Racer',
    playerCount: 'Solo & Multiplayer (2-6)',
    deviceFit: 'cross-platform',
    deviceNote:
      'Responsive on both desktop keyboards and mobile touch pedals with full room-code multiplayer sync.',
    recommendedOrientation: 'landscape',
    vibes: ['party', 'couple', 'competitive'],
    sessionLength: '5-15 min',
    addedAt: '2026-11-26',
    tags: ['2D Physics', 'Multiplayer', 'Racing', 'Suspension'],
    controlsSummary: 'A / D or Arrow Keys for throttle, brake & air pitch · On-screen touch pedals on mobile',
    desktopControls: 'A / D or Left / Right Arrows for gas, brake & air tilt · Space for Nitro Boost',
    mobileControls: 'Dedicated Left Brake & Right Gas touch pedals with responsive mid-air pitch',
    description:
      'Conquer treacherous mountain ridges with authentic coil-spring suspension physics, fuel and coin pickups, and synchronized multiplayer ghost races for 2-6 players via room codes.',
    thumbnails: makeThumbnailTriplet(hillClimb1, hillClimb2, hillClimb3),
    accentColor: '#f59e0b',
    auraColor: 'rgba(245, 158, 11, 0.24)',
    year: '2026',
  },
  {
    id: 'mont-blanc',
    title: 'Mont Blanc Descent',
    shortTitle: 'Mont Blanc Descent',
    path: './games/mont-blanc/index.html',
    category: 'games',
    status: 'playable',
    featured: true,
    supportsMultiplayer: true,
    modeBadge: '2-6 Multiplayer',
    genre: '3D Alpine Ski Racing',
    playerCount: 'Solo & Multiplayer (2-6)',
    deviceFit: 'cross-platform',
    deviceNote:
      'Smooth carving on desktop keys and responsive split-screen touch controls on mobile devices.',
    recommendedOrientation: 'landscape',
    vibes: ['party', 'couple', 'competitive'],
    sessionLength: '5-15 min',
    addedAt: '2026-11-25',
    tags: ['3D Ski', 'Multiplayer', 'Alpine', 'Slalom'],
    controlsSummary: 'W / A / S / D or Arrows to carve, tuck & brake · C to toggle camera · Touch steer on mobile',
    desktopControls: 'A / D or Arrows to carve · W / Up to tuck · S / Down to brake · C for rear/first-person view',
    mobileControls: 'Touch left / right zones to carve · On-screen Tuck & Brake controls',
    description:
      'Drop into sheer glacier couloirs and high-speed slalom gates from the 3,842m summit of Mont Blanc. Carve powder lines solo or share a 4-digit room code to race friends live down the mountain.',
    thumbnails: makeThumbnailTriplet(montBlanc1, montBlanc2, montBlanc3),
    accentColor: '#60a5fa',
    auraColor: 'rgba(96, 165, 250, 0.24)',
    year: '2026',
  },
  {
    id: 'crater-clash',
    title: 'Crater Clash: Tactical Artillery',
    shortTitle: 'Crater Clash',
    path: './games/crater-clash/index.html',
    category: 'games',
    status: 'playable',
    featured: true,
    supportsMultiplayer: true,
    modeBadge: '2-6 Multiplayer',
    genre: '2D Destructible Terrain Artillery',
    playerCount: 'Solo & Multiplayer (2-6)',
    deviceFit: 'cross-platform',
    deviceNote:
      'Tactical turn-based aiming feels great with mouse drag on desktop or direct touch slingshot on phones.',
    recommendedOrientation: 'landscape',
    vibes: ['party', 'couple', 'competitive', 'puzzle'],
    sessionLength: '5-15 min',
    addedAt: '2026-11-24',
    tags: ['2D Artillery', 'Multiplayer', 'Destructible Terrain', 'Tactics'],
    controlsSummary: 'Drag from tank to aim & power · A / D to drive · Space to fire · 1-0 to pick warhead',
    desktopControls: 'Drag aim arc or adjust angle/power · A / D to reposition · Space to fire & split warheads',
    mobileControls: 'Touch drag aim directly from tank · Full bottom tactical dock & fire trigger',
    description:
      'Carve pixel-accurate craters across destructible volcanic canyons, alpine peaks, and neon citadels. Command 10 specialized warheads and 4 tank chassis solo vs AI, pass-and-play, or P2P online for 2-6 players.',
    thumbnails: makeThumbnailTriplet(craterClash1, craterClash2, craterClash3),
    accentColor: '#fb923c',
    auraColor: 'rgba(251, 146, 60, 0.24)',
    year: '2026',
  },
  {
    id: 'lava-tiles',
    title: 'Lava Tiles: Party Knockoff',
    shortTitle: 'Lava Tiles',
    path: './games/lava-tiles/index.html',
    category: 'games',
    status: 'playable',
    featured: true,
    supportsMultiplayer: true,
    modeBadge: '2-6 Multiplayer',
    genre: '3D Party Knockout Arena',
    playerCount: 'Solo & Multiplayer (2-6)',
    deviceFit: 'cross-platform',
    deviceNote:
      'Instant pick-up-and-play party survival tuned for both desktop keyboards and mobile thumb joysticks.',
    recommendedOrientation: 'landscape',
    vibes: ['party', 'couple', 'competitive', 'quick-play'],
    sessionLength: '1-5 min',
    addedAt: '2026-11-23',
    tags: ['3D Party Arena', 'Multiplayer', 'Hex-A-Gone', 'Physics'],
    controlsSummary: 'WASD or Arrows to move · Space to jump · Shift to dash-push rivals · Touch joystick on mobile',
    desktopControls: 'WASD or Arrow Keys to sprint · Space to jump across gaps · Shift to dash-shove rivals',
    mobileControls: 'Virtual left thumbstick with dedicated right-hand Jump and Dash buttons',
    description:
      'Sprint, jump, and dash-push rivals across multi-tier crumbling hexagonal platforms suspended over rising molten lava in chaotic 2-6 player online or bot knockout rounds.',
    thumbnails: makeThumbnailTriplet(lavaTiles1, lavaTiles2, lavaTiles3),
    accentColor: '#f97316',
    auraColor: 'rgba(249, 115, 22, 0.24)',
    year: '2026',
  },
  {
    id: 'gilded-bluff',
    title: 'Gilded Bluff: Tavern Dice',
    shortTitle: 'Gilded Bluff',
    path: './games/gilded-bluff/index.html',
    category: 'games',
    status: 'playable',
    featured: false,
    supportsMultiplayer: true,
    modeBadge: '2-6 Multiplayer',
    genre: '3D Social Bluff & Tavern Dice',
    playerCount: 'Solo & Multiplayer (2-6)',
    deviceFit: 'cross-platform',
    deviceNote:
      'Clean dice cup and bid controls work effortlessly across desktop browsers and landscape mobile screens.',
    recommendedOrientation: 'landscape',
    vibes: ['party', 'couple', 'puzzle'],
    sessionLength: '5-15 min',
    addedAt: '2026-11-22',
    tags: ['3D Tabletop', 'Multiplayer', 'Social Bluff', 'Dice'],
    controlsSummary: 'Peek under your dice cup, raise the bid, call Liar or Exact, and play tavern relics',
    desktopControls: 'Click Peek to inspect dice · Choose bid count & face · Call Liar or trigger tavern relics',
    mobileControls: 'Tap Peek & bid controls along the bottom tavern tray with clear touch targets',
    description:
      'Outwit friends or cunning tavern AI personas in a candlelit 3D Liar Dice showdown with dramatic cup reveals, bold bluffs, reverse-order relics, and high-stakes exact calls for 2-6 players.',
    thumbnails: makeThumbnailTriplet(gildedBluff1, gildedBluff2, gildedBluff3),
    accentColor: '#eab308',
    auraColor: 'rgba(234, 179, 8, 0.24)',
    year: '2026',
  },
  {
    id: 'lab-alkimia',
    title: 'Lab Alkimia',
    shortTitle: 'Lab Alkimia',
    path: './games/lab-alkimia/index.html',
    category: 'simulations',
    status: 'playable',
    featured: true,
    supportsMultiplayer: false,
    modeBadge: 'Elemental Lab',
    genre: '2D Falling Sand & Reaction Simulator',
    playerCount: 'Interactive Lab',
    deviceFit: 'pc-recommended',
    deviceNote:
      'Best experienced on PC for wide canvas brushwork, thermal camera inspection, and keyboard shortcuts. Fully playable on mobile touch.',
    recommendedOrientation: 'landscape',
    vibes: ['chill'],
    sessionLength: 'Open-Ended',
    addedAt: '2026-11-21',
    tags: ['Cellular Automata', 'Physics', 'Thermal Cam', '25+ Elements'],
    controlsSummary: 'Paint 25+ elements onto the canvas · Space to pause · T for Thermal view · B for Bloom',
    desktopControls: 'Click & drag to pour elements · [ / ] brush size · Space pause · T thermal camera · B bloom',
    mobileControls: 'Touch & paint directly on canvas · Pick elements, gravity modes & presets from lab drawer',
    description:
      'Interactive 2D cellular automata physics sandbox and elemental reaction laboratory with 25+ reactive materials, infrared thermal camera, glow bloom rendering, gravity toggles, and curated scenarios.',
    thumbnails: makeThumbnailTriplet(labAlkimia1, labAlkimia2, labAlkimia3),
    accentColor: '#fb923c',
    auraColor: 'rgba(251, 146, 60, 0.24)',
    year: '2026',
  },
  {
    id: 'swarm-protocol',
    title: 'Swarm Protocol',
    shortTitle: 'Swarm Protocol',
    path: './games/swarm-protocol/index.html',
    category: 'games',
    status: 'playable',
    featured: false,
    supportsMultiplayer: false,
    modeBadge: 'Cyber Roguelite',
    genre: '2D Neon Arena Survival Roguelite',
    playerCount: 'Solo Action',
    deviceFit: 'pc-recommended',
    deviceNote:
      'Best experienced on PC with crisp WASD movement and wide arena sightlines. Fully playable on mobile with virtual thumbstick.',
    recommendedOrientation: 'landscape',
    vibes: ['competitive', 'quick-play'],
    sessionLength: '5-15 min',
    addedAt: '2026-11-20',
    tags: ['Roguelite', 'Bullet Heaven', 'Cyber Neon', 'Web Audio'],
    controlsSummary: 'WASD / Arrows to evade swarms · Space for Cyber-Dash · Auto-fire with 8 evolving weapons',
    desktopControls: 'WASD / Arrows to kite waves · Space for Cyber-Dash · Choose upgrades between level-ups',
    mobileControls: 'Drag virtual joystick anywhere to move · Tap Cyber-Dash button to phase through swarms',
    description:
      '60 FPS cyber-neon 2D arena survival roguelite featuring a reactive warping grid, 3 playable operatives, 8 auto-firing weapons with evolutions, dramatic boss encounters, and procedural Web Audio synth.',
    thumbnails: makeThumbnailTriplet(swarmProtocol1, swarmProtocol2, swarmProtocol3),
    accentColor: '#2dd4bf',
    auraColor: 'rgba(45, 212, 191, 0.24)',
    year: '2026',
  },
  {
    id: 'wizard-chess-3d',
    title: 'Wizard Chess 3D',
    shortTitle: 'Wizard Chess 3D',
    path: './games/wizard-chess-3d/index.html',
    category: 'games',
    status: 'playable',
    featured: false,
    supportsMultiplayer: false,
    modeBadge: 'Solo vs AI',
    genre: '3D Gothic Strategy Chess',
    playerCount: 'Solo vs Adaptive AI',
    deviceFit: 'pc-recommended',
    deviceNote:
      'Best experienced on PC for wide board visibility and smooth 3D camera orbiting. Fully playable on mobile touch.',
    recommendedOrientation: 'landscape',
    vibes: ['competitive', 'puzzle'],
    sessionLength: '15+ min',
    addedAt: '2026-11-19',
    tags: ['3D Strategy', 'Chess', 'Gothic', 'AI Opponent'],
    controlsSummary: 'Click or tap pieces to inspect valid moves · Drag to orbit 3D sanctum camera',
    desktopControls: 'Left-click piece & target tile · Right-drag to orbit board · Scroll to zoom · H toggle HUD',
    mobileControls: 'Tap piece & highlighted square · Drag board to orbit · Pinch to zoom',
    description:
      'Command sculpted stone chessmen inside a candlelit Gothic cathedral with animated melee captures, stone shatter physics, multiple camera angles, and adaptive tactical AI.',
    thumbnails: makeThumbnailTriplet(wizardChess1, wizardChess2, wizardChess3),
    accentColor: '#c084fc',
    auraColor: 'rgba(192, 132, 252, 0.24)',
    year: '2026',
  },
  {
    id: 'numpuz-atelier-3d',
    title: 'Numpuz Atelier 3D',
    shortTitle: 'Numpuz Atelier 3D',
    path: './games/numpuz-atelier-3d/index.html',
    category: 'games',
    status: 'playable',
    featured: false,
    supportsMultiplayer: false,
    modeBadge: '3D Tabletop Puzzle',
    genre: 'Artisan 3D Sliding Number Puzzle',
    playerCount: 'Solo Speedrun',
    deviceFit: 'cross-platform',
    deviceNote:
      'Crisp single-tap and arrow-key sliding across both desktop monitors and mobile touchscreens.',
    recommendedOrientation: 'any',
    vibes: ['puzzle', 'competitive', 'chill'],
    sessionLength: '5-15 min',
    addedAt: '2026-11-18',
    tags: ['3D Puzzle', 'ASMR Audio', 'Speedrun', '3x3 to 8x8'],
    controlsSummary: 'Click or tap tiles to slide · Arrow Keys / WASD · Switch 3x3 to 8x8 grids & luxury materials',
    desktopControls: 'Click tiles or use Arrow Keys / WASD to slide · Toggle themes, 3D camera, hints & ASMR audio',
    mobileControls: 'Tap or swipe tiles directly on the artisan board with tactile wooden clack audio',
    description:
      'Tactile 3D wooden and artisan tabletop sliding number puzzle featuring realistic tile physics, procedural ASMR wood/stone audio, 8 luxury material themes, and speedrun grids from 3x3 up to 8x8.',
    thumbnails: makeThumbnailTriplet(numpuz1, numpuz2, numpuz3),
    accentColor: '#d97706',
    auraColor: 'rgba(217, 119, 6, 0.24)',
    year: '2026',
  },
  {
    id: 'pocket-world-terrarium',
    title: 'Pocket World: Terrarium',
    shortTitle: 'Pocket World',
    path: './games/pocket-world-terrarium/index.html',
    category: 'sandboxes',
    status: 'playable',
    featured: true,
    supportsMultiplayer: false,
    modeBadge: 'Cozy Sandbox',
    genre: '3D Miniature Planet Builder',
    playerCount: 'Solo Creative Sandbox',
    deviceFit: 'cross-platform',
    deviceNote:
      'Built for relaxed sculpting with mouse drag on desktop or direct finger taps on mobile and tablets.',
    recommendedOrientation: 'any',
    vibes: ['chill'],
    sessionLength: 'Open-Ended',
    addedAt: '2026-11-17',
    tags: ['Sandbox', '3D Diorama', 'Cozy', 'World Builder'],
    controlsSummary: 'Select biome tools from bottom tray · Click or tap tiles to sculpt your miniature planet',
    desktopControls: 'Left-click to place cottages, trees, boats & weather · Drag to spin globe · Scroll to zoom',
    mobileControls: 'Tap tool dock & tap globe to build · One-finger drag to rotate · Pinch to zoom',
    description:
      'Shape a living miniature faceted planet suspended inside a glass orb on a walnut stand. Grow villages, sail coastal boats, summon rainbows or snow, and enjoy a scenic orbital tour.',
    thumbnails: makeThumbnailTriplet(pocketWorld1, pocketWorld2, pocketWorld3),
    accentColor: '#34d399',
    auraColor: 'rgba(52, 211, 153, 0.22)',
    year: '2026',
  },
  {
    id: 'jelly-brain-3d',
    title: 'Brain Jelly 3D',
    shortTitle: 'Brain Jelly 3D',
    path: './games/jelly-brain-3d/index.html',
    category: 'toys',
    status: 'playable',
    featured: true,
    supportsMultiplayer: false,
    modeBadge: '3D Physics Toy',
    genre: 'Interactive 3D Soft-Body Sculpture',
    playerCount: 'Interactive Toy',
    deviceFit: 'cross-platform',
    deviceNote:
      'Immediate tactile satisfaction on both desktop mouse flicks and direct mobile touch poking.',
    recommendedOrientation: 'any',
    vibes: ['chill', 'quick-play'],
    sessionLength: '1-5 min',
    addedAt: '2026-11-16',
    tags: ['Soft-Body', 'WebGL2', '3D Physics', 'Tactile'],
    controlsSummary: 'Pull a fold, flick to throw, stroke to tickle, poke to tease · Drag table to orbit',
    desktopControls: 'Click & drag to pull, flick & tickle · Scroll while holding to twist · P poke · T toss · Z zap',
    mobileControls: 'Tap, poke, pull & flick directly on the jelly brain · Drag background to orbit',
    description:
      'A deeply expressive WebGL2 soft-body gummy brain specimen with real-time mood reactions, flavour shaders (Raspberry, Zombie Lime, Grape, Ghost Clear), firmness sliders, and satisfying spring wobble.',
    thumbnails: makeThumbnailTriplet(jellyBrain1, jellyBrain2, jellyBrain3),
    accentColor: '#f472b6',
    auraColor: 'rgba(244, 114, 182, 0.24)',
    year: '2026',
    sourceRepo: 'https://github.com/aldoprawiroa/Jelly-Brain-3D',
  },
  {
    id: 'jelly-punching-bag',
    title: 'Jelly Punching Bag',
    shortTitle: 'Jelly Punching Bag',
    path: './games/jelly-punching-bag/index.html',
    category: 'toys',
    status: 'playable',
    featured: false,
    supportsMultiplayer: false,
    modeBadge: 'Physics Toy',
    genre: 'Confectionery Soft-Body Heavy Bag',
    playerCount: 'Interactive Toy',
    deviceFit: 'cross-platform',
    deviceNote:
      'Instant stress-relief physics toy tuned for rapid cursor flicks and direct finger swipes.',
    recommendedOrientation: 'any',
    vibes: ['chill', 'quick-play'],
    sessionLength: '1-5 min',
    addedAt: '2026-11-15',
    tags: ['Soft-Body', 'Stress Toy', 'Physics', 'Gummy'],
    controlsSummary: 'Click or tap to jab · Hold to charge a power punch · Drag bag to swing · Space to jab/charge',
    desktopControls: 'Click to jab, hold for power punch · Drag bag to swing · Space / Enter to punch · Drag bg to orbit',
    mobileControls: 'Tap to jab, hold for heavy hits, or drag the gummy bag directly to swing and wobble',
    description:
      'A heavy punching bag made of 100% gummy candy. Deliver jabs and charged power punches with kilogram force telemetry, flavour swaps (Cherry, Blueberry, Lime, Cola), and tunable wobble damping.',
    thumbnails: makeThumbnailTriplet(jellyBag1, jellyBag2, jellyBag3),
    accentColor: '#fb7185',
    auraColor: 'rgba(251, 113, 133, 0.24)',
    year: '2026',
    sourceRepo: 'https://github.com/aldoprawiroa/Jelly-Punching-Bag',
  },
  {
    id: 'pixel-jet-patrol',
    title: 'Pixel Jet Patrol',
    shortTitle: 'Pixel Jet Patrol',
    path: './games/pixel-jet-patrol/index.html',
    category: 'games',
    status: 'playable',
    featured: false,
    supportsMultiplayer: false,
    modeBadge: 'Dithered Flight',
    genre: 'Low-Poly Pixel Flight Experience',
    playerCount: 'Solo Flight',
    deviceFit: 'pc-recommended',
    deviceNote:
      'Best experienced on PC for smooth mouse flight stick steering and widescreen horizon views. Fully playable on mobile touch.',
    recommendedOrientation: 'landscape',
    vibes: ['chill', 'quick-play'],
    sessionLength: '5-15 min',
    addedAt: '2026-11-14',
    tags: ['Pixel Art', '3D Flight', 'Dithered', 'Sunset'],
    controlsSummary: 'Mouse steer · Click barrel roll · Hold afterburner · Right-click/F missile · Space camera',
    desktopControls: 'Move mouse to steer · Left-click barrel roll · Hold for afterburner · F / Right-click missile · Space cam',
    mobileControls: 'Touch drag to bank across autumn lakes · Tap on-screen VIEW, ROLL, A/B & FIRE deck buttons',
    description:
      'Soar over sunlit autumn lakes in a stylized low-poly dithered jet patrol. Pull barrel rolls, ignite twin afterburners, launch heat-seeking missiles, and switch seamlessly between chase, cockpit, and top-down cams.',
    thumbnails: makeThumbnailTriplet(pixelJet1, pixelJet2, pixelJet3),
    accentColor: '#22d3ee',
    auraColor: 'rgba(34, 211, 238, 0.22)',
    year: '2026',
    sourceRepo: 'https://github.com/aldoprawiroa/Pixel-Jet-Patrol',
  },
  {
    id: 'pulsebound',
    title: 'Pulsebound',
    shortTitle: 'Pulsebound',
    path: './games/pulsebound/index.html',
    category: 'games',
    status: 'playable',
    featured: false,
    supportsMultiplayer: false,
    modeBadge: 'Precision Runner',
    genre: 'Timing-Based Endless Runner',
    playerCount: 'Solo Arcade',
    deviceFit: 'mobile-first',
    deviceNote:
      'Built for snappy mobile sessions and fast desktop bursts in 1-5 minute runs.',
    recommendedOrientation: 'landscape',
    vibes: ['competitive', 'quick-play'],
    sessionLength: '1-5 min',
    addedAt: '2026-11-13',
    tags: ['Precision', 'Runner', 'Timing', 'Skyline'],
    controlsSummary: 'Hold Space / W / Up / Click / Touch to charge jump · Release to commit · Hit amber zones',
    desktopControls: 'Hold Space, W, Up Arrow, or Left-Click to charge jump · Release to leap · P / Esc pause',
    mobileControls: 'Press and hold anywhere to charge jump arc · Release cleanly to land in Perfect Zones',
    description:
      'Hold, release, and land perfectly. Guide an auto-running cube across a futuristic neon skyline by charging each deterministic jump, clearing spikes, and chaining amber Perfect Landing combos.',
    thumbnails: makeThumbnailTriplet(pulsebound1, pulsebound2, pulsebound3),
    accentColor: '#a78bfa',
    auraColor: 'rgba(167, 139, 250, 0.24)',
    year: '2026',
    sourceRepo: 'https://github.com/aldoprawiroa/Pulsebound',
  },
  {
    id: 'mono-serpent',
    title: 'Mono Serpent',
    shortTitle: 'Mono Serpent',
    path: './games/mono-serpent/index.html',
    category: 'games',
    status: 'playable',
    featured: false,
    supportsMultiplayer: false,
    modeBadge: 'LCD Classic',
    genre: 'Monochrome Pocket LCD Snake',
    playerCount: 'Solo Arcade',
    deviceFit: 'mobile-first',
    deviceNote:
      'Pocket-friendly swipe and D-pad controls make it ideal on phones while staying razor-sharp on desktop keys.',
    recommendedOrientation: 'any',
    vibes: ['quick-play', 'competitive'],
    sessionLength: '1-5 min',
    addedAt: '2026-11-12',
    tags: ['Minimalist', 'Monochrome', 'Retro LCD', 'Snake'],
    controlsSummary: 'Arrow Keys / WASD to steer · Enter start · Space / P pause · Swipe or D-pad on mobile',
    desktopControls: 'WASD or Arrow Keys for buffered turns · Enter to start · Space or P to pause',
    mobileControls: 'Swipe across the LCD screen or tap the built-in tactile pocket D-pad below',
    description:
      'A pocket-sized tribute to classic monochrome LCD Snake with wrap-around edges, Endless and Obstacle arenas (Twin Gates, Slalom, Crossing), bonus pickups, and selectable Sage, Moss, Gray, and Amber LCD tints.',
    thumbnails: makeThumbnailTriplet(monoSerpent1, monoSerpent2, monoSerpent3),
    accentColor: '#a3e635',
    auraColor: 'rgba(163, 230, 53, 0.20)',
    year: '2026',
    sourceRepo: 'https://github.com/aldoprawiroa/Mono-Serpent',
  },
  {
    id: 'flappy-steampunk',
    title: 'Clockwork Flight',
    shortTitle: 'Clockwork Flight',
    path: './games/flappy-steampunk/index.html',
    category: 'games',
    status: 'playable',
    featured: false,
    supportsMultiplayer: false,
    modeBadge: 'Steampunk Arcade',
    genre: 'Brass & Steam Contraption Flyer',
    playerCount: 'Solo Arcade',
    deviceFit: 'mobile-first',
    deviceNote:
      'Pure one-tap arcade rhythm crafted for instant portrait or landscape mobile play and desktop clicks.',
    recommendedOrientation: 'any',
    vibes: ['quick-play', 'competitive'],
    sessionLength: '1-5 min',
    addedAt: '2026-11-11',
    tags: ['Steampunk', 'Arcade', 'Brass', 'One-Button'],
    controlsSummary: 'Space / W / Up / Click / Tap to flap · P / Esc pause · S stats · M mute',
    desktopControls: 'Space, W, Up Arrow, or Left-Click to flap · P / Esc to pause · S for run stats · M mute',
    mobileControls: 'Tap anywhere on screen for crisp steam-powered flaps with on-screen pause control',
    description:
      'Pilot an animated clockwork mechanical bird across a parallax Victorian airship skyline and riveted brass pipes. Built with responsive HTML5 Canvas, procedural steam/spark effects, and persistent best ranks.',
    thumbnails: makeThumbnailTriplet(flappySteampunk1, flappySteampunk2, flappySteampunk3),
    accentColor: '#d97706',
    auraColor: 'rgba(217, 119, 6, 0.24)',
    year: '2026',
    sourceRepo: 'https://github.com/aldoprawiroa/FlappyBird-SteamPunk',
  },
  {
    id: 'touge-drift',
    title: 'Touge Drift: Tandem Pass',
    shortTitle: 'Touge Drift',
    path: './games/touge-drift/index.html',
    category: 'games',
    status: 'coming-soon',
    featured: false,
    supportsMultiplayer: true,
    modeBadge: 'Blueprint',
    genre: '3D Tandem Mountain Drift',
    playerCount: 'Up to 4 Players',
    deviceFit: 'pc-recommended',
    deviceNote: 'Planned for wide-screen PC tandem rooms with mobile touch support.',
    recommendedOrientation: 'landscape',
    vibes: ['party', 'competitive'],
    sessionLength: '5-15 min',
    addedAt: '2026-12-01',
    tags: ['3D Drift', 'Blueprint', 'Multiplayer'],
    controlsSummary: 'In active prototyping: midnight mountain hairpins & tandem drift telemetry',
    desktopControls: 'Keyboard & gamepad steering with handbrake clutch kick',
    mobileControls: 'Responsive thumb steering & drift trigger',
    description:
      'Prototype notebook for a wet-asphalt tandem mountain pass featuring proximity drift scoring and synchronized room-code lobbies.',
    thumbnails: [],
    accentColor: '#fb923c',
    auraColor: 'rgba(251, 146, 60, 0.16)',
    year: 'Next',
  },
  {
    id: 'sky-corsairs',
    title: 'Sky Corsairs: Clockwork Isles',
    shortTitle: 'Sky Corsairs',
    path: './games/sky-corsairs/index.html',
    category: 'games',
    status: 'coming-soon',
    featured: false,
    supportsMultiplayer: true,
    modeBadge: 'Blueprint',
    genre: 'Aerial Biplane Dogfighter',
    playerCount: '2-6 Players',
    deviceFit: 'cross-platform',
    deviceNote: 'Planned for cross-platform room lobbies across desktop and mobile.',
    recommendedOrientation: 'landscape',
    vibes: ['party', 'couple', 'competitive'],
    sessionLength: '5-15 min',
    addedAt: '2026-12-02',
    tags: ['Aerial', 'Blueprint', 'Multiplayer'],
    controlsSummary: 'In active prototyping: floating cloud archipelago & wind-stream physics',
    desktopControls: 'Pitch, roll & boost through floating cloud canyons',
    mobileControls: 'Virtual flight stick & boost pedal',
    description:
      'Early architectural study for stylized sky-island dogfights built around updraft thermals, grappling hooks, and casual friend lobbies.',
    thumbnails: [],
    accentColor: '#38bdf8',
    auraColor: 'rgba(56, 189, 248, 0.16)',
    year: 'Next',
  },
];

export const EXPERIENCES: ExperienceEntry[] = RAW_EXPERIENCES.map((item) => ({
  ...item,
  coverImage: item.thumbnails[0],
}));

// Backward-compatible aliases so existing imports continue working seamlessly
export type GameEntry = ExperienceEntry;
export const GAMES = EXPERIENCES;
