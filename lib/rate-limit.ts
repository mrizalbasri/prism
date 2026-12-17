import type { NextRequest } from "next/server";
import { getFailFastRedis } from "@/lib/queue";

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const MAX_MEMORY_ENTRIES = 5000;
const CLEANUP_INTERVAL_MS = 60_000;

const memoryStore = new Map<string, RateLimitEntry>();
let lastCleanupAt = 0;

const REDIS_RETRY_AFTER_MS = 30_000;
let redisDownUntil = 0;

type RedisClient = NonNullable<ReturnType<typeof getFailFastRedis>>;

/** Runs a Redis operation, or returns null so the caller uses the in-memory store. */
async function tryRedis<T>(
  operation: (redis: RedisClient) => Promise<T>
): Promise<{ value: T } | null> {
  if (Date.now() < redisDownUntil) return null;
  const redis = getFailFastRedis();
  if (!redis) return null;

  try {
    return { value: await operation(redis) };
  } catch (error) {
    // Skip Redis for a while so an outage does not add a timeout to every request.
    redisDownUntil = Date.now() + REDIS_RETRY_AFTER_MS;
    console.warn("Rate limiter: Redis unavailable, using in-memory store.", error);
    return null;
  }
}

// INCR and PEXPIRE run atomically so a counter can never be left without an expiry.
const INCREMENT_SCRIPT = `
local count = redis.call("INCR", KEYS[1])
if redis.call("PTTL", KEYS[1]) < 0 then
  redis.call("PEXPIRE", KEYS[1], ARGV[1])
end
return count
`;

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

function getTrustedProxyCount(): number {
  const configured = Number(process.env.TRUSTED_PROXY_COUNT);
  return Number.isInteger(configured) && configured > 0 ? configured : 1;
}

/**
 * Returns the client IP as reported by our own proxy. Proxies append to X-Forwarded-For, so
 * entries on the left can be forged by the client; only the rightmost
 * TRUSTED_PROXY_COUNT entries (default 1) were written by infrastructure we control.
 */
export function getClientIp(request: NextRequest): string {
  const hops = (request.headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((hop) => hop.trim())
    .filter(Boolean);
  if (hops.length === 0) return "unknown";
  return hops[Math.max(0, hops.length - getTrustedProxyCount())];
}

export async function isRateLimited(
  namespace: string,
  key: string,
  maxAttempts: number
): Promise<boolean> {
  const compositeKey = buildRedisKey(namespace, key);

  const stored = await tryRedis((redis) => redis.get(compositeKey));
  if (stored) return Number(stored.value ?? 0) >= maxAttempts;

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
  const compositeKey = buildRedisKey(namespace, key);

  const stored = await tryRedis((redis) =>
    redis.eval(INCREMENT_SCRIPT, 1, compositeKey, windowMs)
  );
  if (stored) return Number(stored.value);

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
  const compositeKey = buildRedisKey(namespace, key);
  memoryStore.delete(compositeKey);
  await tryRedis((redis) => redis.del(compositeKey));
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
  const count = await recordRateLimitAttempt(namespace, key, windowMs);
  return { limited: count > maxAttempts, count };
}

export function resetInMemoryRateLimits(): void {
  memoryStore.clear();
  lastCleanupAt = 0;
  redisDownUntil = 0;
}
