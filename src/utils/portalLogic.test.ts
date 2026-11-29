import test from 'node:test';
import assert from 'node:assert/strict';
import { EXPERIENCES } from '../data/experiences';
import {
  DEFAULT_FILTER_CRITERIA,
  sanitizeRoomCode,
  parsePortalDeepLink,
  buildGameIframeSrc,
  buildInviteUrl,
  isSpaFallbackHtml,
  parsePortalRoomUpdateMessage,
  getCatalogCounts,
  filterExperiences,
  countActiveFilters,
  buildDiscoveryShelves,
  shouldShowLandscapeWarning,
  getDeterministicStaggerMs,
} from './portalLogic';
import { prependUniqueId, toggleUniqueId } from './userLibrary';
import {
  createDefaultUserProfile,
  sanitizePlayerName,
  recordSessionInProfile,
  clearProfileStatsAndHistory,
  getTotalPlays,
  getTotalPlaySeconds,
  getWorldsExploredCount,
  getMostPlayed,
  formatDuration,
  formatRelativeTime,
  shouldShowWelcomeNamePrompt,
} from './userProfile';

test('sanitizeRoomCode cleans and uppercases room codes', () => {
  assert.equal(sanitizeRoomCode(' 7k4q '), '7K4Q');
  assert.equal(sanitizeRoomCode('ab-12!@#$%^&*()'), 'AB-12');
  assert.equal(sanitizeRoomCode('   '), null);
  assert.equal(sanitizeRoomCode(null), null);
});

test('parsePortalDeepLink handles ?game=mont-blanc&room=7K4Q invite links', () => {
  const result = parsePortalDeepLink('?game=mont-blanc&room=7k4q', EXPERIENCES);
  assert.equal(result.initialStage, 'hub');
  assert.equal(result.selectedGame?.id, 'mont-blanc');
  assert.equal(result.roomCode, '7K4Q');
  assert.equal(result.isDirectRoomInvite, true);
});

test('parsePortalDeepLink supports ?exp= alias for simulations and solo titles', () => {
  const result = parsePortalDeepLink('?exp=observatorium-tata-surya&room=9999', EXPERIENCES);
  assert.equal(result.initialStage, 'hub');
  assert.equal(result.selectedGame?.id, 'observatorium-tata-surya');
  assert.equal(result.roomCode, null);
  assert.equal(result.isDirectRoomInvite, false);
});

test('parsePortalDeepLink ignores coming-soon blueprints for direct launch', () => {
  const result = parsePortalDeepLink('?game=touge-drift&room=ABCD', EXPERIENCES);
  assert.equal(result.initialStage, 'welcome');
  assert.equal(result.selectedGame, null);
});

test('parsePortalDeepLink supports ?autostart=1 to skip entrance gate', () => {
  const result = parsePortalDeepLink('?autostart=1', EXPERIENCES);
  assert.equal(result.initialStage, 'hub');
  assert.equal(result.selectedGame, null);
});

test('buildGameIframeSrc forwards ?room=XXXX and ?player=NAME parameters cleanly', () => {
  assert.equal(
    buildGameIframeSrc('./games/hill-climb/index.html', '7K4Q'),
    './games/hill-climb/index.html?room=7K4Q'
  );
  assert.equal(
    buildGameIframeSrc('./games/hill-climb/index.html', '7K4Q', 'Aruna'),
    './games/hill-climb/index.html?room=7K4Q&player=Aruna'
  );
  assert.equal(
    buildGameIframeSrc('./games/midnight-apex/index.html', null, 'Nova Kai'),
    './games/midnight-apex/index.html?player=Nova%20Kai'
  );
  assert.equal(
    buildGameIframeSrc('./games/hill-climb/index.html', null, '   '),
    './games/hill-climb/index.html'
  );
});

test('buildInviteUrl generates clean shareable URLs with game and room params', () => {
  const url = buildInviteUrl('https://aruverse.netlify.app/?foo=bar', 'crater-clash', '9z2a');
  assert.equal(url, 'https://aruverse.netlify.app/?game=crater-clash&room=9Z2A');
});

test('isSpaFallbackHtml identifies Vite root index.html vs mounted build HTML', () => {
  assert.equal(isSpaFallbackHtml('<html><!-- ARUVERSE_PORTAL_ROOT --></html>'), true);
  assert.equal(isSpaFallbackHtml('<html><!-- ARCADE_PORTAL_ROOT --></html>'), true);
  assert.equal(isSpaFallbackHtml('<html><script src="/src/main.tsx"></script></html>'), true);
  assert.equal(
    isSpaFallbackHtml('<!doctype html><html><body><canvas id="sim"></canvas></body></html>'),
    false
  );
});

test('parsePortalRoomUpdateMessage validates PORTAL_ROOM_UPDATE postMessage events', () => {
  assert.equal(
    parsePortalRoomUpdateMessage(
      { type: 'PORTAL_ROOM_UPDATE', gameId: 'lava-tiles', roomCode: '8x9p' },
      'lava-tiles'
    ),
    '8X9P'
  );
  assert.equal(
    parsePortalRoomUpdateMessage(
      { type: 'PORTAL_ROOM_UPDATE', gameId: 'mont-blanc', roomCode: '8x9p' },
      'lava-tiles'
    ),
    undefined
  );
});

