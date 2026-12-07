import { describe, expect, it } from "vitest";
import {
  ComprehensionSubmissionError,
  gradeComprehensionSubmission,
  isValidPracticeAudioUrl,
  listeningTrackAdminSchema,
  MAX_TRANSCRIPT_LENGTH,
  readingPassageAdminSchema,
  stripListeningQuestionAnswers,
  stripReadingQuestionAnswers,
} from "@/lib/comprehension-practice";
import {
  seedListeningTracks,
  seedReadingPassages,
} from "@/lib/comprehension-seed-data";

describe("comprehension-practice pure engine", () => {
  const sampleQuestions = [
    {
      id: "q2",
      orderIndex: 1,
      questionText: "Second question?",
      options: ["A", "B"],
      correctAnswer: "B",
      explanation: "B benar",
      evidenceQuote: "quote two",
      skillTag: "Inference",
    },
    {
      id: "q1",
      orderIndex: 0,
      questionText: "First question?",
      options: ["X", "Y"],
      correctAnswer: "X",
      explanation: "X benar",
      evidenceQuote: "quote one",
      skillTag: "Main Idea",
    },
  ];

  it("strips correctAnswer, explanation, and evidenceQuote and sorts by orderIndex", () => {
    const sanitizedReading = stripReadingQuestionAnswers(sampleQuestions);
    expect(sanitizedReading.map((q) => q.id)).toEqual(["q1", "q2"]);
    expect(sanitizedReading[0]).not.toHaveProperty("correctAnswer");
    expect(sanitizedReading[0]).not.toHaveProperty("explanation");
    expect(sanitizedReading[0]).not.toHaveProperty("evidenceQuote");

    const sanitizedListening = stripListeningQuestionAnswers(sampleQuestions);
    expect(sanitizedListening.map((q) => q.id)).toEqual(["q1", "q2"]);
    expect(sanitizedListening[0]).not.toHaveProperty("correctAnswer");
  });

  it("grades 100%, 50%, and 0% accurately with ordered review items", () => {
    const full = gradeComprehensionSubmission(sampleQuestions, { q1: "X", q2: "B" });
    expect(full.score).toBe(100);
    expect(full.correctCount).toBe(2);
    expect(full.totalQuestions).toBe(2);
    expect(full.reviewItems.map((r) => r.questionId)).toEqual(["q1", "q2"]);
    expect(full.reviewItems[0].isCorrect).toBe(true);
    expect(full.reviewItems[0].evidenceQuote).toBe("quote one");

    const half = gradeComprehensionSubmission(sampleQuestions, { q1: "X", q2: "A" });
    expect(half.score).toBe(50);
    expect(half.correctCount).toBe(1);
    expect(half.reviewItems[1].isCorrect).toBe(false);

    const zero = gradeComprehensionSubmission(sampleQuestions, { q1: "Y", q2: "A" });
    expect(zero.score).toBe(0);
    expect(zero.correctCount).toBe(0);
  });

  it("rejects unknown question IDs and incomplete answers", () => {
    expect(() =>
      gradeComprehensionSubmission(sampleQuestions, { q1: "X", q2: "B", evil: "Z" })
    ).toThrow(ComprehensionSubmissionError);

    expect(() =>
      gradeComprehensionSubmission(sampleQuestions, { q1: "X" })
    ).toThrow(ComprehensionSubmissionError);

    expect(() => gradeComprehensionSubmission([], {})).toThrow(
      ComprehensionSubmissionError
    );
  });

  it("validates practice audio URLs safely", () => {
    expect(isValidPracticeAudioUrl(null)).toBe(true);
    expect(isValidPracticeAudioUrl("")).toBe(true);
    expect(isValidPracticeAudioUrl("/uploads/audio/sample.mp3")).toBe(true);
    expect(isValidPracticeAudioUrl("https://cdn.example.com/audio.wav")).toBe(true);
    expect(isValidPracticeAudioUrl("javascript:alert(1)")).toBe(false);
    expect(isValidPracticeAudioUrl("//evil.com/a.mp3")).toBe(false);
    expect(isValidPracticeAudioUrl("/uploads/../etc/passwd")).toBe(false);
  });

  it("rejects invalid admin payloads (correctAnswer outside options, duplicate options, transcript too long)", () => {
    const badReading = readingPassageAdminSchema.safeParse({
      title: "Valid Title",
      description: "Valid description here",
      category: "ACADEMIC",
      level: "BEGINNER",
      passageText: "A".repeat(60),
      questions: [
        {
          questionText: "What is A?",
          options: ["One", "Two"],
          correctAnswer: "Three",
          explanation: "Explanation here",
        },
      ],
    });
    expect(badReading.success).toBe(false);

    const duplicateOptions = readingPassageAdminSchema.safeParse({
      title: "Valid Title",
      description: "Valid description here",
      category: "ACADEMIC",
      level: "BEGINNER",
      passageText: "A".repeat(60),
      questions: [
        {
          questionText: "What is A?",
          options: ["Same", "Same"],
          correctAnswer: "Same",
          explanation: "Explanation here",
        },
      ],
    });
    expect(duplicateOptions.success).toBe(false);

    const longTranscript = listeningTrackAdminSchema.safeParse({
      title: "Listening Track",
      description: "Track description here",
      category: "LECTURE",
      level: "INTERMEDIATE",
      audioUrl: null,
      transcript: "W".repeat(MAX_TRANSCRIPT_LENGTH + 1),
      questions: [
        {
          questionText: "Question text?",
          options: ["Opt A", "Opt B"],
          correctAnswer: "Opt A",
          explanation: "Explanation here",
        },
      ],
    });
    expect(longTranscript.success).toBe(false);
  });

  it("verifies all seeded Reading passages and Listening tracks pass validation and evidence quotes match", () => {
    expect(seedReadingPassages.length).toBeGreaterThanOrEqual(6);
    for (const passage of seedReadingPassages) {
      const parsed = readingPassageAdminSchema.safeParse(passage);
      expect(parsed.success).toBe(true);
      for (const q of passage.questions) {
        expect(passage.passageText.toLowerCase()).toContain(q.evidenceQuote.toLowerCase());
      }
    }

    expect(seedListeningTracks.length).toBeGreaterThanOrEqual(6);
    for (const track of seedListeningTracks) {
      const parsed = listeningTrackAdminSchema.safeParse(track);
      expect(parsed.success).toBe(true);
      expect(track.transcript.length).toBeLessThanOrEqual(MAX_TRANSCRIPT_LENGTH);
    }
  });
});
