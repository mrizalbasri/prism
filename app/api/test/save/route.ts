import { ownsScoringAudio } from '@/lib/scoring-audio';
export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { SectionType, SectionStatus, TestAttemptStatus } from '@prisma/client';
import prisma from '@/lib/prisma';
import { getCurrentUserFromRequest, createAuditLog } from '@/lib/auth';

import { getTestSettings } from '@/lib/settings';

interface SaveAnswerRequest {
  answers?: Record<string, string>;
  writingResponse?: string;
  speakingResponse?: string;
  speakingAudioUrl?: string;
  currentSection: "vocabulary" | "grammar" | "listening" | "reading" | "writing" | "speaking";
  isCompleted?: boolean;
}

const SECTION_TYPE_MAP: Record<string, SectionType> = {
  vocabulary: SectionType.VOCABULARY,
  grammar: SectionType.GRAMMAR,
  listening: SectionType.LISTENING,
  reading: SectionType.READING,
  writing: SectionType.WRITING,
  speaking: SectionType.SPEAKING,
};

const SECTION_ORDER: SectionType[] = [
  SectionType.VOCABULARY,
  SectionType.GRAMMAR,
  SectionType.LISTENING,
  SectionType.READING,
  SectionType.WRITING,
  SectionType.SPEAKING,
];

async function startNextSectionIfNeeded(
  testAttemptId: string,
  sectionType: SectionType,
): Promise<boolean> {
  const currentIndex = SECTION_ORDER.indexOf(sectionType);
  if (currentIndex === -1 || currentIndex >= SECTION_ORDER.length - 1) {
    return false;
  }

  const nextSectionType = SECTION_ORDER[currentIndex + 1];
  const nextSectionAttempt = await prisma.sectionAttempt.findUnique({
    where: {
      testAttemptId_sectionType: {
        testAttemptId,
        sectionType: nextSectionType,
      },
    },
  });

  if (nextSectionAttempt && nextSectionAttempt.status === SectionStatus.NOT_STARTED) {
    await prisma.sectionAttempt.update({
      where: { id: nextSectionAttempt.id },
      data: {
        status: SectionStatus.IN_PROGRESS,
        startTime: new Date(),
      },
    });
    return true;
  }

  return false;
}

