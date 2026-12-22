import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { packager } from '@electron/packager';

/**
 * Package the desktop app for macOS or Windows.
 * Usage: node scripts/package.mjs mac|win
 *
 * The ignore list is passed as an array, so no shell quoting is involved.
 * That keeps it working on Windows cmd, PowerShell, macOS and Linux.
 */

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = process.argv[2] === 'win' ? 'win32' : 'darwin';
const isWin = target === 'win32';
const arch = isWin ? 'x64' : 'arm64';
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));

const ignore = [
  // The app has no runtime node_modules: the desktop server is bundled into
  // dist-server by scripts/build-server.mjs.
  /^\/node_modules($|\/)/,
  /^\/release($|\/)/,
  /^\/\.git($|\/)/,
  /^\/\.github($|\/)/,
  /^\/docs($|\/)/,
  /^\/tests($|\/)/,
  /^\/supabase($|\/)/,
  /^\/\.freebuff($|\/)/,
  /^\/\.cloud-attachments($|\/)/,
  /^\/eslint\.config\.js$/,
  /^\/scripts($|\/)/,
  /^\/\.DS_Store$/,
  /^\/\.env\.local$/,
];

const options = {
  dir: root,
  name: 'FORGE',
  platform: target,
  arch,
  out: path.join(root, 'release'),
  overwrite: true,
  // Keep app files loose so users can drop an optional .env.local next to them.
  asar: false,
  icon: path.join(root, 'build', isWin ? 'icon.ico' : 'icon.icns'),
  appVersion: pkg.version,
  ignore,
  ...(isWin
    ? {
        win32metadata: {
          CompanyName: 'FORGE',
          ProductName: 'FORGE',
          FileDescription: 'FORGE C++ learning app',
        },
      }
    : {
        appBundleId: 'com.forge.cpp-platform',
      }),
};

const paths = await packager(options);
for (const output of paths) {
  console.log(`Packaged: ${output}`);
}
