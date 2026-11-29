import type { ExperienceEntry } from '../data/experiences';
import {
  getFavoriteIds as getLegacyFavorites,
  getRecentlyPlayed as getLegacyRecent,
  prependUniqueId,
  toggleUniqueId,
} from './userLibrary';

export const PROFILE_STORAGE_KEY = 'aruverse_profile_v1';
export const PLAYER_NAME_SYNC_KEY = 'aruverse_player_name';
export const NAME_PROMPT_SESSION_KEY = 'aruverse_name_prompt_dismissed_session';
const MAX_RECENT_ITEMS = 20;
const MAX_HISTORY_ITEMS = 50;

export const AVATAR_COLORS = [
  { id: 'sky', label: 'Cyan Sky', value: '#38bdf8' },
  { id: 'amber', label: 'Solar Amber', value: '#f59e0b' },
  { id: 'emerald', label: 'Terrarium Mint', value: '#34d399' },
  { id: 'rose', label: 'Apex Crimson', value: '#fb7185' },
  { id: 'violet', label: 'Arcane Violet', value: '#c084fc' },
  { id: 'silver', label: 'Obsidian Silver', value: '#e4e4e7' },
] as const;

export interface PlayStatEntry {
  plays: number;
  totalSeconds: number;
  bestSessionSeconds: number;
  lastPlayedAt: string;
}

export interface PlayHistoryItem {
  id: string;
  gameId: string;
  startedAt: string;
  durationSeconds: number;
}

export interface UserSettings {
  soundEnabled: boolean;
  spotlightAutoRotate: boolean;
  thumbnailSlideshow: boolean;
  landscapeWarningEnabled: boolean;
}

export interface UserProfile {
  playerName: string;
  hideNamePromptPermanently: boolean;
  avatarColor: string;
  favorites: string[];
  recentlyPlayed: string[];
  playStats: Record<string, PlayStatEntry>;
  playHistory: PlayHistoryItem[];
  settings: UserSettings;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  soundEnabled: true,
  spotlightAutoRotate: true,
  thumbnailSlideshow: true,
  landscapeWarningEnabled: true,
};

export function createDefaultUserProfile(): UserProfile {
  return {
    playerName: '',
    hideNamePromptPermanently: false,
    avatarColor: AVATAR_COLORS[0].value,
    favorites: [],
    recentlyPlayed: [],
    playStats: {},
    playHistory: [],
    settings: { ...DEFAULT_USER_SETTINGS },
  };
}

/**
 * Cleans and caps a player display name (trimmed, max 20 chars).
 */
export function sanitizePlayerName(raw: string): string {
  return raw.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 20);
}

/**
 * Syncs the default player name to localStorage under 'aruverse_player_name'
 * so same-origin embedded games can read it immediately.
 */
