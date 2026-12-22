import { loadEnv, type Plugin } from 'vite';
import { apiHandler, CONTENT_SECURITY_POLICY, requestRejection } from './localApi';
import type { EnvMap } from './explainer';

export { CONTENT_SECURITY_POLICY, requestRejection };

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
      server.middlewares.use('/api', (req, res, next) => {
        const url = (req.url ?? '').split('?')[0] ?? '';
        if (!apiHandler(req, res, url, env)) next();
      });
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
      server.middlewares.use('/api', (req, res, next) => {
        const url = (req.url ?? '').split('?')[0] ?? '';
        if (!apiHandler(req, res, url, env)) next();
      });
    },
  };
}