test('getCatalogCounts reflects exact 30 playable ARUVERSE works breakdown', () => {
  const counts = getCatalogCounts(EXPERIENCES);
  assert.equal(counts.all, 30);
  assert.equal(counts.games, 22);
  assert.equal(counts.simulations, 3);
  assert.equal(counts.sandboxes, 3);
  assert.equal(counts.toys, 2);
  assert.equal(counts.multiplayer, 14);
});

test('all 30 playable experiences have 3-item thumbnails array, orientation metadata, and exact paths', () => {
  const playable = EXPERIENCES.filter((e) => e.status === 'playable');
  assert.equal(playable.length, 30);
  const landscapeIds = playable.filter((e) => e.recommendedOrientation === 'landscape').map((e) => e.id);
  const anyIds = playable.filter((e) => e.recommendedOrientation === 'any').map((e) => e.id);
  assert.equal(landscapeIds.length, 18);
  assert.equal(anyIds.length, 12);

  for (const item of playable) {
    assert.equal(item.path, `./games/${item.id}/index.html`);
    assert.equal(item.thumbnails.length, 3, `Expected 3 thumbnails for ${item.id}`);
    assert.equal(item.coverImage, item.thumbnails[0]);
    assert.ok(item.coverImage && /\.(png|jpg|jpeg|webp)$/i.test(item.coverImage), `Missing coverImage for ${item.id}`);
    assert.ok(item.vibes.length > 0, `Missing vibes for ${item.id}`);
    assert.ok(item.deviceNote.length > 10, `Missing deviceNote for ${item.id}`);
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(item.addedAt), `Invalid addedAt for ${item.id}`);
  }
});

test('filterExperiences filters across category, multi-select vibes, deviceFit, favorites, and search', () => {
  const base = { ...DEFAULT_FILTER_CRITERIA, favoriteIds: ['midnight-apex', 'gilded-bluff'] };

  const couplePuzzle = filterExperiences(EXPERIENCES, {
    ...base,
    vibes: ['couple', 'puzzle'],
  });
  assert.deepEqual(
    couplePuzzle.map((e) => e.id),
    ['whisper-vault', 'eclipse-labyrinth', 'crater-clash', 'gilded-bluff', 'wizard-chess-3d']
  );

  const mobileFirst = filterExperiences(EXPERIENCES, {
    ...base,
    deviceFit: 'mobile-first',
  });
  assert.deepEqual(
    mobileFirst.map((e) => e.id),
    ['pulsebound', 'mono-serpent', 'flappy-steampunk']
  );

  const sortedAz = filterExperiences(EXPERIENCES, {
    ...base,
    category: 'simulations',
    sortBy: 'az',
  });
  assert.deepEqual(
    sortedAz.map((e) => e.id),
    ['architeuthis-teuthis', 'lab-alkimia', 'observatorium-tata-surya']
  );
});

test('countActiveFilters tracks active filter facets accurately', () => {
  assert.equal(countActiveFilters(DEFAULT_FILTER_CRITERIA), 0);
  assert.equal(
    countActiveFilters({
      ...DEFAULT_FILTER_CRITERIA,
      category: 'games',
      vibes: ['couple', 'party'],
      deviceFit: 'cross-platform',
      favoritesOnly: true,
      searchQuery: 'lava',
    }),
    6
  );
});

test('buildDiscoveryShelves applies Play Together (2-6P) title and mobile-first sorting in Pocket & Quick Play', () => {
  const shelves = buildDiscoveryShelves(EXPERIENCES, [], []);
  const partyShelf = shelves.find((s) => s.id === 'party-multiplayer');
  assert.equal(partyShelf?.title, 'Play Together (2-6P)');

  const pocketShelf = shelves.find((s) => s.id === 'pocket-quick-play');
  assert.ok(pocketShelf);
  assert.equal(pocketShelf.subtitle, 'Instant 1-5 minute bursts for fast breaks');
  // Verify mobile-first items precede cross-platform items which precede pc-recommended items
  const ranks = pocketShelf.items.map((item) =>
    item.deviceFit === 'mobile-first' ? 0 : item.deviceFit === 'cross-platform' ? 1 : 2
  );
  for (let i = 1; i < ranks.length; i++) {
    assert.ok(ranks[i] >= ranks[i - 1], 'Pocket & Quick Play shelf must be sorted mobile-first -> cross-platform -> pc-recommended');
  }
});

