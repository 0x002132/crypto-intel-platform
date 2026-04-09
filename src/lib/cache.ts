// Global server-side cache that persists across hot reloads in dev mode

interface CacheEntry {
  data: unknown;
  ts: number;
}

const globalCache = globalThis as unknown as {
  __apiCache?: Map<string, CacheEntry>;
};

if (!globalCache.__apiCache) {
  globalCache.__apiCache = new Map();
}

const cache = globalCache.__apiCache;

export function getCached<T>(key: string, ttlMs: number): T | null {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.ts < ttlMs) {
    return entry.data as T;
  }
  return null;
}

export function setCache(key: string, data: unknown): void {
  cache.set(key, { data, ts: Date.now() });
}
