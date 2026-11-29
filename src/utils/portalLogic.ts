import type {
  DeviceFit,
  ExperienceCategory,
  ExperienceEntry,
  ExperienceVibe,
} from '../data/experiences';
import { sanitizePlayerName, type UserSettings } from './userProfile';

export type PortalStage = 'welcome' | 'hub' | 'in-game';
export type HubMode = 'discover' | 'library';
export type SortOption = 'featured' | 'newest' | 'az';

export interface DeepLinkResult {
  initialStage: PortalStage;
  selectedGame: ExperienceEntry | null;
  roomCode: string | null;
  isDirectRoomInvite: boolean;
}

export interface PortalRoomUpdateMessage {
  type: 'PORTAL_ROOM_UPDATE';
  gameId?: string;
  roomCode?: string | null;
}

export interface FilterCriteria {
  category: 'all' | ExperienceCategory;
  vibes: ExperienceVibe[];
  deviceFit: 'all' | DeviceFit;
  multiplayerOnly: boolean;
  favoritesOnly: boolean;
  favoriteIds: string[];
  searchQuery: string;
  sortBy: SortOption;
}

export const DEFAULT_FILTER_CRITERIA: Omit<FilterCriteria, 'favoriteIds'> = {
  category: 'all',
  vibes: [],
  deviceFit: 'all',
  multiplayerOnly: false,
  favoritesOnly: false,
  searchQuery: '',
  sortBy: 'featured',
};

export interface CatalogCounts {
  all: number;
  games: number;
  simulations: number;
  toys: number;
  sandboxes: number;
  multiplayer: number;
}

export interface DiscoveryShelf {
  id: string;
  title: string;
  subtitle: string;
  items: ExperienceEntry[];
  viewAllFilter?: Partial<Omit<FilterCriteria, 'favoriteIds'>>;
}

/**
 * Sanitizes a multiplayer room code to uppercase alphanumeric characters (max 12 chars).
 */
export function sanitizeRoomCode(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 12);
  return cleaned.length > 0 ? cleaned : null;
}

/**
 * Parses URL search parameters (?game=mont-blanc&room=7K4Q&autostart=1 or ?exp=observatorium-tata-surya)
 * and resolves the initial stage, target playable experience, and room code.
 */
export function parsePortalDeepLink(search: string, items: ExperienceEntry[]): DeepLinkResult {
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  const rawId =
    params.get('game')?.trim().toLowerCase() ||
    params.get('exp')?.trim().toLowerCase() ||
    null;
  const rawRoomCode = sanitizeRoomCode(params.get('room'));
  const autostart = params.get('autostart') === '1' || params.get('autostart') === 'true';

  if (rawId) {
    const matched = items.find((g) => g.id.toLowerCase() === rawId && g.status === 'playable') || null;
    if (matched) {
      const directLaunch = params.get('launch') === '1';
      const supportsMulti = matched.supportsMultiplayer === true;
      const effectiveRoom = supportsMulti ? rawRoomCode : null;
      return {
        initialStage: directLaunch ? 'in-game' : 'hub',
        selectedGame: matched,
        roomCode: effectiveRoom,
        isDirectRoomInvite: Boolean(effectiveRoom),
      };
    }
  }

  if (autostart) {
    return {
      initialStage: 'hub',
      selectedGame: null,
      roomCode: rawRoomCode,
      isDirectRoomInvite: false,
    };
  }

  return {
    initialStage: 'welcome',
    selectedGame: null,
    roomCode: rawRoomCode,
    isDirectRoomInvite: false,
  };
}

/**
 * Builds the iframe src URL for an experience, forwarding ?room=XXXX and ?player=NAME when present.
 */
export function buildGameIframeSrc(
  gamePath: string,
  roomCode?: string | null,
  playerName?: string | null
): string {
  const cleanRoom = sanitizeRoomCode(roomCode);
  const cleanPlayer = playerName ? sanitizePlayerName(playerName) : '';
  const queryParts: string[] = [];

  if (cleanRoom) {
    queryParts.push(`room=${encodeURIComponent(cleanRoom)}`);
  }
  if (cleanPlayer) {
    queryParts.push(`player=${encodeURIComponent(cleanPlayer)}`);
  }

  if (queryParts.length === 0) {
    return gamePath;
  }

  const separator = gamePath.includes('?') ? '&' : '?';
  return `${gamePath}${separator}${queryParts.join('&')}`;
}

/**
 * Determines whether to intercept a mobile launch with the Landscape Orientation Warning popup.
 */
export function shouldShowLandscapeWarning(
  item: Pick<ExperienceEntry, 'recommendedOrientation'>,
  settings: Pick<UserSettings, 'landscapeWarningEnabled'>,
  viewportWidth: number,
  viewportHeight: number,
  isCoarsePointer: boolean
): boolean {
  if (item.recommendedOrientation !== 'landscape') return false;
  if (!settings.landscapeWarningEnabled) return false;
  const isPortrait = viewportHeight > viewportWidth;
  const isMobileLike = isCoarsePointer || viewportWidth < 900;
  return isPortrait && isMobileLike;
}

