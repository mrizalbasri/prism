export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUserFromRequest } from "@/lib/auth";
import {
  type KeyVocabularyItem,
  stripReadingQuestionAnswers,
} from "@/lib/comprehension-practice";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "STUDENT" || !user.hasModuleAccess) {
      return NextResponse.json(
        { error: "Akses modul terkunci. Butuh token dosen." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const passage = await prisma.readingPassage.findFirst({
      where: { id, isActive: true },
      include: {
        questions: {
          orderBy: { orderIndex: "asc" },
          select: {
            id: true,
            orderIndex: true,
            questionText: true,
            options: true,
            skillTag: true,
          },
        },
      },
    });

    if (!passage) {
      return NextResponse.json({ error: "Bacaan tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json(
      {
        passage: {
          id: passage.id,
          title: passage.title,
          description: passage.description,
          category: passage.category,
          level: passage.level,
          passageText: passage.passageText,
          estimatedMinutes: passage.estimatedMinutes,
          keyVocabulary: Array.isArray(passage.keyVocabulary)
            ? (passage.keyVocabulary as unknown as KeyVocabularyItem[])
            : [],
          questions: stripReadingQuestionAnswers(passage.questions),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/reading/passages/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
