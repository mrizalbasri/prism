import { readScoringAudio } from "@/lib/scoring-audio";
import { DEFAULT_GEMINI_MODEL, GEMINI_AUDIO_KEY_MISSING, getGeminiAudioConfig } from "@/lib/gemini";
import { SectionType } from "@prisma/client";
import prisma from "@/lib/prisma";

/**
 * Scoring weights as per SRS requirements
 */
export const SECTION_WEIGHTS = {
  VOCABULARY: 0.15,
  GRAMMAR: 0.15,
  LISTENING: 0.15,
  READING: 0.2,
  WRITING: 0.2,
  SPEAKING: 0.15,
};

/**
 * Time limits in seconds as per SRS requirements
 */
export const TIME_LIMITS = {
  VOCABULARY: 480, // 8 minutes
  GRAMMAR: 480, // 8 minutes
  LISTENING: 600, // 10 minutes
  READING: 720, // 12 minutes
  WRITING: 600, // 10 minutes
  SPEAKING: 420, // 7 minutes
};

/**
 * Proficiency level thresholds
 */
export enum ProficiencyLevel {
  BEGINNER = "BEGINNER", // 0-49
  INTERMEDIATE = "INTERMEDIATE", // 50-74
  ADVANCED = "ADVANCED", // 75-100
}

/**
 * Determine proficiency level based on total score
 */
export function getProficiencyLevel(totalScore: number): ProficiencyLevel {
  if (totalScore < 50) return ProficiencyLevel.BEGINNER;
  if (totalScore < 75) return ProficiencyLevel.INTERMEDIATE;
  return ProficiencyLevel.ADVANCED;
}

/**
 * Map total score to CEFR level
 */
export function getCefrLevel(totalScore: number): string {
  if (totalScore < 30) return 'A1';
  if (totalScore < 50) return 'A2';
  if (totalScore < 60) return 'B1';
  if (totalScore < 75) return 'B2';
  if (totalScore < 90) return 'C1';
  return 'C2';
}

/**
 * Calculate raw score for objective section (Vocabulary, Grammar, Reading)
 */
export async function calculateObjectiveScore(
  sectionAttemptId: string,
): Promise<number> {
  const sectionAttempt = await prisma.sectionAttempt.findUnique({
    where: { id: sectionAttemptId },
  });

  if (!sectionAttempt) return 0;

  const answers = await prisma.objectiveAnswer.findMany({
    where: { sectionAttemptId },
  });

  let totalQuestions = 15; // default fallback
  if (sectionAttempt.feedback) {
    try {
      const parsed = JSON.parse(sectionAttempt.feedback);
      if (parsed.questions && Array.isArray(parsed.questions)) {
        totalQuestions = parsed.questions.length;
      }
    } catch (e) {
      console.error("Error parsing feedback for totalQuestions:", e);
    }
  }

  if (totalQuestions === 0) return 0;

  const correctCount = answers.filter((a: { isCorrect: boolean }) => a.isCorrect).length;

  // Raw score is percentage (0-100)
  return (correctCount / totalQuestions) * 100;
}

/**
 * Calculate raw score using pre-fetched database data to avoid N+1 queries.
 */
export function calculateObjectiveScoreFromData(
  feedback: string | null,
  objectiveAnswers: Array<{ isCorrect: boolean }>,
): number {
  let totalQuestions = 15; // default fallback
  if (feedback) {
    try {
      const parsed = JSON.parse(feedback);
      if (parsed.questions && Array.isArray(parsed.questions)) {
        totalQuestions = parsed.questions.length;
      }
    } catch (e) {
      console.error("Error parsing feedback for totalQuestions:", e);
    }
  }

  if (totalQuestions === 0) return 0;

  const correctCount = objectiveAnswers.filter((a) => a.isCorrect).length;

  // Raw score is percentage (0-100)
  return (correctCount / totalQuestions) * 100;
}

/**
 * Calculate weighted score for a section
 */
export function calculateWeightedScore(
  rawScore: number,
  sectionType: SectionType,
): number {
  const weight = SECTION_WEIGHTS[sectionType];
  return rawScore * weight;
}

/**
 * Calculate final total score from all section scores
 */
