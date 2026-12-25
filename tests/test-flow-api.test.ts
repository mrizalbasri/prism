import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

type Row = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const db = vi.hoisted(() => ({
  attempts: [] as Row[],
  sections: [] as Row[],
  answers: [] as Row[],
  questions: [] as Row[],
}));
const user = vi.hoisted(() => vi.fn());

vi.mock("@/lib/auth", () => ({ getCurrentUserFromRequest: user, createAuditLog: vi.fn() }));
vi.mock("@/lib/scoring-audio", () => ({ ownsScoringAudio: async (_: string, url: string) => url === "/mine.webm" }));
vi.mock("@/lib/settings", () => ({
  getTestSettings: async () => ({
    counts: { VOCABULARY: 2, GRAMMAR: 2, LISTENING: 2, READING: 2 },
    durations: { VOCABULARY: 8, GRAMMAR: 8, LISTENING: 10, READING: 12, WRITING: 10, SPEAKING: 7 },
  }),
}));
vi.mock("@/lib/prisma", () => {
  const withSections = (attempt?: Row) =>
    attempt
      ? {
          ...attempt,
          sectionAttempts: db.sections
            .filter((s) => s.testAttemptId === attempt.id)
            .map((s) => ({ ...s, objectiveAnswers: db.answers.filter((a) => a.sectionAttemptId === s.id) })),
        }
      : null;
  const matching = (where: Row) =>
    db.attempts.filter((a) => !where.status || (where.status.in ?? [where.status]).includes(a.status));
  const section = (id: Row) =>
    db.sections.find((s) => s.testAttemptId === id.testAttemptId && s.sectionType === id.sectionType) ?? null;
  const saveResponse = (field: string) => async ({ where, create }: Row) => {
    db.sections.find((s) => s.id === where.sectionAttemptId)![field] = create;
  };

  return {
    default: {
      $transaction: (operations: Promise<unknown>[]) => Promise.all(operations),
      user: { update: vi.fn() },
      testAttempt: {
        findMany: async ({ where }: Row) => matching(where),
        findFirst: async ({ where }: Row) => withSections(matching(where)[0]),
        create: async ({ data }: Row) => {
          const attempt = { id: `attempt${db.attempts.length + 1}`, ...data };
          db.attempts.push(attempt);
          return attempt;
        },
      },
      sectionAttempt: {
        create: async ({ data }: Row) => void db.sections.push({ id: `${data.testAttemptId}-${data.sectionType}`, feedback: null, ...data }),
        findMany: async ({ where }: Row) =>
          db.sections.filter((s) =>
            where.testAttemptId ? s.testAttemptId === where.testAttemptId : s.sectionType === where.sectionType && s.feedback,
          ),
        findFirst: async ({ where }: Row) => section(where),
        findUnique: async ({ where }: Row) => section(where.testAttemptId_sectionType),
        update: async ({ where, data }: Row) => Object.assign(db.sections.find((s) => s.id === where.id)!, data),
      },
      objectiveAnswer: {
        upsert: async ({ create, update }: Row) => {
          const saved = db.answers.find((a) => a.questionId === create.questionId);
          if (saved) Object.assign(saved, update);
          else db.answers.push(create);
        },
      },
      question: { findMany: async ({ where }: Row) => db.questions.filter((q) => q.sectionType === where.sectionType) },
      writingPrompt: { findMany: async () => [] },
      speakingScenario: { findMany: async () => [] },
      writingResponse: { upsert: saveResponse("writingResponse") },
      speakingResponse: { upsert: saveResponse("speakingResponse") },
    },
  };
});

import { POST as startRoute } from "@/app/api/test/start/route";
import { GET as stateRoute } from "@/app/api/test/state/route";
import { POST as saveRoute } from "@/app/api/test/save/route";

const url = "http://localhost/api/test";
const start = () => startRoute(new NextRequest(`${url}/start`, { method: "POST" }));
const state = async () => (await stateRoute(new NextRequest(`${url}/state`))).json();
const save = (body: Row) => saveRoute(new NextRequest(`${url}/save`, { method: "POST", body: JSON.stringify(body) }));

