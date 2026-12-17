import prisma from "@/lib/prisma";

export const STALE_PROCESSING_MS = 15 * 60 * 1000;

function parseRetriedAt(aiFeedbackJson: unknown): Date | null {
  if (
    !aiFeedbackJson ||
    typeof aiFeedbackJson !== "object" ||
    Array.isArray(aiFeedbackJson)
  ) {
    return null;
  }

  const raw = (aiFeedbackJson as Record<string, unknown>).retriedAt;
  if (typeof raw !== "string") return null;

  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function isStaleProcessing(
  startedOrSubmittedAt: Date,
  aiFeedbackJson: unknown,
  now = new Date(),
  thresholdMs = STALE_PROCESSING_MS
): boolean {
  const retriedAt = parseRetriedAt(aiFeedbackJson);
  const activeSince =
    retriedAt && retriedAt.getTime() > startedOrSubmittedAt.getTime()
      ? retriedAt
      : startedOrSubmittedAt;

  return now.getTime() - activeSince.getTime() > thresholdMs;
}

/**
 * Transitions jobs stranded in PROCESSING (e.g. after an abrupt server restart)
 * back to FAILED so admins can run atomic retries from the dashboard.
 */
export async function reclaimStaleProcessingJobs(
  userId?: string,
  now = new Date(),
  thresholdMs = STALE_PROCESSING_MS
): Promise<{ tests: number; writing: number; speaking: number }> {
  const cutoff = new Date(now.getTime() - thresholdMs);
  const userScope = userId ? { userId } : {};

  const [testResult, writingCandidates, speakingCandidates] = await Promise.all([
    prisma.testAttempt.updateMany({
      where: {
        ...userScope,
        status: "PROCESSING",
        updatedAt: { lt: cutoff },
      },
      data: {
        status: "FAILED",
      },
    }),
    prisma.writingSubmission.findMany({
      where: {
        ...userScope,
        status: "PROCESSING",
        submittedAt: { lt: cutoff },
      },
      select: {
        id: true,
        submittedAt: true,
        aiFeedbackJson: true,
      },
      take: 50,
    }),
    prisma.speakingSession.findMany({
      where: {
        ...userScope,
        status: "PROCESSING",
        startedAt: { lt: cutoff },
      },
      select: {
        id: true,
        startedAt: true,
        aiFeedbackJson: true,
      },
      take: 50,
    }),
  ]);

  const staleWritingIds = writingCandidates
    .filter((row) =>
      isStaleProcessing(row.submittedAt, row.aiFeedbackJson, now, thresholdMs)
    )
    .map((row) => row.id);

  const staleSpeakingIds = speakingCandidates
    .filter((row) =>
      isStaleProcessing(row.startedAt, row.aiFeedbackJson, now, thresholdMs)
    )
    .map((row) => row.id);

  const [writingReclaimed, speakingReclaimed] = await Promise.all([
    staleWritingIds.length > 0
      ? prisma.writingSubmission.updateMany({
          where: { id: { in: staleWritingIds }, status: "PROCESSING" },
          data: { status: "FAILED" },
        })
      : Promise.resolve({ count: 0 }),
    staleSpeakingIds.length > 0
      ? prisma.speakingSession.updateMany({
          where: { id: { in: staleSpeakingIds }, status: "PROCESSING" },
          data: { status: "FAILED" },
        })
      : Promise.resolve({ count: 0 }),
  ]);

  return {
    tests: testResult.count,
    writing: writingReclaimed.count,
    speaking: speakingReclaimed.count,
  };
}