/**
 * Computes a deterministic phase stagger (in ms) from an item's ID so thumbnail slideshows
 * across cards never transition in unison.
 */
export function getDeterministicStaggerMs(id: string, maxOffsetMs = 3600): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return hash % Math.max(1, maxOffsetMs);
}

/**
 * Builds a shareable invite link to the portal for a specific experience and optional room code.
 */
export function buildInviteUrl(baseUrl: string, gameId: string, roomCode?: string | null): string {
  const cleanRoom = sanitizeRoomCode(roomCode);
  try {
    const url = new URL(baseUrl);
    url.search = '';
    url.searchParams.set('game', gameId);
    if (cleanRoom) {
      url.searchParams.set('room', cleanRoom);
    }
    return url.toString();
  } catch {
    const query = cleanRoom
      ? `?game=${encodeURIComponent(gameId)}&room=${encodeURIComponent(cleanRoom)}`
      : `?game=${encodeURIComponent(gameId)}`;
    return `${baseUrl.split('?')[0]}${query}`;
  }
}

/**
 * Detects if fetched HTML from ./games/<id>/index.html is actually Vite's SPA root index.html fallback
 * rather than a mounted external game build.
 */
export function isSpaFallbackHtml(htmlText: string): boolean {
  if (!htmlText) return true;
  return (
    htmlText.includes('<!-- ARCADE_PORTAL_ROOT -->') ||
    htmlText.includes('<!-- ARUVERSE_PORTAL_ROOT -->') ||
    htmlText.includes('/src/main.tsx')
  );
}

/**
 * Validates and extracts a room code from a window postMessage payload:
 * { type: 'PORTAL_ROOM_UPDATE', gameId, roomCode }
 * Returns undefined if the message is unrelated, or the sanitized roomCode (string | null) if matched.
 */
export function parsePortalRoomUpdateMessage(
  data: unknown,
  activeGameId: string
): string | null | undefined {
  if (!data || typeof data !== 'object') return undefined;
  const payload = data as Record<string, unknown>;
  if (payload.type !== 'PORTAL_ROOM_UPDATE') return undefined;
  if (
    typeof payload.gameId === 'string' &&
    payload.gameId.trim() !== '' &&
    payload.gameId.trim().toLowerCase() !== activeGameId.toLowerCase()
  ) {
    return undefined;
  }
  const rawRoom = typeof payload.roomCode === 'string' ? payload.roomCode : null;
  return sanitizeRoomCode(rawRoom);
}

/**
 * Computes live playable counts across all categories and multiplayer titles.
 */
export function getCatalogCounts(items: ExperienceEntry[]): CatalogCounts {
  const playable = items.filter((item) => item.status === 'playable');
  return {
    all: playable.length,
    games: playable.filter((i) => i.category === 'games').length,
    simulations: playable.filter((i) => i.category === 'simulations').length,
    toys: playable.filter((i) => i.category === 'toys').length,
    sandboxes: playable.filter((i) => i.category === 'sandboxes').length,
    multiplayer: playable.filter((i) => i.supportsMultiplayer === true).length,
  };
}

/**
 * Counts how many non-default filter facets are currently active.
 */
export function countActiveFilters(criteria: Omit<FilterCriteria, 'favoriteIds'>): number {
  let count = 0;
  if (criteria.category !== 'all') count += 1;
  count += criteria.vibes.length;
  if (criteria.deviceFit !== 'all') count += 1;
  if (criteria.multiplayerOnly) count += 1;
  if (criteria.favoritesOnly) count += 1;
  if (criteria.searchQuery.trim().length > 0) count += 1;
  return count;
}

/**
 * Filters and sorts playable experiences across category, multi-select vibes,
 * deviceFit, multiplayerOnly, favoritesOnly, and live search query.
 */
