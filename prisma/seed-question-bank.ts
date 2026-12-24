import "dotenv/config";
import prisma from "../lib/prisma";
import { grammarBank } from "../lib/question-bank/grammar";
import { readingBank } from "../lib/question-bank/reading";
import { vocabularyBank } from "../lib/question-bank/vocabulary";

/** Adds the questions that are not in the database yet. Existing questions are never changed. */
async function main() {
  const bank = [...vocabularyBank, ...grammarBank, ...readingBank];
  const existing = await prisma.question.findMany({ select: { questionText: true } });
  const known = new Set(existing.map((question) => question.questionText));
  const missing = bank.filter((question) => !known.has(question.questionText));

  await prisma.question.createMany({ data: missing });
  console.log(`✅ ${missing.length} soal ditambahkan, ${bank.length - missing.length} sudah ada.`);
}

main()
  .catch((error) => {
    console.error("❌ Gagal menambah bank soal:", error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