const section = (type: string) => db.sections.findLast((s) => s.sectionType === type)!;
const questionsOf = (type: string): Row[] => JSON.parse(section(type).feedback).questions;
const SECTIONS = ["vocabulary", "grammar", "listening", "reading", "writing", "speaking"];
const finishSectionsBefore = async (name: string) => {
  for (const currentSection of SECTIONS.slice(0, SECTIONS.indexOf(name))) await save({ currentSection, isCompleted: true });
};
const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000);

function question(sectionType: string, id: string, metadata: Row = {}) {
  return { id, sectionType, questionText: `Question ${id}`, options: ["A", "B"], correctAnswer: "A", metadata };
}

beforeEach(() => {
  user.mockResolvedValue({ id: "u", allowRetake: false });
  db.attempts = [];
  db.sections = [];
  db.answers = [];
  db.questions = ["v1", "v2", "v3"].map((id) => question("VOCABULARY", id));
});

it.each([
  ["start", start],
  ["state", () => stateRoute(new NextRequest(`${url}/state`))],
  ["save", () => save({ currentSection: "vocabulary" })],
])("requires a login for %s", async (_, call) => {
  user.mockResolvedValue(null);
  expect((await call()).status).toBe(401);
});

describe("starting a test", () => {
  it("prepares all six sections and starts only the first", async () => {
    expect((await start()).status).toBe(200);

    expect(db.sections.map((s) => [s.sectionType, s.status])).toEqual([
      ["VOCABULARY", "IN_PROGRESS"],
      ["GRAMMAR", "NOT_STARTED"],
      ["LISTENING", "NOT_STARTED"],
      ["READING", "NOT_STARTED"],
      ["WRITING", "NOT_STARTED"],
      ["SPEAKING", "NOT_STARTED"],
    ]);
    expect(questionsOf("VOCABULARY")).toHaveLength(2);
    expect(JSON.parse(section("WRITING").feedback).prompt).toBeTruthy();
    expect(JSON.parse(section("SPEAKING").feedback).prompt).toBeTruthy();
  });

  it("uses the built-in questions when the question bank is empty", async () => {
    await start();
    expect(questionsOf("GRAMMAR")).toHaveLength(2);
  });

  it("keeps listening questions about the same audio together", async () => {
    db.questions = ["a", "b"].flatMap((audio) =>
      [1, 2, 3].map((n) => question("LISTENING", `${audio}${n}`, { audioUrl: `/${audio}.mp3` })),
    );
    await start();

    const chosen = questionsOf("LISTENING");
    expect(chosen).toHaveLength(3);
    expect(new Set(chosen.map((q) => q.metadata.audioUrl)).size).toBe(1);
  });

  it("gives a student who repeats the test questions they have not seen", async () => {
    db.questions = ["v1", "v2", "v3", "v4"].map((id) => question("VOCABULARY", id));
    await start();
    const first = questionsOf("VOCABULARY").map((q) => q.id);
    db.attempts[0].status = "COMPLETED";
    user.mockResolvedValue({ id: "u", allowRetake: true });
    await start();

    const second = questionsOf("VOCABULARY").map((q) => q.id);
    expect(db.attempts).toHaveLength(2);
    expect([...first, ...second].sort()).toEqual(["v1", "v2", "v3", "v4"].map((id) => `VOCABULARY_${id}`));
  });

  it("starts a new test even when an earlier one cannot be read", async () => {
    db.attempts = [{ id: "old", status: "COMPLETED" }];
    db.sections = [{ id: "old-v", testAttemptId: "old", sectionType: "VOCABULARY", feedback: "not json" }];
    user.mockResolvedValue({ id: "u", allowRetake: true });
    expect((await start()).status).toBe(200);
    expect(questionsOf("VOCABULARY")).toHaveLength(2);
  });

  it("stores the passage with every reading question", async () => {
    const passage = "Climate change is one of the most pressing issues facing humanity in our time.";
    db.questions = [
      question("READING", "r2"),
      { ...question("READING", "r1"), questionText: `Read the passage:\n"${passage}"\n\nMain idea?` },
    ];
    await start();
    expect(questionsOf("READING").map((q) => q.metadata.passage)).toEqual([passage, passage]);
  });

  it("continues a running test with the same questions", async () => {
    await start();
    const before = db.sections.map((s) => s.feedback);

    expect((await (await start()).json()).message).toBe("Continuing existing test");
    expect(db.sections.map((s) => s.feedback)).toEqual(before);
    expect(db.attempts).toHaveLength(1);
  });

  it("adds the missing questions when an earlier start stopped halfway", async () => {
    await start();
    const vocabulary = section("VOCABULARY").feedback;
    section("GRAMMAR").feedback = null;
    section("SPEAKING").feedback = null;

    await start();
    expect(db.sections.every((s) => s.feedback)).toBe(true);
    expect(section("VOCABULARY").feedback).toBe(vocabulary);
  });

  it.each(["SUBMITTED", "PROCESSING"])("refuses while a %s test is being scored", async (status) => {
    db.attempts = [{ id: "old", status }];
    expect((await start()).status).toBe(409);
  });
});