export interface SectionScores {
  vocabulary: number;
  grammar: number;
  listening: number;
  reading: number;
  writing: number;
  speaking: number;
}

export function calculateTotalScore(scores: SectionScores): number {
  return (
    (scores.vocabulary || 0) * SECTION_WEIGHTS.VOCABULARY +
    (scores.grammar || 0) * SECTION_WEIGHTS.GRAMMAR +
    (scores.listening || 0) * SECTION_WEIGHTS.LISTENING +
    (scores.reading || 0) * SECTION_WEIGHTS.READING +
    (scores.writing || 0) * SECTION_WEIGHTS.WRITING +
    (scores.speaking || 0) * SECTION_WEIGHTS.SPEAKING
  );
}

/**
 * Score objective answer (Vocabulary, Grammar, Reading)
 */
export async function scoreObjectiveAnswer(
  sectionAttemptId: string,
  questionId: string,
  selectedOption: string,
): Promise<{ isCorrect: boolean; score: number }> {
  // Get the section attempt to read feedback JSON
  const sectionAttempt = await prisma.sectionAttempt.findUnique({
    where: { id: sectionAttemptId },
  });

  if (!sectionAttempt || !sectionAttempt.feedback) {
    throw new Error("Section attempt or questions not found");
  }

  const feedbackJson = JSON.parse(sectionAttempt.feedback);
  const questions = (feedbackJson.questions || []) as { id: string; correctAnswer: string }[];
  const question = questions.find((q) => q.id === questionId);

  if (!question) {
    throw new Error(`Question ${questionId} not found in section attempt`);
  }

  const isCorrect = selectedOption === question.correctAnswer;
  const score = isCorrect ? 1 : 0;

  return { isCorrect, score };
}

export function parseAiJson(text: string): { score: number; feedback: Record<string, unknown> } {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("Invalid AI scoring response");
  const parsed = JSON.parse(match[0]);
  const valid = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100;
  if (!valid(parsed.score)) throw new Error("Invalid AI score");
  const feedback: Record<string, unknown> = parsed.feedback && typeof parsed.feedback === "object" && !Array.isArray(parsed.feedback) ? { ...parsed.feedback } : {};
  for (const key of ["grammarScore", "clarityScore", "structureScore", "fluencyScore", "pronunciationScore"]) {
    for (const source of [parsed, feedback]) {
      if (key in source && !valid(source[key])) throw new Error("Invalid AI component score");
    }
    if (key in parsed) feedback[key] = parsed[key];
  }
  if (typeof parsed.transcript === "string") feedback.transcript = parsed.transcript;
  return { score: parsed.score, feedback };
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, errorMessage = "Request timed out"): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(errorMessage)), timeoutMs);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timeoutId));
}

const TEXT_SCORING_TIMEOUT_MS = 15_000;
// Scoring runs in the background, and a recording takes longer to upload and transcribe.
const AUDIO_SCORING_TIMEOUT_MS = 60_000;