test('shouldShowLandscapeWarning triggers only on portrait mobile for landscape-recommended games when enabled', () => {
  const landscapeGame = { recommendedOrientation: 'landscape' as const };
  const anyGame = { recommendedOrientation: 'any' as const };
  const enabled = { landscapeWarningEnabled: true };
  const disabled = { landscapeWarningEnabled: false };

  // Portrait phone (390x844) + landscape game -> true
  assert.equal(shouldShowLandscapeWarning(landscapeGame, enabled, 390, 844, true), true);
  // Portrait narrow viewport (390x844) even without coarse pointer -> true
  assert.equal(shouldShowLandscapeWarning(landscapeGame, enabled, 390, 844, false), true);
  // Landscape phone (844x390) -> false
  assert.equal(shouldShowLandscapeWarning(landscapeGame, enabled, 844, 390, true), false);
  // Desktop (1440x900) -> false
  assert.equal(shouldShowLandscapeWarning(landscapeGame, enabled, 1440, 900, false), false);
  // Orientation 'any' game on portrait phone -> false
  assert.equal(shouldShowLandscapeWarning(anyGame, enabled, 390, 844, true), false);
  // Setting disabled -> false
  assert.equal(shouldShowLandscapeWarning(landscapeGame, disabled, 390, 844, true), false);
});

test('getDeterministicStaggerMs produces stable bounded offsets per exhibit ID', () => {
  const a1 = getDeterministicStaggerMs('midnight-apex', 3600);
  const a2 = getDeterministicStaggerMs('midnight-apex', 3600);
  const b1 = getDeterministicStaggerMs('lava-tiles', 3600);
  assert.equal(a1, a2);
  assert.ok(a1 >= 0 && a1 < 3600);
  assert.notEqual(a1, b1);
});

test('userProfile stats, playHistory, sanitization, and clear helpers work cleanly', () => {
  assert.equal(sanitizePlayerName('   Aruna   '), 'Aruna');
  assert.equal(sanitizePlayerName('1234567890123456789012345').length, 20);

  let profile = createDefaultUserProfile();
  profile = recordSessionInProfile(profile, 'midnight-apex', 45, '2026-11-28T10:00:00.000Z');
  profile = recordSessionInProfile(profile, 'midnight-apex', 120, '2026-11-28T10:15:00.000Z');
  profile = recordSessionInProfile(profile, 'lava-tiles', 30, '2026-11-28T10:20:00.000Z');

  assert.equal(getTotalPlays(profile.playStats), 3);
  assert.equal(getTotalPlaySeconds(profile.playStats), 195);
  assert.equal(profile.playStats['midnight-apex'].bestSessionSeconds, 120);
  assert.deepEqual(profile.recentlyPlayed, ['lava-tiles', 'midnight-apex']);
  assert.equal(profile.playHistory.length, 3);
  assert.equal(profile.playHistory[0].gameId, 'lava-tiles');

  const playableIds = EXPERIENCES.filter((e) => e.status === 'playable').map((e) => e.id);
  assert.equal(getWorldsExploredCount(profile.playStats, playableIds), 2);

  const ranked = getMostPlayed(profile.playStats, EXPERIENCES, 5);
  assert.equal(ranked[0].item.id, 'midnight-apex');
  assert.equal(ranked[0].stat.plays, 2);

  assert.equal(formatDuration(45), '45s');
  assert.equal(formatDuration(125), '2m 5s');
  assert.equal(formatDuration(3660), '1h 1m');
  assert.equal(
    formatRelativeTime('2026-11-28T10:00:00.000Z', Date.parse('2026-11-28T10:05:00.000Z')),
    '5m ago'
  );

  const cleared = clearProfileStatsAndHistory(profile);
  assert.equal(getTotalPlays(cleared.playStats), 0);
  assert.equal(cleared.playHistory.length, 0);
  assert.equal(cleared.recentlyPlayed.length, 0);
});

test('userLibrary pure helpers deduplicate recent items and toggle favorites cleanly', () => {
  const recent1 = prependUniqueId(['a', 'b', 'c'], 'b', 3);
  assert.deepEqual(recent1, ['b', 'a', 'c']);
  const recent2 = prependUniqueId(['a', 'b', 'c'], 'd', 3);
  assert.deepEqual(recent2, ['d', 'a', 'b']);

  const favAdded = toggleUniqueId(['a'], 'b');
  assert.deepEqual(favAdded, ['b', 'a']);
  const favRemoved = toggleUniqueId(favAdded, 'b');
  assert.deepEqual(favRemoved, ['a']);
});

test('shouldShowWelcomeNamePrompt enforces session dismissal and hideNamePromptPermanently rules', () => {
  const fresh = createDefaultUserProfile();
  assert.equal(fresh.hideNamePromptPermanently, false);

  // Unnamed + not hidden + new session -> show
  assert.equal(shouldShowWelcomeNamePrompt(fresh, false), true);
  // Whitespace-only name still counts as unnamed -> show
  assert.equal(
    shouldShowWelcomeNamePrompt({ playerName: '   ', hideNamePromptPermanently: false }, false),
    true
  );
  // Dismissed in current session -> hide until next browser session
  assert.equal(shouldShowWelcomeNamePrompt(fresh, true), false);
  // User opted out permanently ("Don't show this again") -> never show
  assert.equal(
    shouldShowWelcomeNamePrompt({ playerName: '', hideNamePromptPermanently: true }, false),
    false
  );
  // Player name already set -> do not nag
  assert.equal(
    shouldShowWelcomeNamePrompt({ playerName: 'Aruna', hideNamePromptPermanently: false }, false),
    false
  );
});