async function isPreviousSectionClosed(
  testAttemptId: string,
  sectionType: SectionType,
): Promise<boolean> {
  const previousSectionType = SECTION_ORDER[SECTION_ORDER.indexOf(sectionType) - 1];
  if (!previousSectionType) return true;

  const previous = await prisma.sectionAttempt.findUnique({
    where: {
      testAttemptId_sectionType: { testAttemptId, sectionType: previousSectionType },
    },
  });
  return previous?.status === SectionStatus.COMPLETED || previous?.status === SectionStatus.TIMED_OUT;
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body: SaveAnswerRequest = await request.json();
    const { answers, writingResponse, speakingResponse, speakingAudioUrl, currentSection, isCompleted = true } = body;

    if (speakingAudioUrl && (typeof speakingAudioUrl !== 'string' || !await ownsScoringAudio(user.id, speakingAudioUrl))) return NextResponse.json({ error: 'Audio access denied' }, { status: 403 });
    if (!currentSection) {
      return NextResponse.json({ error: 'currentSection is required' }, { status: 400 });
    }

    const sectionType = SECTION_TYPE_MAP[currentSection.toLowerCase()];
    if (!sectionType) {
      return NextResponse.json({ error: `Invalid section: ${currentSection}` }, { status: 400 });
    }

    // Find user's active test attempt
    const testAttempt = await prisma.testAttempt.findFirst({
      where: {  
        userId: user.id,
        status: TestAttemptStatus.IN_PROGRESS,
      },
    });

    if (!testAttempt) {
      return NextResponse.json(
        { error: 'No active test attempt found' },
        { status: 404 }
      );
    }

    // Get section attempt
    const sectionAttempt = await prisma.sectionAttempt.findFirst({
      where: {  
        testAttemptId: testAttempt.id,
        sectionType,
      },
    });

    if (!sectionAttempt) {
      return NextResponse.json(
        { error: 'Section attempt not found' },
        { status: 404 }
      );
    }

    if (sectionAttempt.status === SectionStatus.COMPLETED || sectionAttempt.status === SectionStatus.TIMED_OUT) {
      // Closing a section and opening the next are two writes; finish the second if it was interrupted.
      await startNextSectionIfNeeded(testAttempt.id, sectionType);
      return NextResponse.json(
        { error: 'Seksi ini telah selesai atau habis waktunya.', code: sectionAttempt.status },
        { status: 400 }
      );
    }

    // Validate server-side elapsed time with a 30-second grace period for network latency
    if (sectionAttempt.startTime) {
      const settings = await getTestSettings();
      const durationMinutes = settings.durations[sectionType] || 10;
      const maxAllowedSec = durationMinutes * 60 + 30;
      const elapsedSec = Math.floor((Date.now() - new Date(sectionAttempt.startTime).getTime()) / 1000);

      if (elapsedSec > maxAllowedSec) {
        await prisma.sectionAttempt.update({
          where: { id: sectionAttempt.id },
          data: {
            status: SectionStatus.TIMED_OUT,
            endTime: new Date(),
          },
        });

        // Advance the next section so a timeout on an earlier section does not strand the student.
        const advancedToNextSection = await startNextSectionIfNeeded(
          testAttempt.id,
          sectionType,
        );

        return NextResponse.json(
          {
            error: 'Waktu pengerjaan seksi ini telah habis.',
            code: 'TIMED_OUT',
            advancedToNextSection,
          },
          { status: 403 }
        );
      }
    } else {
      // Opening a section reveals its questions, so it has to wait for the previous one to close.
      if (!(await isPreviousSectionClosed(testAttempt.id, sectionType))) {
        return NextResponse.json(
          { error: 'Seksi ini belum dibuka.', code: 'NOT_STARTED' },
          { status: 409 }
        );
      }
      await prisma.sectionAttempt.update({
        where: { id: sectionAttempt.id },
        data: { status: SectionStatus.IN_PROGRESS, startTime: new Date() },
      });
    }

    // ponytail: Parse feedback once outside loop and batch upsert in a single transaction to eliminate N+1 queries
    if (
      (sectionType === SectionType.VOCABULARY ||
        sectionType === SectionType.GRAMMAR ||
        sectionType === SectionType.LISTENING ||
        sectionType === SectionType.READING) &&
      answers &&
      typeof answers === 'object'
    ) {
      const questionsMap = new Map<string, string>();
      if (sectionAttempt.feedback) {
        try {
          const parsed = JSON.parse(sectionAttempt.feedback);
          if (parsed.questions && Array.isArray(parsed.questions)) {
            for (const q of parsed.questions) {
              if (q.id && q.correctAnswer) {
                questionsMap.set(q.id, q.correctAnswer);
              }
            }
          }
        } catch (e) {
          console.error('Error parsing sectionAttempt feedback for answers:', e);
        }
      }

      const upsertOperations = [];
      for (const [questionId, selectedOption] of Object.entries(answers)) {
        // Only save answers for the current section type to keep it clean
        if (questionId.startsWith(sectionType)) {
          const correctAnswer = questionsMap.get(questionId);
          const isCorrect = correctAnswer ? selectedOption === correctAnswer : false;
          const score = isCorrect ? 1 : 0;

          upsertOperations.push(
            prisma.objectiveAnswer.upsert({
              where: {
                sectionAttemptId_questionId: {
                  sectionAttemptId: sectionAttempt.id,
                  questionId: questionId,
                },
              },
              create: {
                sectionAttemptId: sectionAttempt.id,
                questionId: questionId,
                selectedOption: selectedOption,
                isCorrect,
                score,
              },
              update: {
                selectedOption: selectedOption,
                isCorrect,
                score,
              },
            })
          );
        }
      }

      if (upsertOperations.length > 0) {
        await prisma.$transaction(upsertOperations);
      }
    }

    // Save writing response
    if (sectionType === SectionType.WRITING && typeof writingResponse === 'string') {
      await prisma.writingResponse.upsert({
        where: { sectionAttemptId: sectionAttempt.id },
        create: {
          sectionAttemptId: sectionAttempt.id,
          userId: user.id,
          content: writingResponse,
        },
        update: {
          content: writingResponse,
        },
      });
    }

    // Save speaking response
    if (sectionType === SectionType.SPEAKING) {
      await prisma.speakingResponse.upsert({
        where: { sectionAttemptId: sectionAttempt.id },
        create: {
          sectionAttemptId: sectionAttempt.id,
          userId: user.id,
          transcript: speakingResponse || (speakingAudioUrl ? "(Audio recording submitted)" : ""),
          audioUrl: speakingAudioUrl || null,
        },
        update: {
          transcript: speakingResponse || (speakingAudioUrl ? "(Audio recording submitted)" : ""),
          audioUrl: speakingAudioUrl || null,
        },
      });
    }

    if (isCompleted) {
      await prisma.sectionAttempt.update({
        where: { id: sectionAttempt.id },
        data: {
          status: SectionStatus.COMPLETED,
          endTime: sectionAttempt.endTime || new Date(),
        },
      });

      await startNextSectionIfNeeded(testAttempt.id, sectionType);

      // Only record an audit log entry upon explicit section completion to avoid flooding
      // audit_logs on 1.2s debounced keystroke auto-saves during Writing/objective sections.
      await createAuditLog(
        user.id,
        'ANSWERS_SAVED',
        'SectionAttempt',
        sectionAttempt.id,
        { sectionType, isCompleted: true }
      );
    }

    return NextResponse.json(
      {
        message: 'Answers saved successfully',
        sectionAttemptId: sectionAttempt.id,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Save answers error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
