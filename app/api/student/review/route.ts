export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUserFromRequest } from '@/lib/auth';

interface SnapshotQuestion {
  id: string;
  questionText?: string;
  options?: string[];
  correctAnswer?: string;
}

/** Questions as they were shown in the test, stored on the section when the test started. */
function getSnapshotQuestions(feedback: string | null): SnapshotQuestion[] {
  if (!feedback) return [];
  try {
    const parsed = JSON.parse(feedback);
    return Array.isArray(parsed.questions) ? parsed.questions : [];
  } catch {
    return [];
  }
}

/** The test prefixes question ids with their section (LISTENING_abc); the question bank does not. */
function toBankId(questionId: string, sectionType: string) {
  return questionId.startsWith(`${sectionType}_`)
    ? questionId.slice(sectionType.length + 1)
    : questionId;
}

/**
 * GET /api/student/review?attemptId=<optional>
 *
 * Returns the student's answers for a completed placement test alongside
 * the correct answer and explanation for each objective question, plus
 * AI feedback for writing and speaking sections.
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const attemptId = request.nextUrl.searchParams.get('attemptId');

    // Find the target test attempt (latest completed, or specific one)
    const testAttempt = await prisma.testAttempt.findFirst({
      where: {
        userId: user.id,
        status: 'COMPLETED',
        ...(attemptId ? { id: attemptId } : {}),
      },
      orderBy: { completedAt: 'desc' },
      include: {
        sectionAttempts: {
          orderBy: { sectionType: 'asc' },
          include: {
            objectiveAnswers: true,
            writingResponse: {
              select: {
                content: true,
                wordCount: true,
                feedback: true,
              },
            },
            speakingResponse: {
              select: {
                transcript: true,
                audioUrl: true,
                feedback: true,
              },
            },
          },
        },
      },
    });

    if (!testAttempt) {
      return NextResponse.json(
        { error: 'No completed test found' },
        { status: 404 }
      );
    }

    // Every question shown in each section, including the unanswered ones
    const sectionQuestions = testAttempt.sectionAttempts.map((sa) => {
      const snapshot = getSnapshotQuestions(sa.feedback);
      return snapshot.length > 0
        ? snapshot
        : sa.objectiveAnswers.map((a): SnapshotQuestion => ({ id: a.questionId }));
    });
    const questionIds = testAttempt.sectionAttempts.flatMap((sa, i) =>
      sectionQuestions[i].map((q) => toBankId(q.id, sa.sectionType))
    );

    // Batch-fetch questions with explanations
    const questions = await prisma.question.findMany({
      where: { id: { in: questionIds } },
      select: {
        id: true,
        sectionType: true,
        questionText: true,
        options: true,
        correctAnswer: true,
        explanation: true,
        metadata: true,
      },
    });

    const questionMap = new Map(questions.map((q) => [q.id, q]));

    // Build per-section review data
    const sections = testAttempt.sectionAttempts.map((sa, i) => {
      // Objective sections: vocab, grammar, listening, reading
      const objectiveReview = sectionQuestions[i].map((shown) => {
        const question = questionMap.get(toBankId(shown.id, sa.sectionType));
        const answer = sa.objectiveAnswers.find((a) => a.questionId === shown.id);
        return {
          questionId: shown.id,
          questionText: shown.questionText ?? question?.questionText ?? '',
          options: shown.options ?? question?.options ?? [],
          correctAnswer: shown.correctAnswer ?? question?.correctAnswer ?? '',
          selectedAnswer: answer?.selectedOption ?? '',
          isCorrect: answer?.isCorrect ?? false,
          explanation: question?.explanation ?? null,
          metadata: question?.metadata ?? null,
        };
      });

      return {
        sectionType: sa.sectionType,
        rawScore: sa.rawScore,
        totalQuestions: objectiveReview.length || (sa.writingResponse ? 1 : 0) || (sa.speakingResponse ? 1 : 0),
        correctCount: objectiveReview.filter((q) => q.isCorrect).length,
        questions: objectiveReview.length > 0 ? objectiveReview : undefined,
        // Writing / Speaking: return stored AI feedback
        writingFeedback: sa.writingResponse
          ? {
              essay: sa.writingResponse.content,
              wordCount: sa.writingResponse.wordCount,
              feedback: sa.writingResponse.feedback,
            }
          : undefined,
        speakingFeedback: sa.speakingResponse
          ? {
              transcript: sa.speakingResponse.transcript,
              audioUrl: sa.speakingResponse.audioUrl,
              feedback: sa.speakingResponse.feedback,
            }
          : undefined,
      };
    });

    return NextResponse.json({
      attemptId: testAttempt.id,
      completedAt: testAttempt.completedAt,
      sections,
    });
  } catch (error) {
    console.error('Get student review error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
