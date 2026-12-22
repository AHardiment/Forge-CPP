import type { IncomingMessage, ServerResponse } from 'node:http';
import { loadEnv, type Plugin } from 'vite';
import { compilerInfo, executeCpp, type ExecuteInput } from './executor';
import { explainSelection, type EnvMap } from './explainer';

const MAX_BODY_BYTES = 300_000;

/**
 * Content Security Policy for the built app (`vite preview` and the desktop
 * app). It blocks remote scripts and connections, inline scripts and framing.
 * Monaco needs blob workers and inline styles.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "child-src 'self' blob:",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

function sendJson(res: ServerResponse, statusCode: number, body: unknown): void {
  const payload = JSON.stringify(body);
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(payload);
}

/** Host names that may reach the local API. Anything else is a DNS rebinding attempt. */
function isLoopbackHost(hostHeader: string): boolean {
  let hostname = hostHeader.trim().toLowerCase();
  if (hostname.startsWith('[')) {
    const end = hostname.indexOf(']');
    if (end === -1) return false;
    hostname = hostname.slice(1, end);
  } else {
    hostname = hostname.split(':')[0] ?? '';
  }
  return hostname === '127.0.0.1' || hostname === 'localhost' || hostname === '::1';
}

/**
 * Guard for the local API. A web page on another site must not be able to run
 * code through the local runner or spend the user's AI key. We reject:
 *  - non-loopback Host headers (DNS rebinding),
 *  - requests marked as coming from another site,
 *  - cross-origin Origin headers,
 *  - POST bodies that are not `application/json` (a browser must preflight
 *    those, and this server never sends CORS allow headers).
 */
export function requestRejection(req: IncomingMessage): { status: number; error: string } | null {
  const host = req.headers.host ?? '';
  if (!isLoopbackHost(host)) {
    return { status: 403, error: 'This endpoint only accepts local requests.' };
  }

  const fetchSite = req.headers['sec-fetch-site'];
  if (typeof fetchSite === 'string' && fetchSite !== 'same-origin' && fetchSite !== 'none') {
    return { status: 403, error: 'Cross-site requests are not allowed.' };
  }

  const origin = req.headers.origin;
  if (typeof origin === 'string' && origin.length > 0) {
    let originHost: string;
    try {
      originHost = new URL(origin).host.toLowerCase();
    } catch {
      return { status: 403, error: 'Cross-site requests are not allowed.' };
    }
    if (originHost !== host.toLowerCase()) {
      return { status: 403, error: 'Cross-site requests are not allowed.' };
    }
  }

  if (req.method === 'POST') {
    const contentType = String(req.headers['content-type'] ?? '').split(';')[0]?.trim().toLowerCase();
    if (contentType !== 'application/json') {
      return { status: 415, error: 'Send a JSON body with Content-Type: application/json.' };
    }
  }

  return null;
}

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('Request body too large.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? (JSON.parse(text) as unknown) : {});
      } catch {
        reject(new Error('Request body is not valid JSON.'));
      }
    });
    req.on('error', reject);
  });
}

function apiHandler(req: IncomingMessage, res: ServerResponse, next: () => void, env: EnvMap): void {
  const url = (req.url ?? '').split('?')[0];

  const rejection = requestRejection(req);
  if (rejection) {
    sendJson(res, rejection.status, { error: rejection.error });
    return;
  }

  if (url === '/health' && req.method === 'GET') {
    sendJson(res, 200, compilerInfo());
    return;
  }

  if (url === '/execute') {
    if (req.method !== 'POST') {
      sendJson(res, 405, { error: 'Use POST /api/execute.' });
      return;
    }
    readJsonBody(req)
      .then((body) => executeCpp((body ?? {}) as ExecuteInput))
      .then((result) => sendJson(res, 200, result))
      .catch((error: unknown) =>
        sendJson(res, 200, {
          status: 'internal_error',
          stdout: '',
          stderr: '',
          compilerOutput: '',
          exitCode: null,
          timeMs: 0,
          message: `Request failed: ${error instanceof Error ? error.message : String(error)}`,
        }),
      );
    return;
  }

  if (url === '/explain') {
    if (req.method !== 'POST') {
      sendJson(res, 405, { ok: false, code: 'bad_request', error: 'Use POST /api/explain.' });
      return;
    }
    readJsonBody(req)
      .then((body) => explainSelection(body, env))
      .then((result) => sendJson(res, 200, result))
      .catch((error: unknown) =>
        sendJson(res, 200, {
          ok: false,
          code: 'bad_request',
          error: `Request failed: ${error instanceof Error ? error.message : String(error)}`,
        }),
      );
    return;
  }

  next();
}

/** Environment for the API handlers: .env files first, real environment variables win. */
function apiEnv(mode: string, root: string): EnvMap {
  return { ...loadEnv(mode, root, ''), ...process.env };
}

/**
 * Serves the local API endpoints during `vite dev` and `vite preview`:
 *   GET  /api/health   → compiler availability
 *   POST /api/execute  → compile + run a program with limits
 *   POST /api/explain  → explain a code selection with the configured AI provider
 */
export function cppExecutionPlugin(): Plugin {
  return {
    name: 'forge-cpp-execution',
    configureServer(server) {
      const env = apiEnv(server.config.mode, server.config.root);
      server.middlewares.use('/api', (req, res, next) => apiHandler(req, res, next, env));
    },
    configurePreviewServer(server) {
      const env = apiEnv(server.config.mode, server.config.root);
      server.middlewares.use((_req, res, next) => {
        res.setHeader('Content-Security-Policy', CONTENT_SECURITY_POLICY);
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('X-Frame-Options', 'DENY');
        res.setHeader('Referrer-Policy', 'no-referrer');
        next();
      });
      server.middlewares.use('/api', (req, res, next) => apiHandler(req, res, next, env));
    },
  };
}