async function runGeminiScoringWithFallback(
  scoringPrompt: string,
  preferredModel: string,
  fallbackModel = DEFAULT_GEMINI_MODEL,
  audioData?: { data: string; mimeType: string },
): Promise<{ score: number; feedback: Record<string, unknown> }> {
  const apiKey = audioData ? getGeminiAudioConfig()?.apiKey : process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(audioData ? GEMINI_AUDIO_KEY_MISSING : "GEMINI_API_KEY is missing");
  }
  const timeoutMs = audioData ? AUDIO_SCORING_TIMEOUT_MS : TEXT_SCORING_TIMEOUT_MS;

  const baseUrl = process.env.GEMINI_BASE_URL;

  // 1. If GEMINI_BASE_URL is set, route through the custom OpenAI-compatible proxy (for text-only requests)
  if (baseUrl && !audioData) {
    const modelToUse = preferredModel;
    const messages = [
      {
        role: "user",
        content: [] as unknown[]
      }
    ];

    messages[0].content.push({
      type: "text",
      text: scoringPrompt
    });

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      signal: AbortSignal.timeout(15000),
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: modelToUse,
        messages,
        temperature: 0.1,
        stream: false,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini Proxy failed: ${response.status} - ${errText}`);
    }

    const data = await response.json();
    const text = data.choices[0].message.content || "";
    return parseAiJson(text);
  }

  // 2. Otherwise, use the official Google SDK
  const { GoogleGenerativeAI } = await import("@google/generative-ai");
  const genAI = new GoogleGenerativeAI(apiKey);

  const generationConfig = {
    responseMimeType: "application/json",
    temperature: 0.1,
  };

  try {
    const primary = genAI.getGenerativeModel({ 
      model: preferredModel,
      generationConfig,
    });
    const parts: (string | { inlineData: { data: string; mimeType: string } })[] = [];
    if (audioData) {
      parts.push({
        inlineData: audioData,
      });
    }
    parts.push(scoringPrompt);
    const primaryResult = await withTimeout(primary.generateContent(parts), timeoutMs, "Primary Gemini model timed out");
    const primaryText = primaryResult.response.text();
    return parseAiJson(primaryText);
  } catch (primaryError) {
    if (preferredModel === fallbackModel) throw primaryError;

    // If requested model is a Live model and not compatible with text endpoint,
    // fallback to a stable text model while preserving feature availability.
    console.warn("Primary model failed, trying fallback model", {
      preferredModel,
      fallbackModel,
      primaryError,
    });

    const fallback = genAI.getGenerativeModel({ 
      model: fallbackModel,
      generationConfig,
    });
    const parts: (string | { inlineData: { data: string; mimeType: string } })[] = [];
    if (audioData) {
      parts.push({
        inlineData: audioData,
      });
    }
    parts.push(scoringPrompt);
    const fallbackResult = await withTimeout(fallback.generateContent(parts), timeoutMs, "Fallback Gemini model timed out");
    const fallbackText = fallbackResult.response.text();
    const parsed = parseAiJson(fallbackText);

    return {
      score: parsed.score,
      feedback: {
        ...parsed.feedback,
        modelFallback: {
          requested: preferredModel,
          used: fallbackModel,
        },
      },
    };
  }
}
async function runMiniMaxScoring(
  scoringPrompt: string,
  modelName: string,
): Promise<{ score: number; feedback: Record<string, unknown> }> {
  const apiKey = process.env.MINIMAX_API_KEY;
  if (!apiKey) {
    throw new Error("MINIMAX_API_KEY is missing");
  }
  const baseUrl = process.env.MINIMAX_BASE_URL || "https://api.tokenrouter.com/v1";

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    signal: AbortSignal.timeout(15000),
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: modelName,
      messages: [
        { role: "user", content: scoringPrompt }
      ],
      temperature: 0.1,
      stream: false,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`MiniMax API failed: ${response.status} - ${errText}`);
  }

  const data = await response.json();
  const text = data.choices[0].message.content;
  return parseAiJson(text);
}

/**
 * AI Scoring for Writing (using MiniMax first, fallback to Google Gemini)
 */
export async function scoreWritingWithAI(
  responseText: string,
  promptText: string,
  rubric?: unknown,
): Promise<{ score: number; feedback: Record<string, unknown> }> {
  const scoringPrompt = `
You are an English language assessment expert. Score the following student writing response.

PROMPT:
${promptText}

STUDENT RESPONSE:
${responseText}

RUBRIC:
${rubric ? JSON.stringify(rubric, null, 2) : "Standard academic writing criteria"}

Please evaluate the response and provide:
1. A score from 0-100
2. Feedback in Indonesian language covering:
   - Grammar and sentence structure
   - Vocabulary usage
   - Content relevance and completeness
   - Organization and coherence
   - Specific suggestions for improvement

Return your response in JSON format:
{
  "score": <number 0-100 for overall score>,
  "grammarScore": <number 0-100 for grammar quality>,
  "clarityScore": <number 0-100 for content clarity and relevance>,
  "structureScore": <number 0-100 for organization/coherence>,
  "feedback": {
    "grammar": "<feedback in Indonesian>",
    "vocabulary": "<feedback in Indonesian>",
    "content": "<feedback in Indonesian>",
    "organization": "<feedback in Indonesian>",
    "suggestions": ["<suggestion 1>", "<suggestion 2>", ...]
  }
}
`

  try {
    // 1. Try MiniMax (TokenRouter) first for Writing
    if (process.env.MINIMAX_API_KEY) {
      try {
        const modelName = process.env.MINIMAX_MODEL || "MiniMax-M3";
        return await runMiniMaxScoring(scoringPrompt, modelName);
      } catch (minimaxError) {
        console.warn("Writing assessment: MiniMax failed, trying Gemini as fallback...", minimaxError);
      }
    }

    // 2. Fallback to Gemini
    if (process.env.GEMINI_API_KEY) {
      const modelName = process.env.GEMINI_WRITING_MODEL || DEFAULT_GEMINI_MODEL;
      return await runGeminiScoringWithFallback(
        scoringPrompt,
        modelName,
        DEFAULT_GEMINI_MODEL,
      );
    }

    throw new Error("No AI API keys configured");
  } catch (error) {
    console.error("AI scoring error:", error);
    throw new Error("Penilaian AI gagal. Jawaban tersimpan dan dapat dinilai ulang.", { cause: error });
  }
}

/**
 * AI Scoring for Speaking (using Google Gemini first, fallback to MiniMax)
 */
export async function scoreSpeakingWithAI(
  transcriptText: string,
  promptText: string,
  rubric?: unknown,
  audioUrl?: string,
): Promise<{ score: number; feedback: Record<string, unknown> }> {
  const audioData = audioUrl ? await readScoringAudio(audioUrl) : undefined;
  const hasTranscript = Boolean(transcriptText?.trim()) && !["(Audio recording submitted)", "Transcription completed by AI."].includes(transcriptText.trim());
  if (!audioData && !hasTranscript) throw new Error("Speaking response is unavailable");
  const scoringPrompt = `
You are an English language speaking assessment expert. Score the following student speaking response based on the transcript and/or the audio recording.

PROMPT:
${promptText}

${audioData ? `Please transcribe the audio recording and include it in the "transcript" field of the JSON output.` : `STUDENT TRANSCRIPT:
${transcriptText}`}

RUBRIC:
${rubric ? JSON.stringify(rubric, null, 2) : "Standard speaking assessment criteria"}

Please evaluate the response and provide:
1. A score from 0-100
2. Feedback in Indonesian language covering:
   - Grammar and sentence structure
   - Vocabulary usage and appropriateness
   - Content relevance and completeness
   - Fluency and coherence (based on transcript and/or audio)
   - Specific suggestions for improvement

Return your response in JSON format:
{
  "score": <number 0-100 for overall score>,
  "fluencyScore": <number 0-100 for fluency and rhythm>,
  "pronunciationScore": <number 0-100 for pronunciation and clarity>,
  "grammarScore": <number 0-100 for grammar usage>,
  ${audioUrl ? `"transcript": "<precise English transcription of the spoken audio>",` : ""}
  "feedback": {
    "grammar": "<feedback in Indonesian>",
    "vocabulary": "<feedback in Indonesian>",
    "content": "<feedback in Indonesian>",
    "fluency": "<feedback in Indonesian>",
    "suggestions": ["<suggestion 1>", "<suggestion 2>", ...]
  }
}
`;

  try {
    // 1. Try Gemini first for Speaking
    let geminiFailure: unknown;
    if (audioData || process.env.GEMINI_API_KEY) {
      try {
        const modelName =
          (audioData ? getGeminiAudioConfig()?.model : process.env.GEMINI_SPEAKING_MODEL) ||
          DEFAULT_GEMINI_MODEL;
        const result = await runGeminiScoringWithFallback(
          scoringPrompt,
          modelName,
          DEFAULT_GEMINI_MODEL,
          audioData
        );
        if (audioData && (typeof result.feedback.transcript !== "string" || !result.feedback.transcript.trim())) throw new Error("Audio transcription missing");
        if (!audioData) delete result.feedback.pronunciationScore;
        return result;
      } catch (geminiError) {
        geminiFailure = geminiError;
        console.warn("Speaking assessment: Gemini failed.", geminiError);
      }
    }

    // 2. Fallback to MiniMax
    if (process.env.MINIMAX_API_KEY && hasTranscript) {
      const modelName = process.env.MINIMAX_MODEL || "MiniMax-M3";
      const result = await runMiniMaxScoring(scoringPrompt + "\nUse only the following transcript. Pronunciation cannot be assessed.\nSTUDENT TRANSCRIPT:\n" + transcriptText, modelName);
      delete result.feedback.pronunciationScore;
      delete result.feedback.transcript;
      return result;
    }

    throw geminiFailure ?? new Error("No AI API keys configured");
  } catch (error) {
    console.error("AI scoring error:", error);
    throw new Error("Penilaian AI gagal. Jawaban tersimpan dan dapat dinilai ulang.", { cause: error });
  }
}

/**
 * Process and finalize test results
 */
export async function finalizeTestResults(
  testAttemptId: string,
): Promise<void> {
  // Get test attempt with sections and preloaded objective answers to avoid N+1 queries
  const testAttempt = await prisma.testAttempt.findUnique({
    where: { id: testAttemptId },
    include: {
      sectionAttempts: {
        include: {
          writingResponse: true,
          speakingResponse: true,
          objectiveAnswers: true,
        },
      },
    },
  });

  if (!testAttempt) {
    throw new Error(`Test attempt ${testAttemptId} not found`);
  }

  for (const section of testAttempt.sectionAttempts) {
    const response = section.writingResponse || section.speakingResponse;
    const submitted = section.writingResponse?.content.trim() || section.speakingResponse?.audioUrl || section.speakingResponse?.transcript?.trim();
    if (submitted && (!response?.feedback || !(response.feedback as Record<string, unknown>).scoringValidated)) {
      throw new Error("Cannot finalize an unscored response");
    }
  }
  const userId = testAttempt.userId;
  const sectionAttempts = testAttempt.sectionAttempts;
  const scores: Record<string, number> = {};

  // Calculate scores for each section
  for (const section of sectionAttempts) {
    let rawScore = 0;

    if (
      section.sectionType === SectionType.VOCABULARY ||
      section.sectionType === SectionType.GRAMMAR ||
      section.sectionType === SectionType.READING ||
      section.sectionType === SectionType.LISTENING
    ) {
      // Objective sections - calculated using preloaded data
      rawScore = calculateObjectiveScoreFromData(section.feedback, section.objectiveAnswers);
    } else if (section.sectionType === SectionType.WRITING) {
      // Score already set by processAIScoring into SectionAttempt.rawScore
      rawScore = section.rawScore;
    } else if (section.sectionType === SectionType.SPEAKING) {
      // Score already set by processAIScoring into SectionAttempt.rawScore
      rawScore = section.rawScore;
    }

    // Update section with scores
    await prisma.sectionAttempt.update({
      where: { id: section.id },
      data: {
        rawScore,
        weightedScore: calculateWeightedScore(rawScore, section.sectionType),
      },
    });

    scores[section.sectionType] = rawScore;
  }

  // Calculate total score
  const totalScore = calculateTotalScore({
    vocabulary: scores[SectionType.VOCABULARY] || 0,
    grammar: scores[SectionType.GRAMMAR] || 0,
    listening: scores[SectionType.LISTENING] || 0,
    reading: scores[SectionType.READING] || 0,
    writing: scores[SectionType.WRITING] || 0,
    speaking: scores[SectionType.SPEAKING] || 0,
  });

  const level = getProficiencyLevel(totalScore);

  // Create or update final result (safely using pre-fetched userId)
  await prisma.finalResult.upsert({
    where: { testAttemptId },
    create: {
      testAttemptId,
      userId,
      overallScore: totalScore,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      sectionScores: scores as any,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      overallLevel: level as any,
      cefrLevel: getCefrLevel(totalScore),
    },
    update: {
      overallScore: totalScore,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      sectionScores: scores as any,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      overallLevel: level as any,
      cefrLevel: getCefrLevel(totalScore),
    },
  });

  // Update test attempt status
  await prisma.testAttempt.update({
    where: { id: testAttemptId },
    data: {
      status: "COMPLETED",
      completedAt: new Date(),
    },
  });
}
