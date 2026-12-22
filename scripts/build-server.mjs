import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

/**
 * Bundle the desktop local server (static files + local API) into
 * dist-server/desktopServer.mjs so the packaged app needs no node_modules.
 */

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

await build({
  entryPoints: [path.join(root, 'server', 'desktopServer.ts')],
  outfile: path.join(root, 'dist-server', 'desktopServer.mjs'),
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  logLevel: 'info',
});
