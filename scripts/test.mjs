import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import esbuild from 'esbuild';

const portal = path.resolve(import.meta.dirname, '..');
const workDir = mkdtempSync(path.join(tmpdir(), 'aruverse-test-'));
const outfile = path.join(workDir, 'portalLogic.test.mjs');

try {
  esbuild.buildSync({
    entryPoints: [path.join(portal, 'src', 'utils', 'portalLogic.test.ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile,
    loader: {
      '.png': 'file',
      '.jpg': 'file',
      '.jpeg': 'file',
      '.webp': 'file',
    },
    external: ['node:test', 'node:assert/strict'],
  });

  const result = spawnSync(process.execPath, ['--test', outfile], {
    cwd: portal,
    stdio: 'inherit',
  });

  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  rmSync(workDir, { recursive: true, force: true });
}
