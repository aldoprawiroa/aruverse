import test from 'node:test';
import assert from 'node:assert/strict';
import { EXPERIENCES } from '../data/experiences';
import {
  sanitizeRoomCode,
  parsePortalDeepLink,
  buildGameIframeSrc,
  buildInviteUrl,
  isSpaFallbackHtml,
  parsePortalRoomUpdateMessage,
  getCatalogCounts,
  filterExperiences,
} from './portalLogic';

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

test('buildGameIframeSrc forwards ?room=XXXX parameter into iframe src', () => {
  assert.equal(
    buildGameIframeSrc('./games/hill-climb/index.html', '7K4Q'),
    './games/hill-climb/index.html?room=7K4Q'
  );
  assert.equal(
    buildGameIframeSrc('./games/hill-climb/index.html', null),
    './games/hill-climb/index.html'
  );
});

test('buildInviteUrl generates clean shareable URLs with game and room params', () => {
  const url = buildInviteUrl('https://aruverse.netlify.app/?foo=bar', 'hill-climb', '9z2a');
  assert.equal(url, 'https://aruverse.netlify.app/?game=hill-climb&room=9Z2A');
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
      { type: 'PORTAL_ROOM_UPDATE', gameId: 'hill-climb', roomCode: '8x9p' },
      'hill-climb'
    ),
    '8X9P'
  );
  assert.equal(
    parsePortalRoomUpdateMessage(
      { type: 'PORTAL_ROOM_UPDATE', gameId: 'mont-blanc', roomCode: '8x9p' },
      'hill-climb'
    ),
    undefined
  );
  assert.equal(
    parsePortalRoomUpdateMessage({ type: 'OTHER_EVENT', roomCode: '1234' }, 'hill-climb'),
    undefined
  );
});

test('getCatalogCounts reflects exact 18 playable ARUVERSE works breakdown', () => {
  const counts = getCatalogCounts(EXPERIENCES);
  assert.equal(counts.all, 18);
  assert.equal(counts.games, 13);
  assert.equal(counts.simulations, 2);
  assert.equal(counts.sandboxes, 1);
  assert.equal(counts.toys, 2);
  assert.equal(counts.multiplayer, 5);
});

test('all 18 playable experiences have wired thumbnail coverImage URLs', () => {
  const playable = EXPERIENCES.filter((e) => e.status === 'playable');
  assert.equal(playable.length, 18);
  for (const item of playable) {
    assert.ok(item.coverImage && /\.(png|jpg|jpeg|webp)$/i.test(item.coverImage), `Missing coverImage for ${item.id}`);
  }
});

test('filterExperiences filters by category, multiplayerOnly, and search query', () => {
  const toys = filterExperiences(EXPERIENCES, {
    category: 'toys',
    multiplayerOnly: false,
    searchQuery: '',
  });
  assert.equal(toys.length, 2);

  const mp = filterExperiences(EXPERIENCES, {
    category: 'all',
    multiplayerOnly: true,
    searchQuery: '',
  });
  assert.deepEqual(
    mp.map((e) => e.id),
    ['hill-climb', 'mont-blanc', 'crater-clash', 'lava-tiles', 'gilded-bluff']
  );

  const jellySearch = filterExperiences(EXPERIENCES, {
    category: 'all',
    multiplayerOnly: false,
    searchQuery: 'jelly',
  });
  assert.deepEqual(
    jellySearch.map((e) => e.id),
    ['jelly-brain-3d', 'jelly-punching-bag']
  );

  const steampunkTag = filterExperiences(EXPERIENCES, {
    category: 'games',
    multiplayerOnly: false,
    searchQuery: 'brass',
  });
  assert.deepEqual(
    steampunkTag.map((e) => e.id),
    ['flappy-steampunk']
  );
});
