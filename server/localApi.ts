import type { IncomingMessage, ServerResponse } from 'node:http';
import { compilerInfo, executeCpp, type ExecuteInput } from './executor';
import { explainSelection, type EnvMap } from './explainer';

const MAX_BODY_BYTES = 300_000;
const UPDATE_CACHE_MS = 10 * 60 * 1000;
const RELEASES_URL = 'https://api.github.com/repos/AHardiment/Forge-CPP/releases?per_page=20';

interface UpdateRelease {
  version: string;
  tag: string;
  name: string;
  htmlUrl: string;
  publishedAt: string;
  prerelease: boolean;
  notes: string;
  assets: Array<{ name: string; url: string; size: number }>;
}

type UpdateApiResponse = { ok: true; release: UpdateRelease } | { ok: false; error: string };

let updateCache: { at: number; payload: UpdateApiResponse } | null = null;

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' ? (value as Record<string, unknown>) : null;
}

/** Parse a release tag such as `v0.3.0` or `v0.3.0-beta.1`. Returns null for other tags. */
function parseReleaseVersion(value: string): { parts: [number, number, number]; prerelease: string | null } | null {
  const match = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/.exec(value.trim());
  if (!match) return null;
  return {
    parts: [Number(match[1]), Number(match[2]), Number(match[3])],
    prerelease: match[4] ?? null,
  };
}

function comparePrerelease(a: string | null, b: string | null): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  const aParts = a.split('.');
  const bParts = b.split('.');
  for (let i = 0; i < Math.max(aParts.length, bParts.length); i += 1) {
    const x = aParts[i];
    const y = bParts[i];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    const xNum = /^\d+$/.test(x) ? Number(x) : null;
    const yNum = /^\d+$/.test(y) ? Number(y) : null;
    if (xNum !== null && yNum !== null) {
      if (xNum !== yNum) return xNum - yNum;
    } else if (xNum !== null) {
      return -1;
    } else if (yNum !== null) {
      return 1;
    } else if (x !== y) {
      return x < y ? -1 : 1;
    }
  }
  return 0;
}

function compareReleaseVersions(a: string, b: string): number {
  const left = parseReleaseVersion(a);
  const right = parseReleaseVersion(b);
  if (!left || !right) return 0;
  for (let i = 0; i < 3; i += 1) {
    const l = left.parts[i] ?? 0;
    const r = right.parts[i] ?? 0;
    if (l !== r) return l - r;
  }
  return comparePrerelease(left.prerelease, right.prerelease);
}

/**
 * Ask GitHub for the newest published release. Prereleases count too because
 * beta builds are published as prereleases. Drafts are ignored.
 */
async function fetchLatestRelease(): Promise<UpdateRelease> {
  const response = await fetch(RELEASES_URL, {
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'FORGE-update-check',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    if (response.status === 403 || response.status === 429) {
      throw new Error('GitHub is rate-limiting update checks. Try again later.');
    }
    throw new Error('GitHub did not answer the update check.');
  }
  const raw = (await response.json()) as unknown;
  if (!Array.isArray(raw)) throw new Error('GitHub returned an unexpected answer.');

  let best: UpdateRelease | null = null;
  for (const item of raw) {
    const record = asRecord(item);
    if (!record || record.draft === true) continue;
    const tag = typeof record.tag_name === 'string' ? record.tag_name.trim() : '';
    const parsed = parseReleaseVersion(tag);
    if (!parsed) continue;
    const version = tag.replace(/^v/, '');
    const assetsRaw = Array.isArray(record.assets) ? record.assets : [];
    const assets = assetsRaw.flatMap((asset) => {
      const entry = asRecord(asset);
      if (!entry || typeof entry.name !== 'string' || typeof entry.browser_download_url !== 'string') return [];
      return [{
        name: entry.name,
        url: entry.browser_download_url,
        size: typeof entry.size === 'number' ? entry.size : 0,
      }];
    });
    const candidate: UpdateRelease = {
      version,
      tag,
      name: typeof record.name === 'string' && record.name.trim() ? record.name.trim() : `FORGE ${version}`,
      htmlUrl: typeof record.html_url === 'string' ? record.html_url : 'https://github.com/AHardiment/Forge-CPP/releases',
      publishedAt: typeof record.published_at === 'string' ? record.published_at : '',
      prerelease: record.prerelease === true,
      notes: typeof record.body === 'string' ? record.body.slice(0, 2000) : '',
      assets,
    };
    if (!best || compareReleaseVersions(candidate.version, best.version) > 0) best = candidate;
  }
  if (!best) throw new Error('No releases were found on GitHub.');
  return best;
}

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

/**
 * Handle one local API request. `url` is the path after `/api` (for example
 * `/health`). Returns true when the request was handled, false otherwise.
 */
export function apiHandler(req: IncomingMessage, res: ServerResponse, url: string, env: EnvMap): boolean {
  const rejection = requestRejection(req);
  if (rejection) {
    sendJson(res, rejection.status, { error: rejection.error });
    return true;
  }

  if (url === '/health' && req.method === 'GET') {
    sendJson(res, 200, compilerInfo());
    return true;
  }

  if (url === '/update') {
    if (req.method !== 'GET') {
      sendJson(res, 405, { ok: false, error: 'Use GET /api/update.' });
      return true;
    }
    if (updateCache && Date.now() - updateCache.at < UPDATE_CACHE_MS) {
      sendJson(res, 200, updateCache.payload);
      return true;
    }
    fetchLatestRelease()
      .then((release) => {
        const payload: UpdateApiResponse = { ok: true, release };
        updateCache = { at: Date.now(), payload };
        sendJson(res, 200, payload);
      })
      .catch((error: unknown) => {
        const payload: UpdateApiResponse = {
          ok: false,
          error: error instanceof Error ? error.message : 'Could not check GitHub for updates.',
        };
        sendJson(res, 200, payload);
      });
    return true;
  }

  if (url === '/execute') {
    if (req.method !== 'POST') {
      sendJson(res, 405, { error: 'Use POST /api/execute.' });
      return true;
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
    return true;
  }

  if (url === '/explain') {
    if (req.method !== 'POST') {
      sendJson(res, 405, { ok: false, code: 'bad_request', error: 'Use POST /api/explain.' });
      return true;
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
    return true;
  }

  return false;
}