export function filterExperiences(
  items: ExperienceEntry[],
  criteria: FilterCriteria
): ExperienceEntry[] {
  const query = criteria.searchQuery.trim().toLowerCase();
  const favSet = new Set(criteria.favoriteIds);

  const matched = items.filter((item) => {
    if (item.status !== 'playable') return false;
    if (criteria.category !== 'all' && item.category !== criteria.category) return false;
    if (criteria.deviceFit !== 'all' && item.deviceFit !== criteria.deviceFit) return false;
    if (criteria.multiplayerOnly && item.supportsMultiplayer !== true) return false;
    if (criteria.favoritesOnly && !favSet.has(item.id)) return false;
    if (criteria.vibes.length > 0 && !criteria.vibes.every((v) => item.vibes.includes(v))) {
      return false;
    }

    if (query.length > 0) {
      const haystack = [
        item.title,
        item.shortTitle,
        item.genre,
        item.category,
        item.modeBadge,
        item.description,
        item.deviceNote,
        item.sessionLength,
        ...item.vibes,
        ...item.tags,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });

  if (criteria.sortBy === 'az') {
    return [...matched].sort((a, b) => a.title.localeCompare(b.title));
  }

  if (criteria.sortBy === 'newest') {
    return [...matched].sort((a, b) => b.addedAt.localeCompare(a.addedAt));
  }

  // Default 'featured': featured exhibits first while preserving curated catalog order
  return [...matched].sort((a, b) => {
    const aFeat = a.featured ? 0 : 1;
    const bFeat = b.featured ? 0 : 1;
    return aFeat - bFeat;
  });
}

function getPocketSortRank(deviceFit: DeviceFit): number {
  if (deviceFit === 'mobile-first') return 0;
  if (deviceFit === 'cross-platform') return 1;
  return 2;
}

/**
 * Builds curated horizontal discovery shelves for Discover mode in priority order,
 * omitting any empty shelves (such as Recently Played or Saved Favorites when none exist).
 */
export function buildDiscoveryShelves(
  items: ExperienceEntry[],
  recentIds: string[],
  favoriteIds: string[]
): DiscoveryShelf[] {
  const playable = items.filter((e) => e.status === 'playable');
  const byId = new Map(playable.map((e) => [e.id, e]));

  const recentItems = recentIds
    .map((id) => byId.get(id))
    .filter((entry): entry is ExperienceEntry => Boolean(entry));

  const favoriteItems = favoriteIds
    .map((id) => byId.get(id))
    .filter((entry): entry is ExperienceEntry => Boolean(entry));

  const partyItems = playable.filter(
    (e) => e.supportsMultiplayer === true || e.vibes.includes('party')
  );
  const coupleItems = playable.filter((e) => e.vibes.includes('couple'));
  const competitiveItems = playable.filter((e) => e.vibes.includes('competitive'));
  const chillItems = playable.filter(
    (e) =>
      e.vibes.includes('chill') ||
      e.category === 'simulations' ||
      e.category === 'sandboxes' ||
      e.category === 'toys'
  );
  const bestOnPcItems = playable.filter((e) => e.deviceFit === 'pc-recommended');
  const pocketQuickItems = playable
    .filter((e) => e.deviceFit === 'mobile-first' || e.vibes.includes('quick-play'))
    .sort((a, b) => getPocketSortRank(a.deviceFit) - getPocketSortRank(b.deviceFit));

  const candidates: DiscoveryShelf[] = [
    {
      id: 'recently-played',
      title: 'Recently Played',
      subtitle: 'Jump straight back into your latest sessions',
      items: recentItems,
    },
    {
      id: 'saved-favorites',
      title: 'Saved Favorites',
      subtitle: 'Your bookmarked worlds ready to launch anytime',
      items: favoriteItems,
      viewAllFilter: { favoritesOnly: true },
    },
    {
      id: 'party-multiplayer',
      title: 'Play Together (2-6P)',
      subtitle: 'Live room-code lobbies for duo co-op, tabletop duels, racing, and survival',
      items: partyItems,
      viewAllFilter: { multiplayerOnly: true },
    },
    {
      id: 'couple-duo',
      title: 'Couple & Duo Friendly',
      subtitle: 'Co-op adventures, blind sketch duels, mind-reading dials, and 2-player rivalries',
      items: coupleItems,
      viewAllFilter: { vibes: ['couple'] },
    },
    {
      id: 'competitive',
      title: 'Competitive & High-Score',
      subtitle: 'Skill-based speedruns, tactical rivalries, and arcade score chases',
      items: competitiveItems,
      viewAllFilter: { vibes: ['competitive'] },
    },
    {
      id: 'chill-labs',
      title: 'Chill, Cozy & Interactive Labs',
      subtitle: 'Unwind with 3D simulations, miniature sandboxes, and tactile soft-body toys',
      items: chillItems,
      viewAllFilter: { vibes: ['chill'] },
    },
    {
      id: 'best-on-pc',
      title: 'Best on PC (Playable on Mobile)',
      subtitle: 'Wide-screen 3D shaders and precision controls, still fully playable on phones',
      items: bestOnPcItems,
      viewAllFilter: { deviceFit: 'pc-recommended' },
    },
    {
      id: 'pocket-quick-play',
      title: 'Pocket & Quick Play',
      subtitle: 'Instant 1-5 minute bursts for fast breaks',
      items: pocketQuickItems,
      viewAllFilter: { vibes: ['quick-play'] },
    },
  ];

  return candidates.filter((shelf) => shelf.items.length > 0);
}

/**
 * Copies text to clipboard using navigator.clipboard with a hidden textarea execCommand fallback
 * for mobile browsers and sandboxed iframes.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy execCommand copy
    }
  }
  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
