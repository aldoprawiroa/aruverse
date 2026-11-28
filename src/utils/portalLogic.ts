import type { ExperienceCategory, ExperienceEntry } from '../data/experiences';

export type PortalStage = 'welcome' | 'hub' | 'in-game';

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
  multiplayerOnly: boolean;
  searchQuery: string;
}

export interface CatalogCounts {
  all: number;
  games: number;
  simulations: number;
  toys: number;
  sandboxes: number;
  multiplayer: number;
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
 * Builds the iframe src URL for an experience, forwarding ?room=XXXX when present.
 */
export function buildGameIframeSrc(gamePath: string, roomCode?: string | null): string {
  const cleanRoom = sanitizeRoomCode(roomCode);
  if (!cleanRoom) {
    return gamePath;
  }
  const separator = gamePath.includes('?') ? '&' : '?';
  return `${gamePath}${separator}room=${encodeURIComponent(cleanRoom)}`;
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
 * Filters playable experiences by category, multiplayer toggle, and live search query
 * across title, shortTitle, genre, category, modeBadge, description, and tags.
 */
export function filterExperiences(
  items: ExperienceEntry[],
  criteria: FilterCriteria
): ExperienceEntry[] {
  const query = criteria.searchQuery.trim().toLowerCase();

  return items.filter((item) => {
    if (item.status !== 'playable') return false;
    if (criteria.category !== 'all' && item.category !== criteria.category) return false;
    if (criteria.multiplayerOnly && item.supportsMultiplayer !== true) return false;

    if (query.length > 0) {
      const haystack = [
        item.title,
        item.shortTitle,
        item.genre,
        item.category,
        item.modeBadge,
        item.description,
        ...item.tags,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });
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
