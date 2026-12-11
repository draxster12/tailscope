// Small HTTP helper: timeout, retry with backoff on 429/5xx, and a
// short-lived on-disk cache so repeated runs don't burn API rate limits.
// Every result carries its source URL and fetch time so the memo can cite it.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CACHE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '.cache');
const DEFAULT_TTL_MS = 5 * 60 * 1000;

export class HttpError extends Error {
  constructor(status, url, body) {
    super(`HTTP ${status} from ${url}${body ? `: ${String(body).slice(0, 200)}` : ''}`);
    this.status = status;
    this.url = url;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function cacheRead(key, ttlMs) {
  try {
    const raw = await readFile(join(CACHE_DIR, key), 'utf8');
    const entry = JSON.parse(raw);
    if (Date.now() - entry.fetchedAt < ttlMs) return entry;
  } catch { /* cache miss */ }
  return null;
}

async function cacheWrite(key, entry) {
  try {
    await mkdir(CACHE_DIR, { recursive: true });
    await writeFile(join(CACHE_DIR, key), JSON.stringify(entry));
  } catch { /* cache is best-effort */ }
}

/**
 * Fetch JSON with retries + cache.
 * Returns { data, source, fetchedAt, cached } — `source` is the exact URL,
 * which the memo cites next to every figure.
 */
export async function fetchJson(url, { headers = {}, ttlMs = DEFAULT_TTL_MS, useCache = true, retries = 3 } = {}) {
  const key = createHash('sha256').update(url).digest('hex') + '.json';
  if (useCache) {
    const hit = await cacheRead(key, ttlMs);
    if (hit) return { data: hit.data, source: url, fetchedAt: hit.fetchedAt, cached: true };
  }

  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { accept: 'application/json', ...headers },
        signal: AbortSignal.timeout(20_000),
      });
      const text = await res.text();
      if (res.status === 429 || res.status >= 500) {
        // Respect Retry-After when present; otherwise exponential backoff.
        const retryAfter = Number(res.headers.get('retry-after'));
        const waitMs = Number.isFinite(retryAfter) && retryAfter > 0
          ? retryAfter * 1000
          : 1000 * 2 ** attempt;
        lastErr = new HttpError(res.status, url, text);
        if (attempt < retries) { await sleep(Math.min(waitMs, 15_000)); continue; }
        throw lastErr;
      }
      if (!res.ok) throw new HttpError(res.status, url, text);
      const data = JSON.parse(text);
      const fetchedAt = Date.now();
      if (useCache) await cacheWrite(key, { data, fetchedAt });
      return { data, source: url, fetchedAt, cached: false };
    } catch (err) {
      if (err instanceof HttpError && err.status < 500 && err.status !== 429) throw err;
      lastErr = err;
      if (attempt < retries) await sleep(1000 * 2 ** attempt);
    }
  }
  throw lastErr;
}

/** POST JSON (Solana JSON-RPC). No caching: on-chain state should be fresh.
 * Public RPC rate-limits hard (429), so backoff starts at 3s. */
export async function postJson(url, body, { retries = 3 } = {}) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(20_000),
      });
      const text = await res.text();
      if (res.status === 429 || res.status >= 500) {
        lastErr = new HttpError(res.status, url, text);
        if (attempt < retries) { await sleep(3000 * 2 ** attempt); continue; }
        throw lastErr;
      }
      if (!res.ok) throw new HttpError(res.status, url, text);
      return { data: JSON.parse(text), source: url, fetchedAt: Date.now(), cached: false };
    } catch (err) {
      if (err instanceof HttpError && err.status < 500 && err.status !== 429) throw err;
      lastErr = err;
      if (attempt < retries) await sleep(1000 * 2 ** attempt);
    }
  }
  throw lastErr;
}
