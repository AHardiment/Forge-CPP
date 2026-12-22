import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { apiHandler, CONTENT_SECURITY_POLICY } from './localApi';
import type { EnvMap } from './explainer';

/**
 * Desktop server for the packaged app.
 *
 * Serves the built files in `dist/` and the local API (`/api/health`,
 * `/api/execute`, `/api/explain`) on 127.0.0.1, with the same CSP and
 * security headers as `vite preview`. It has no dependency on Vite, so the
 * packaged app does not need node_modules or a build tool.
 *
 * This file is bundled to dist-server/desktopServer.mjs by scripts/build-server.mjs.
 */

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.wasm': 'application/wasm',
  '.txt': 'text/plain; charset=utf-8',
};

function parseEnvFile(text: string): EnvMap {
  const env: EnvMap = {};
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    env[key] = value;
  }
  return env;
}

async function loadDesktopEnv(root: string): Promise<EnvMap> {
  const env: EnvMap = {};
  for (const name of ['.env', '.env.local', '.env.production', '.env.production.local']) {
    try {
      const text = await readFile(path.join(root, name), 'utf8');
      Object.assign(env, parseEnvFile(text));
    } catch {
      // Missing or unreadable env file: skip it.
    }
  }
  return { ...env, ...process.env };
}

function applySecurityHeaders(res: ServerResponse): void {
  res.setHeader('Content-Security-Policy', CONTENT_SECURITY_POLICY);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
}

function sendText(res: ServerResponse, status: number, text: string): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end(text);
}

async function serveFile(res: ServerResponse, filePath: string, method: string): Promise<void> {
  const info = await stat(filePath);
  if (!info.isFile()) throw new Error('Not a file');
  const type = CONTENT_TYPES[path.extname(filePath).toLowerCase()] ?? 'application/octet-stream';
  res.statusCode = 200;
  res.setHeader('Content-Type', type);
  const isHashedAsset = filePath.includes(`${path.sep}assets${path.sep}`);
  res.setHeader('Cache-Control', isHashedAsset ? 'public, max-age=31536000, immutable' : 'no-cache');
  if (method === 'HEAD') {
    res.setHeader('Content-Length', info.size);
    res.end();
    return;
  }
  const data = await readFile(filePath);
  res.setHeader('Content-Length', data.length);
  res.end(data);
}

async function handleRequest(
  req: IncomingMessage,
  res: ServerResponse,
  distDir: string,
  env: EnvMap,
): Promise<void> {
  const method = req.method ?? 'GET';
  const rawUrl = req.url ?? '/';
  let pathname: string;
  try {
    pathname = decodeURIComponent(rawUrl.split('?')[0] || '/');
  } catch {
    sendText(res, 400, 'Bad request.');
    return;
  }

  applySecurityHeaders(res);

  if (pathname === '/api' || pathname.startsWith('/api/')) {
    const apiPath = pathname.slice(4) || '/';
    if (apiHandler(req, res, apiPath, env)) return;
    sendText(res, 404, 'Not found.');
    return;
  }

  if (method !== 'GET' && method !== 'HEAD') {
    sendText(res, 405, 'Method not allowed.');
    return;
  }

  const distRoot = path.resolve(distDir);
  const candidate = path.resolve(distRoot, `.${pathname}`);
  if (candidate !== distRoot && !candidate.startsWith(distRoot + path.sep)) {
    sendText(res, 403, 'Forbidden.');
    return;
  }

  try {
    let filePath = candidate === distRoot ? path.join(distRoot, 'index.html') : candidate;
    let info = await stat(filePath).catch(() => null);
    if (info?.isDirectory()) {
      filePath = path.join(filePath, 'index.html');
      info = await stat(filePath).catch(() => null);
    }
    if (!info?.isFile()) {
      // Single-page app: unknown non-asset routes load the app shell.
      if (path.extname(pathname) === '') {
        filePath = path.join(distRoot, 'index.html');
        info = await stat(filePath).catch(() => null);
      }
    }
    if (!info?.isFile()) {
      sendText(res, 404, 'Not found.');
      return;
    }
    await serveFile(res, filePath, method);
  } catch {
    sendText(res, 500, 'Could not read the app file.');
  }
}

function listen(server: ReturnType<typeof createServer>, port: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const onError = (error: NodeJS.ErrnoException) => {
      server.off('listening', onListening);
      reject(error);
    };
    const onListening = () => {
      server.off('error', onError);
      resolve();
    };
    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(port, '127.0.0.1');
  });
}

export async function startDesktopServer(root: string): Promise<{ url: string; close: () => void }> {
  const distDir = path.join(root, 'dist');
  const env = await loadDesktopEnv(root);
  const server = createServer((req, res) => {
    void handleRequest(req, res, distDir, env).catch(() => {
      if (!res.headersSent) sendText(res, 500, 'Server error.');
      else res.end();
    });
  });

  try {
    await listen(server, 4173);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EADDRINUSE') throw error;
    await listen(server, 0);
  }

  const address = server.address();
  if (!address || typeof address === 'string') {
    server.close();
    throw new Error('The desktop server did not report a port.');
  }
  return {
    url: `http://127.0.0.1:${address.port}/`,
    close: () => {
      server.close();
    },
  };
}
