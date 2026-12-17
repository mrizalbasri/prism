import { SectionStatus, SectionType, TestAttemptStatus } from "@prisma/client";

export const TEST_TIME_GRACE_SECONDS = 30;

export type TimedSection = {
  id: string;
  sectionType: SectionType;
  status: SectionStatus;
  startTime: Date | null;
};

export function isSubmissionLocked(status: TestAttemptStatus): boolean {
  return (
    status === TestAttemptStatus.SUBMITTED ||
    status === TestAttemptStatus.PROCESSING ||
    status === TestAttemptStatus.COMPLETED
  );
}

export function isSectionOverdue(
  section: TimedSection,
  durations: Partial<Record<SectionType, number>>,
  now = new Date(),
): boolean {
  if (
    section.status === SectionStatus.COMPLETED ||
    section.status === SectionStatus.TIMED_OUT ||
    !section.startTime
  ) {
    return false;
  }

  const durationMinutes = durations[section.sectionType];
  if (!durationMinutes) return false;

  const elapsedSeconds = Math.floor(
    (now.getTime() - section.startTime.getTime()) / 1000,
  );
  return elapsedSeconds > durationMinutes * 60 + TEST_TIME_GRACE_SECONDS;
}

export function findExpiredSection(
  sections: TimedSection[],
  durations: Partial<Record<SectionType, number>>,
  now = new Date(),
): TimedSection | null {
  for (const section of sections) {
    if (section.status === SectionStatus.TIMED_OUT) {
      return section;
    }
    if (isSectionOverdue(section, durations, now)) {
      return section;
    }
  }

  return null;
}
