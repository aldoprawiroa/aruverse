const RECENT_STORAGE_KEY = 'aruverse_recent_v1';
const FAVORITES_STORAGE_KEY = 'aruverse_favorites_v1';
const MAX_RECENT_ITEMS = 12;

function readStringArray(key: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
  } catch {
    return [];
  }
}

function writeStringArray(key: string, values: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(values));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

/**
 * Pure helper: prepends an ID, removes duplicates, and caps length to maxItems.
 */
export function prependUniqueId(list: string[], id: string, maxItems = MAX_RECENT_ITEMS): string[] {
  const cleaned = id.trim();
  if (!cleaned) return list.slice(0, maxItems);
  return [cleaned, ...list.filter((entry) => entry !== cleaned)].slice(0, maxItems);
}

/**
 * Pure helper: toggles membership of an ID inside a list (adds at front if absent, removes if present).
 */
export function toggleUniqueId(list: string[], id: string): string[] {
  const cleaned = id.trim();
  if (!cleaned) return list;
  if (list.includes(cleaned)) {
    return list.filter((entry) => entry !== cleaned);
  }
  return [cleaned, ...list];
}

export function getRecentlyPlayed(): string[] {
  return readStringArray(RECENT_STORAGE_KEY).slice(0, MAX_RECENT_ITEMS);
}

export function recordRecentlyPlayed(id: string): string[] {
  const next = prependUniqueId(getRecentlyPlayed(), id, MAX_RECENT_ITEMS);
  writeStringArray(RECENT_STORAGE_KEY, next);
  return next;
}

export function getFavoriteIds(): string[] {
  return readStringArray(FAVORITES_STORAGE_KEY);
}

export function toggleFavoriteId(id: string): string[] {
  const next = toggleUniqueId(getFavoriteIds(), id);
  writeStringArray(FAVORITES_STORAGE_KEY, next);
  return next;
}

export function isFavoriteId(id: string, currentFavorites?: string[]): boolean {
  const list = currentFavorites ?? getFavoriteIds();
  return list.includes(id);
}
