import { Queue } from "bullmq";
import Redis from "ioredis";

export type AIScoringJobData =
  | { type: "TEST_SCORING"; testAttemptId: string }
  | {
      type: "WRITING_SCORING";
      submissionId: string;
      responseText: string;
      promptText: string;
      rubric: unknown;
    }
  | {
      type: "SPEAKING_SCORING";
      sessionId: string;
      transcriptText: string;
      scenarioTitle: string;
      scenarioDescription: string;
      rubric: unknown;
      audioUrl?: string;
    };

const REDIS_URL = process.env.REDIS_URL;

let redisConnection: Redis | null = null;
let failFastRedis: Redis | null = null;
let aiScoringQueue: Queue<AIScoringJobData> | null = null;

// ponytail: gracefully detect Redis; fallback to Next.js in-process handler if Redis is not configured
export function isRedisAvailable(): boolean {
  return Boolean(REDIS_URL);
}

export function getRedisConnection(): Redis | null {
  if (!isRedisAvailable()) return null;
  if (!redisConnection) {
    redisConnection = new Redis(REDIS_URL!, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
      lazyConnect: true,
    });
  }
  return redisConnection;
}

/**
 * Connection for request handlers. BullMQ needs `maxRetriesPerRequest: null`, which makes
 * commands wait forever while Redis is down; this one rejects quickly so callers can fall back.
 */
export function getFailFastRedis(): Redis | null {
  if (!isRedisAvailable()) return null;
  if (!failFastRedis) {
    failFastRedis = new Redis(REDIS_URL!, {
      maxRetriesPerRequest: 1,
      connectTimeout: 1000,
      commandTimeout: 1000,
      lazyConnect: true,
    });
    // Command rejections are handled by callers; without a listener ioredis logs every retry.
    failFastRedis.on("error", () => {});
  }
  return failFastRedis;
}

export function getAIScoringQueue(): Queue<AIScoringJobData> | null {
  const conn = getRedisConnection();
  if (!conn) return null;
  if (!aiScoringQueue) {
    aiScoringQueue = new Queue<AIScoringJobData>("ai-scoring", {
      connection: conn,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 2000,
        },
        removeOnComplete: true,
        removeOnFail: false,
      },
    });
  }
  return aiScoringQueue;
}

/**
 * Enqueue an AI scoring job with automatic retry when Redis is active,
 * or gracefully fallback to execution in the current process.
 */
export async function enqueueAIScoring(
  data: AIScoringJobData,
  fallbackExecutor: () => Promise<void>
): Promise<void> {
  const queue = getAIScoringQueue();
  if (queue) {
    try {
      // queue.add() never settles while Redis is down, so confirm it is reachable first.
      await getFailFastRedis()?.ping();
      await queue.add(data.type, data);
      return;
    } catch (err) {
      console.warn("BullMQ enqueue failed, executing with fallback:", err);
    }
  }

  // Fallback to in-process execution (Next.js after or promise)
  await fallbackExecutor();
}
