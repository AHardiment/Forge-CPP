import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Build a macOS disk image (DMG) with FORGE.app and an Applications shortcut,
 * so users can drag the app into Applications.
 *
 * Requires macOS (hdiutil) and an app packaged by scripts/package.mjs mac.
 * Output: release/FORGE-macOS-arm64.dmg
 */

if (process.platform !== 'darwin') {
  console.error('The DMG build needs macOS. Run it on a Mac or in the macOS CI job.');
  process.exit(1);
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appPath = path.join(root, 'release', 'FORGE-darwin-arm64', 'FORGE.app');
const output = path.join(root, 'release', 'FORGE-macOS-arm64.dmg');

if (!existsSync(appPath)) {
  console.error(`App not found at ${appPath}. Run "npm run build" and "node scripts/package.mjs mac" first.`);
  process.exit(1);
}

const staging = mkdtempSync(path.join(os.tmpdir(), 'forge-dmg-'));
try {
  // ditto keeps the app bundle intact (symlinks, permissions, signatures).
  execFileSync('ditto', [appPath, path.join(staging, 'FORGE.app')]);
  symlinkSync('/Applications', path.join(staging, 'Applications'));
  execFileSync(
    'hdiutil',
    [
      'create',
      '-volname',
      'FORGE',
      '-fs',
      'HFS+',
      '-srcfolder',
      staging,
      '-ov',
      '-format',
      'UDZO',
      '-imagekey',
      'zlib-level=1',
      output,
    ],
    { stdio: 'inherit' },
  );
  console.log(`DMG: ${output}`);
} finally {
  rmSync(staging, { recursive: true, force: true });
}
