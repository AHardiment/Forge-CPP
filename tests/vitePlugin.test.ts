import { describe, expect, it } from 'vitest';
import type { IncomingMessage } from 'node:http';
import { requestRejection, CONTENT_SECURITY_POLICY } from '../server/vitePlugin';

function req(headers: Record<string, string>, method = 'POST'): IncomingMessage {
  return { headers, method } as unknown as IncomingMessage;
}

describe('local API request guard', () => {
  it('accepts a same-origin JSON request from the app', () => {
    const result = requestRejection(
      req({
        host: '127.0.0.1:4173',
        origin: 'http://127.0.0.1:4173',
        'sec-fetch-site': 'same-origin',
        'content-type': 'application/json',
      }),
    );
    expect(result).toBeNull();
  });

  it('rejects a non-loopback Host header (DNS rebinding)', () => {
    const result = requestRejection(req({ host: 'evil.example:4173', 'content-type': 'application/json' }));
    expect(result?.status).toBe(403);
  });

  it('rejects a cross-origin browser request', () => {
    const result = requestRejection(
      req({
        host: '127.0.0.1:4173',
        origin: 'https://evil.example',
        'sec-fetch-site': 'cross-site',
        'content-type': 'application/json',
      }),
    );
    expect(result?.status).toBe(403);
  });

  it('rejects a cross-site request without an Origin header', () => {
    const result = requestRejection(
      req({ host: '127.0.0.1:4173', 'sec-fetch-site': 'cross-site', 'content-type': 'application/json' }),
    );
    expect(result?.status).toBe(403);
  });

  it('rejects a POST with a non-JSON content type (blocks simple form/fetch posts)', () => {
    const result = requestRejection(req({ host: 'localhost:5173', 'content-type': 'text/plain' }));
    expect(result?.status).toBe(415);
  });

  it('allows a GET health check with no Origin header', () => {
    const result = requestRejection(req({ host: 'localhost:5173' }, 'GET'));
    expect(result).toBeNull();
  });

  it('builds a strict CSP with no remote sources or inline scripts', () => {
    expect(CONTENT_SECURITY_POLICY).toContain("script-src 'self'");
    expect(CONTENT_SECURITY_POLICY).toContain("default-src 'self'");
    expect(CONTENT_SECURITY_POLICY).not.toContain('http');
    expect(CONTENT_SECURITY_POLICY).not.toContain("script-src 'self' 'unsafe-inline'");
  });
});
