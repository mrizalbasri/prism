import type { NextRequest } from "next/server";
import { getRedisConnection } from "@/lib/queue";

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const MAX_MEMORY_ENTRIES = 5000;
const CLEANUP_INTERVAL_MS = 60_000;

const memoryStore = new Map<string, RateLimitEntry>();
let lastCleanupAt = 0;

function pruneMemoryStore(now: number) {
  if (
    memoryStore.size < MAX_MEMORY_ENTRIES &&
    now - lastCleanupAt < CLEANUP_INTERVAL_MS
  ) {
    return;
  }

  lastCleanupAt = now;
  for (const [key, entry] of memoryStore.entries()) {
    if (now >= entry.resetTime) {
      memoryStore.delete(key);
    }
  }

  while (memoryStore.size >= MAX_MEMORY_ENTRIES) {
    const oldestKey = memoryStore.keys().next().value;
    if (!oldestKey) break;
    memoryStore.delete(oldestKey);
  }
}

function buildRedisKey(namespace: string, key: string): string {
  return `prism:ratelimit:${namespace}:${key}`;
}

/**
 * Extracts the originating client IP from proxy headers without trusting trailing forwarded hops.
 */
export function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "unknown";
}

export async function isRateLimited(
  namespace: string,
  key: string,
  maxAttempts: number
): Promise<boolean> {
  const redis = getRedisConnection();
  const compositeKey = buildRedisKey(namespace, key);

  if (redis) {
    try {
      const raw = await redis.get(compositeKey);
      return raw !== null && Number(raw) >= maxAttempts;
    } catch {
      // Fall back to in-memory tracking when Redis is unreachable.
    }
  }

  const now = Date.now();
  pruneMemoryStore(now);
  const entry = memoryStore.get(compositeKey);
  if (!entry) return false;

  if (now >= entry.resetTime) {
    memoryStore.delete(compositeKey);
    return false;
  }

  return entry.count >= maxAttempts;
}

export async function recordRateLimitAttempt(
  namespace: string,
  key: string,
  windowMs: number
): Promise<number> {
  const redis = getRedisConnection();
  const compositeKey = buildRedisKey(namespace, key);

  if (redis) {
    try {
      const count = await redis.incr(compositeKey);
      if (count === 1) {
        await redis.pexpire(compositeKey, windowMs);
      }
      return count;
    } catch {
      // Fall back to in-memory tracking when Redis is unreachable.
    }
  }

  const now = Date.now();
  pruneMemoryStore(now);
  const existing = memoryStore.get(compositeKey);
  if (!existing || now >= existing.resetTime) {
    memoryStore.set(compositeKey, { count: 1, resetTime: now + windowMs });
    return 1;
  }

  existing.count += 1;
  return existing.count;
}

export async function clearRateLimit(
  namespace: string,
  key: string
): Promise<void> {
  const redis = getRedisConnection();
  const compositeKey = buildRedisKey(namespace, key);

  memoryStore.delete(compositeKey);

  if (redis) {
    try {
      await redis.del(compositeKey);
    } catch {
      // Ignore Redis errors on best-effort clear.
    }
  }
}

/**
 * Atomically checks and increments a rate limit counter for endpoints where every request counts.
 */
export async function consumeRateLimit(
  namespace: string,
  key: string,
  maxAttempts: number,
  windowMs: number
): Promise<{ limited: boolean; count: number }> {
  const redis = getRedisConnection();
  const compositeKey = buildRedisKey(namespace, key);

  if (redis) {
    try {
      const count = await redis.incr(compositeKey);
      if (count === 1) {
        await redis.pexpire(compositeKey, windowMs);
      }
      return { limited: count > maxAttempts, count };
    } catch {
      // Fall back to in-memory tracking when Redis is unreachable.
    }
  }

  const now = Date.now();
  pruneMemoryStore(now);
  const existing = memoryStore.get(compositeKey);
  if (!existing || now >= existing.resetTime) {
    memoryStore.set(compositeKey, { count: 1, resetTime: now + windowMs });
    return { limited: 1 > maxAttempts, count: 1 };
  }

  existing.count += 1;
  return { limited: existing.count > maxAttempts, count: existing.count };
}

export function resetInMemoryRateLimits(): void {
  memoryStore.clear();
  lastCleanupAt = 0;
}
