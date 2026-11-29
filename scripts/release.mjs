import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, lstatSync, mkdtempSync, readFileSync, renameSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';

const portal = path.resolve(import.meta.dirname, '..');
const publicGames = path.join(portal, 'public', 'games');
const workspace = path.dirname(portal);

const workspaceViteApps = [
  'architeuthis-teuthis',
  'atelier-striker',
  'cozy-duo-terrarium',
  'crater-clash',
  'dusk-depths',
  'eclipse-labyrinth',
  'freqsync-wavelength',
  'gilded-bluff',
  'hill-climb',
  'lab-alkimia',
  'lava-tiles',
  'midnight-apex',
  'midnight-ramen-duo',
  'mont-blanc',
  'numpuz-atelier-3d',
  'observatorium-tata-surya',
  'red-five',
  'reef-lagoon',
  'starlight-carrom',
  'swarm-protocol',
  'sync-sketch',
  'whisper-vault',
  'wizard-chess-3d',
];

const bundledViteApps = [
  'pocket-world-terrarium',
  'flappy-steampunk',
  'pulsebound',
];

const bundledStaticApps = [
  'jelly-brain-3d',
  'jelly-punching-bag',
  'mono-serpent',
  'pixel-jet-patrol',
];

function runNode(args, cwd) {
  const result = spawnSync(process.execPath, args, { cwd, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${path.basename(cwd)} exited with status ${result.status}`);
}

function checkViteBundle(directory) {
  const indexPath = path.join(directory, 'index.html');
  if (!existsSync(indexPath)) {
    throw new Error(`Missing index.html in ${directory}`);
  }
  const html = readFileSync(indexPath, 'utf8');
  const assets = [...html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g)].map((match) => match[1]);
  if (!assets.some((asset) => asset.endsWith('.js'))) {
    throw new Error(`No Vite game script found in ${directory}`);
  }
  for (const asset of assets) {
    const file = path.resolve(directory, asset);
    if (!file.startsWith(directory + path.sep) || !statSync(file).isFile()) {
      throw new Error(`Missing game asset ${asset} in ${directory}`);
    }
  }
}

function checkStaticBundle(directory) {
  const indexPath = path.join(directory, 'index.html');
  if (!existsSync(indexPath)) {
    throw new Error(`Missing index.html in ${directory}`);
  }
  const html = readFileSync(indexPath, 'utf8');
  if (html.includes('<!-- ARUVERSE_PORTAL_ROOT -->') || html.includes('<!-- ARCADE_PORTAL_ROOT -->')) {
    throw new Error(`Portal SPA fallback accidentally packaged into ${directory}`);
  }
  if (!html.includes('<script')) {
    throw new Error(`No script tag found in static app ${directory}`);
  }
  const localRefs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
    .map((m) => m[1].split('?')[0].split('#')[0])
    .filter((ref) => ref && !ref.startsWith('http://') && !ref.startsWith('https://') && !ref.startsWith('data:') && !ref.startsWith('#'));

  for (const ref of localRefs) {
    const file = path.resolve(directory, ref);
    if (!file.startsWith(directory + path.sep) || !statSync(file).isFile()) {
      throw new Error(`Missing static asset ${ref} in ${directory}`);
    }
  }
}

const vite = path.join('node_modules', 'vite', 'bin', 'vite.js');
const stagedGames = new Map();
const staging = mkdtempSync(path.join(portal, '.arcade-release-'));

try {
  for (const id of workspaceViteApps) {
    const source = path.join(workspace, id);
    if (!existsSync(path.join(source, 'package.json'))) {
      checkViteBundle(path.join(publicGames, id));
      console.log(`Using packaged ${id} because its source is outside this checkout.`);
      continue;
    }
    const dist = path.join(source, 'dist');
    if (existsSync(dist) && lstatSync(dist).isSymbolicLink()) {
      throw new Error(`Refusing to build into a linked directory: ${dist}`);
    }
    if (!existsSync(path.join(source, vite))) {
      if (!process.env.npm_execpath) throw new Error('Run this script through npm run release.');
      runNode([process.env.npm_execpath, 'install', '--legacy-peer-deps', '--no-audit', '--no-fund'], source);
    }
    runNode([vite, 'build'], source);
    checkViteBundle(dist);
    const incoming = path.join(staging, id);
    cpSync(dist, incoming, { recursive: true });
    stagedGames.set(id, incoming);
  }

  for (const id of bundledViteApps) checkViteBundle(path.join(publicGames, id));
  for (const id of bundledStaticApps) checkStaticBundle(path.join(publicGames, id));

  for (const [id, incoming] of stagedGames) {
    const destination = path.join(publicGames, id);
    const previous = path.join(staging, `${id}-previous`);
    const hadPrevious = existsSync(destination);
    if (hadPrevious) renameSync(destination, previous);
    try {
      renameSync(incoming, destination);
    } catch (error) {
      if (hadPrevious) renameSync(previous, destination);
      throw error;
    }
  }
} finally {
  rmSync(staging, { recursive: true, force: true });
}

runNode([vite, 'build'], portal);

for (const id of [...workspaceViteApps, ...bundledViteApps]) {
  checkViteBundle(path.join(portal, 'dist', 'games', id));
}
for (const id of bundledStaticApps) {
  checkStaticBundle(path.join(portal, 'dist', 'games', id));
}
console.log(`ARUVERSE release verified: ${workspaceViteApps.length + bundledViteApps.length + bundledStaticApps.length} interactive worlds packaged cleanly.`);
