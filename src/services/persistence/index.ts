import type { StateStorage } from 'zustand/middleware';

export const STORAGE_KEY = 'forge:progress:v1';

const memoryFallback = new Map<string, string>();

/**
 * Persistence adapter used by the progress store.
 *
 * Local mode keeps everything in the browser's localStorage, so the full
 * experience works without an external account. An in-memory fallback keeps
 * the app usable when storage is blocked (private mode, quota exceeded).
 *
 * Cloud mode: the `ProgressRepository` interface below is the seam where a
 * Supabase implementation drops in (see `supabase/schema.sql`). The store only
 * needs `getItem`/`setItem`/`removeItem`, so pointing this at a table keyed by
 * `user_id` is a contained change.
 */
export function createForgeStorage(): StateStorage {
  return {
    getItem: (name: string): string | null => {
      try {
        return window.localStorage.getItem(name) ?? memoryFallback.get(name) ?? null;
      } catch {
        return memoryFallback.get(name) ?? null;
      }
    },
    setItem: (name: string, value: string): void => {
      memoryFallback.set(name, value);
      try {
        window.localStorage.setItem(name, value);
      } catch {
        // Storage is full or blocked. Keep the in-memory copy for this session.
      }
    },
    removeItem: (name: string): void => {
      memoryFallback.delete(name);
      try {
        window.localStorage.removeItem(name);
      } catch {
        // Nothing else to do.
      }
    },
  };
}

/** Data-access contract for a future cloud backend. */
export interface ProgressRepository {
  load(userId: string): Promise<Record<string, unknown> | null>;
  save(userId: string, snapshot: Record<string, unknown>): Promise<void>;
  clear(userId: string): Promise<void>;
}