describe("loading a test", () => {
  it("returns nothing before the first test", async () => {
    expect(await state()).toEqual({ attempt: null, sections: [] });
  });

  it("never sends the correct answers to the student", async () => {
    await start();
    const loaded = await state();

    expect(loaded.sections[0].questions).toHaveLength(2);
    expect(JSON.stringify(loaded)).not.toContain("correctAnswer");
  });

  it("sends the questions of a section only after it has been opened", async () => {
    await start();
    const counts = async () => (await state()).sections.map((s: { questions: unknown[] }) => s.questions.length > 0);
    expect(await counts()).toEqual([true, false, false, false, false, false]);

    await save({ currentSection: "vocabulary", isCompleted: true });
    expect(await counts()).toEqual([true, true, false, false, false, false]);
  });

  it("opens the sections one by one up to the last", async () => {
    await start();
    for (const [index, currentSection] of SECTIONS.entries()) {
      const loaded = await state();
      expect(loaded.activeSectionIndex).toBe(index);
      expect(loaded.sections.filter((s: { questions: unknown[] }) => s.questions.length > 0)).toHaveLength(index + 1);
      expect((await save({ currentSection, isCompleted: true })).status).toBe(200);
    }
    expect(db.sections.every((s) => s.status === "COMPLETED")).toBe(true);
  });

  it("restores the answers, the open section and its remaining time", async () => {
    await start();
    const [first] = questionsOf("VOCABULARY");
    await save({ currentSection: "vocabulary", answers: { [first.id]: "B" }, isCompleted: true });
    section("GRAMMAR").startTime = minutesAgo(3);

    const loaded = await state();
    expect(loaded.attempt.answers).toEqual({ [first.id]: "B" });
    expect(loaded.activeSectionIndex).toBe(1);
    expect(loaded.activeRemainingSeconds).toBeGreaterThan(290);
    expect(loaded.activeRemainingSeconds).toBeLessThanOrEqual(300);
  });

  it("restores the essay and the recording, and stays on the last section when all are closed", async () => {
    await start();
    await finishSectionsBefore("writing");
    await save({ currentSection: "writing", writingResponse: "My essay" });
    await save({ currentSection: "speaking", speakingAudioUrl: "/mine.webm" });
    db.sections.forEach((s) => (s.status = "COMPLETED"));

    const loaded = await state();
    expect(loaded.attempt).toMatchObject({ writingResponse: "My essay", speakingAudioUrl: "/mine.webm" });
    expect(loaded.activeSectionIndex).toBe(5);
  });
});

