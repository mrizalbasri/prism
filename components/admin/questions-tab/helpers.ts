import type { ListeningAudioGroup, QuestionRow, QuestionSectionType } from "./types";

export function getSectionTitle(fixedSection?: QuestionSectionType): string {
  if (fixedSection === "VOCABULARY") return "Bank Soal: Vocabulary";
  if (fixedSection === "GRAMMAR") return "Bank Soal: Grammar";
  if (fixedSection === "LISTENING") return "Bank Soal: Listening";
  if (fixedSection === "READING") return "Bank Soal: Reading";
  return "Kelola Bank Soal";
}

export function getSectionDesc(fixedSection?: QuestionSectionType): string {
  if (fixedSection === "VOCABULARY") return "Tambahkan, ubah, atau buat otomatis soal-soal Vocabulary.";
  if (fixedSection === "GRAMMAR") return "Tambahkan, ubah, atau buat otomatis soal-soal Grammar.";
  if (fixedSection === "LISTENING") return "Tambahkan, ubah, atau buat otomatis soal-soal Listening berbasis audio.";
  if (fixedSection === "READING") return "Tambahkan, ubah, atau buat otomatis soal-soal Reading beserta passage.";
  return "Tambahkan, ubah, atau hapus soal placement test untuk modul Vocabulary, Grammar, Reading, dan Listening.";
}

export function groupListeningQuestions(questions: QuestionRow[]): ListeningAudioGroup[] {
  const groupsMap = new Map<string, QuestionRow[]>();
  questions.forEach((q) => {
    const audioUrl = q.metadata?.audioUrl || "";
    if (!groupsMap.has(audioUrl)) {
      groupsMap.set(audioUrl, []);
    }
    groupsMap.get(audioUrl)!.push(q);
  });

  return Array.from(groupsMap.entries()).map(([audioUrl, qs]) => {
    const firstQ = qs[0];
    const difficulty = firstQ.difficulty;
    const textLower = firstQ.questionText.toLowerCase();

    let topic = "Audio Clip";
    if (textLower.includes("hotel") || textLower.includes("reception") || textLower.includes("check")) {
      topic = "Hotel Check-in Dialogue";
    } else if (textLower.includes("academic") || textLower.includes("lecture") || textLower.includes("professor")) {
      topic = "Academic Lecture / Conversation";
    } else if (textLower.includes("orientation")) {
      topic = "Student Orientation Guide";
    } else if (textLower.includes("wind") || textLower.includes("energy") || textLower.includes("geothermal")) {
      topic = "Renewable Energy Discussion";
    } else {
      topic = `Listening Conversation`;
    }

    return {
      audioUrl,
      difficulty,
      topic,
      questions: qs.sort((a, b) => a.id.localeCompare(b.id)),
    };
  });
}
