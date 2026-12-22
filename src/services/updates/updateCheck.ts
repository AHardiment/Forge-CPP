import { APP_VERSION } from '@/lib/appInfo';

export interface UpdateAsset {
  name: string;
  url: string;
  size: number;
}

export interface UpdateRelease {
  version: string;
  tag: string;
  name: string;
  htmlUrl: string;
  publishedAt: string;
  prerelease: boolean;
  notes: string;
  assets: UpdateAsset[];
}

export interface UpdateDownload {
  url: string;
  label: string;
  assetName: string | null;
}

export type UpdateCheckResult =
  | { status: 'available'; release: UpdateRelease; download: UpdateDownload }
  | { status: 'current'; release: UpdateRelease }
  | { status: 'error'; message: string };

/** Parse a version string such as `0.3.0` or `v0.3.0-beta.1`. */
export function parseVersion(value: string): { parts: [number, number, number]; prerelease: string | null } | null {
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

/** Returns a positive number when `a` is newer than `b`. */
export function compareVersions(a: string, b: string): number {
  const left = parseVersion(a);
  const right = parseVersion(b);
  if (!left || !right) return 0;
  for (let i = 0; i < 3; i += 1) {
    const l = left.parts[i] ?? 0;
    const r = right.parts[i] ?? 0;
    if (l !== r) return l - r;
  }
  return comparePrerelease(left.prerelease, right.prerelease);
}

function detectPlatform(): 'mac' | 'win' | 'other' {
  const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent;
  if (/Mac/i.test(ua)) return 'mac';
  if (/Win/i.test(ua)) return 'win';
  return 'other';
}

/** Pick the download file for the computer the app runs on. */
export function pickDownload(release: UpdateRelease, platform = detectPlatform()): UpdateDownload {
  if (platform === 'mac') {
    const asset = release.assets.find((item) => /\.dmg$/i.test(item.name) && /mac/i.test(item.name));
    if (asset) return { url: asset.url, label: 'Download for macOS', assetName: asset.name };
  }
  if (platform === 'win') {
    const asset = release.assets.find((item) => /\.exe$/i.test(item.name) && /(setup|win)/i.test(item.name));
    if (asset) return { url: asset.url, label: 'Download for Windows', assetName: asset.name };
  }
  return { url: release.htmlUrl, label: 'Open the release page', assetName: null };
}

function isRelease(value: unknown): value is UpdateRelease {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.version === 'string' &&
    typeof record.tag === 'string' &&
    typeof record.htmlUrl === 'string' &&
    Array.isArray(record.assets)
  );
}

/**
 * Ask the local server to check GitHub for a newer release. The renderer never
 * contacts GitHub directly, so the app CSP stays at `connect-src 'self'`.
 */
export async function checkForUpdates(): Promise<UpdateCheckResult> {
  let response: Response;
  try {
    response = await fetch('/api/update', {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(12000),
    });
  } catch {
    return { status: 'error', message: 'Could not reach the update service. Check your internet connection and try again.' };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return { status: 'error', message: 'Could not read the update answer. Try again later.' };
  }
  const record = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : null;
  if (!record || record.ok !== true || !isRelease(record.release)) {
    const message =
      record && typeof record.error === 'string'
        ? record.error
        : 'Could not check for updates. Try again later.';
    return { status: 'error', message };
  }

  const release = record.release;
  if (compareVersions(release.version, APP_VERSION) > 0) {
    return { status: 'available', release, download: pickDownload(release) };
  }
  return { status: 'current', release };
}