describe("saving answers", () => {
  beforeEach(async () => {
    await start();
  });

  it("scores the answers of the open section and replaces a changed answer", async () => {
    const [first, second] = questionsOf("VOCABULARY");
    const answers = { [first.id]: "A", [second.id]: "B", GRAMMAR_x: "A" };
    await save({ currentSection: "vocabulary", answers, isCompleted: false });
    expect(db.answers.map((a) => [a.questionId, a.isCorrect])).toEqual([[first.id, true], [second.id, false]]);

    await save({ currentSection: "vocabulary", answers: { [second.id]: "A" }, isCompleted: false });
    expect(db.answers.map((a) => a.score)).toEqual([1, 1]);
  });

  it("closes a finished section, starts the next one and refuses later changes", async () => {
    await save({ currentSection: "vocabulary", isCompleted: true });
    expect(section("VOCABULARY").status).toBe("COMPLETED");
    expect(section("GRAMMAR")).toMatchObject({ status: "IN_PROGRESS", startTime: expect.any(Date) });

    const late = await save({ currentSection: "vocabulary", answers: { VOCABULARY_v1: "A" } });
    expect(late.status).toBe(400);
    expect((await late.json()).code).toBe("COMPLETED");
  });

  it("drops answers after the time limit and opens the next section", async () => {
    section("VOCABULARY").startTime = minutesAgo(9);
    const response = await save({ currentSection: "vocabulary", answers: { VOCABULARY_v1: "A" } });

    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ code: "TIMED_OUT", advancedToNextSection: true });
    expect(db.answers).toEqual([]);
    expect(section("VOCABULARY").status).toBe("TIMED_OUT");
    expect(section("GRAMMAR").status).toBe("IN_PROGRESS");
  });

  it.each(
    SECTIONS.slice(1).flatMap((name) => [
      [name, false],
      [name, true],
    ]),
  )("does not open %s while an earlier section is open (completed: %s)", async (currentSection, isCompleted) => {
    const type = String(currentSection).toUpperCase();
    const response = await save({
      currentSection,
      answers: { [`${type}_x`]: "A" },
      writingResponse: "Early",
      speakingResponse: "Early",
      isCompleted,
    });

    expect(response.status).toBe(409);
    expect(section(type)).toMatchObject({ status: "NOT_STARTED", startTime: null });
    expect(section(type).writingResponse ?? section(type).speakingResponse).toBeUndefined();
    expect(db.answers).toEqual([]);
    expect((await state()).sections[SECTIONS.indexOf(String(currentSection))].questions).toEqual([]);
  });

  it.each(["COMPLETED", "TIMED_OUT"])("opens a section that was left unopened after a %s one", async (status) => {
    section("VOCABULARY").status = status;
    expect((await save({ currentSection: "grammar", isCompleted: false })).status).toBe(200);
    expect(section("GRAMMAR")).toMatchObject({ status: "IN_PROGRESS", startTime: expect.any(Date) });
  });

  it("opens the next section when a closed one is saved again after an interrupted save", async () => {
    section("VOCABULARY").status = "COMPLETED";
    const again = await save({ currentSection: "vocabulary", isCompleted: true });

    expect((await again.json()).code).toBe("COMPLETED");
    expect(section("GRAMMAR")).toMatchObject({ status: "IN_PROGRESS", startTime: expect.any(Date) });
  });

  it("does not restart the next section's clock when a closed section is saved again", async () => {
    await save({ currentSection: "vocabulary", isCompleted: true });
    const startTime = (section("GRAMMAR").startTime = minutesAgo(3));
    await save({ currentSection: "vocabulary", isCompleted: true });
    expect(section("GRAMMAR").startTime).toBe(startTime);
  });

  it.each([
    [20, 200, "COMPLETED"],
    [40, 403, "TIMED_OUT"],
  ])("answers %i seconds after the time limit give %i", async (seconds, status, sectionStatus) => {
    const [first] = questionsOf("VOCABULARY");
    section("VOCABULARY").startTime = new Date(Date.now() - (8 * 60 + seconds) * 1000);

    const response = await save({ currentSection: "vocabulary", answers: { [first.id]: "A" }, isCompleted: true });
    expect(response.status).toBe(status);
    expect(section("VOCABULARY").status).toBe(sectionStatus);
    expect(db.answers).toHaveLength(status === 200 ? 1 : 0);
    expect(section("GRAMMAR").status).toBe("IN_PROGRESS");
  });

  it.each([
    [{}, 400],
    [{ currentSection: "maths" }, 400],
    [{ currentSection: "speaking", speakingAudioUrl: "/other.webm" }, 403],
  ])("refuses %j", async (body, status) => {
    expect((await save(body)).status).toBe(status);
  });

  it("refuses answers without a running test", async () => {
    db.attempts = [];
    expect((await save({ currentSection: "vocabulary" })).status).toBe(404);
  });
});