export function syncSharedPlayerName(playerName: string): void {
  if (typeof window === 'undefined') return;
  try {
    const clean = sanitizePlayerName(playerName);
    if (clean) {
      window.localStorage.setItem(PLAYER_NAME_SYNC_KEY, clean);
    } else {
      window.localStorage.removeItem(PLAYER_NAME_SYNC_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

/**
 * Pure helper: determines whether the default player name prompt should appear on Hub entry.
 * Shows only when no default player name is saved, permanent opt-out is off, and the prompt
 * has not already been dismissed during the current browser session.
 */
export function shouldShowWelcomeNamePrompt(
  profile: Pick<UserProfile, 'playerName' | 'hideNamePromptPermanently'>,
  dismissedThisSession: boolean
): boolean {
  const hasName = sanitizePlayerName(profile.playerName).length > 0;
  return !hasName && !profile.hideNamePromptPermanently && !dismissedThisSession;
}

export function isNamePromptDismissedThisSession(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(NAME_PROMPT_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markNamePromptDismissedThisSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(NAME_PROMPT_SESSION_KEY, '1');
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function loadUserProfile(): UserProfile {
  const fallback = createDefaultUserProfile();
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) {
      // Gracefully migrate any earlier v2 favorites/recent/sound keys
      const legacyFavs = getLegacyFavorites();
      const legacyRecent = getLegacyRecent();
      let legacySound = true;
      try {
        const storedSound = window.localStorage.getItem('aruverse_sound_enabled');
        if (storedSound === 'false') legacySound = false;
      } catch {
        // Ignore
      }
      const migrated: UserProfile = {
        ...fallback,
        favorites: legacyFavs,
        recentlyPlayed: legacyRecent.slice(0, MAX_RECENT_ITEMS),
        settings: {
          ...DEFAULT_USER_SETTINGS,
          soundEnabled: legacySound,
        },
      };
      return migrated;
    }

    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    const cleanName = sanitizePlayerName(typeof parsed.playerName === 'string' ? parsed.playerName : '');
    const profile: UserProfile = {
      playerName: cleanName,
      hideNamePromptPermanently: Boolean(parsed.hideNamePromptPermanently),
      avatarColor:
        typeof parsed.avatarColor === 'string' && parsed.avatarColor.startsWith('#')
          ? parsed.avatarColor
          : fallback.avatarColor,
      favorites: Array.isArray(parsed.favorites)
        ? parsed.favorites.filter((id): id is string => typeof id === 'string')
        : [],
      recentlyPlayed: Array.isArray(parsed.recentlyPlayed)
        ? parsed.recentlyPlayed.filter((id): id is string => typeof id === 'string').slice(0, MAX_RECENT_ITEMS)
        : [],
      playStats:
        parsed.playStats && typeof parsed.playStats === 'object' ? parsed.playStats : {},
      playHistory: Array.isArray(parsed.playHistory)
        ? parsed.playHistory.slice(0, MAX_HISTORY_ITEMS)
        : [],
      settings: {
        soundEnabled:
          typeof parsed.settings?.soundEnabled === 'boolean'
            ? parsed.settings.soundEnabled
            : DEFAULT_USER_SETTINGS.soundEnabled,
        spotlightAutoRotate:
          typeof parsed.settings?.spotlightAutoRotate === 'boolean'
            ? parsed.settings.spotlightAutoRotate
            : DEFAULT_USER_SETTINGS.spotlightAutoRotate,
        thumbnailSlideshow:
          typeof parsed.settings?.thumbnailSlideshow === 'boolean'
            ? parsed.settings.thumbnailSlideshow
            : DEFAULT_USER_SETTINGS.thumbnailSlideshow,
        landscapeWarningEnabled:
          typeof parsed.settings?.landscapeWarningEnabled === 'boolean'
            ? parsed.settings.landscapeWarningEnabled
            : DEFAULT_USER_SETTINGS.landscapeWarningEnabled,
      },
    };
    syncSharedPlayerName(profile.playerName);
    return profile;
  } catch {
    return fallback;
  }
}

export function saveUserProfile(profile: UserProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    syncSharedPlayerName(profile.playerName);
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

/**
 * Pure helper: toggles a favorite ID in a UserProfile immutably.
 */
export function toggleFavoriteInProfile(profile: UserProfile, gameId: string): UserProfile {
  return {
    ...profile,
    favorites: toggleUniqueId(profile.favorites, gameId),
  };
}

/**
 * Pure helper: records a completed gameplay session into playStats, playHistory, and recentlyPlayed.
 */
export function recordSessionInProfile(
  profile: UserProfile,
  gameId: string,
  durationSeconds: number,
  startedAtIso: string = new Date().toISOString()
): UserProfile {
  const safeDuration = Math.max(1, Math.round(durationSeconds));
  const prev = profile.playStats[gameId];
  const nextStat: PlayStatEntry = {
    plays: (prev?.plays ?? 0) + 1,
    totalSeconds: (prev?.totalSeconds ?? 0) + safeDuration,
    bestSessionSeconds: Math.max(prev?.bestSessionSeconds ?? 0, safeDuration),
    lastPlayedAt: startedAtIso,
  };

  const sessionEntry: PlayHistoryItem = {
    id: `${gameId}-${startedAtIso}-${Math.random().toString(36).slice(2, 6)}`,
    gameId,
    startedAt: startedAtIso,
    durationSeconds: safeDuration,
  };

  return {
    ...profile,
    recentlyPlayed: prependUniqueId(profile.recentlyPlayed, gameId, MAX_RECENT_ITEMS),
    playStats: {
      ...profile.playStats,
      [gameId]: nextStat,
    },
    playHistory: [sessionEntry, ...profile.playHistory].slice(0, MAX_HISTORY_ITEMS),
  };
}

/**
 * Pure helper: clears only playStats, playHistory, and recentlyPlayed while keeping name, favorites & settings.
 */
export function clearProfileStatsAndHistory(profile: UserProfile): UserProfile {
  return {
    ...profile,
    recentlyPlayed: [],
    playStats: {},
    playHistory: [],
  };
}

export function getTotalPlays(playStats: Record<string, PlayStatEntry>): number {
  return Object.values(playStats).reduce((sum, stat) => sum + stat.plays, 0);
}

export function getTotalPlaySeconds(playStats: Record<string, PlayStatEntry>): number {
  return Object.values(playStats).reduce((sum, stat) => sum + stat.totalSeconds, 0);
}

export function getWorldsExploredCount(
  playStats: Record<string, PlayStatEntry>,
  playableIds: string[]
): number {
  const validSet = new Set(playableIds);
  return Object.entries(playStats).filter(([id, stat]) => validSet.has(id) && stat.plays > 0).length;
}

export interface RankedPlayItem {
  item: ExperienceEntry;
  stat: PlayStatEntry;
}

export function getMostPlayed(
  playStats: Record<string, PlayStatEntry>,
  items: ExperienceEntry[],
  limit = 6
): RankedPlayItem[] {
  const byId = new Map(items.filter((i) => i.status === 'playable').map((i) => [i.id, i]));
  const ranked: RankedPlayItem[] = [];
  for (const [id, stat] of Object.entries(playStats)) {
    const item = byId.get(id);
    if (item && stat.plays > 0) {
      ranked.push({ item, stat });
    }
  }
  return ranked
    .sort((a, b) => {
      if (b.stat.plays !== a.stat.plays) return b.stat.plays - a.stat.plays;
      return b.stat.totalSeconds - a.stat.totalSeconds;
    })
    .slice(0, limit);
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s}s`;
  const mins = Math.floor(s / 60);
  const remSec = s % 60;
  if (mins < 60) {
    return remSec > 0 ? `${mins}m ${remSec}s` : `${mins}m`;
  }
  const hrs = Math.floor(mins / 60);
  const remMin = mins % 60;
  return remMin > 0 ? `${hrs}h ${remMin}m` : `${hrs}h`;
}

export function formatRelativeTime(isoDate: string, nowMs: number = Date.now()): string {
  const ts = Date.parse(isoDate);
  if (Number.isNaN(ts)) return 'Recently';
  const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000));
  if (diffSec < 45) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
