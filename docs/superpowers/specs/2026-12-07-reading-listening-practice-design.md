# Reading & Listening Practice Modules Design

**Date:** 2026-12-07  
**Status:** Draft for Review  
**Target Branch (at implementation):** `feat/reading-listening-practice` (branched from `main`)

---

## 1. Goal & Scope

Complete PRISM's 6-skill self-study ecosystem by adding **Reading Practice** (`/student/reading`) and **Listening Practice** (`/student/listening`) along with **Admin CRUD** tabs (`Reading` and `Listening`) in the Admin Dashboard.

### Included
- Six new Prisma models (`ReadingPassage`, `ReadingQuestion`, `ReadingSession`, `ListeningTrack`, `ListeningQuestion`, `ListeningSession`) isolated from the Placement Test `Question` bank.
- Initial practice seed data in `prisma/seed-phase2.ts` (6 Reading passages + 6 Listening tracks across `BEGINNER`, `INTERMEDIATE`, `ADVANCED`, 4–5 questions each, Indonesian explanations).
- Shared pure domain engine in `lib/comprehension-practice.ts` (Zod validation, objective grading, pre-submit answer/transcript stripping).
- Student APIs for Reading and Listening (browse, detail, package submit with `LearningSession` streak integration, immutable session history/review, and authenticated hybrid audio endpoints).
- Student dashboard updates (`StudyModules` 6-card 3×2 grid, `StatsSection` + `GET /api/student/stats` adding `readingCount` and `listeningCount`).
- Student UI pages and modular sub-components (`< 500` lines per file) including split-pane Reading with `HighlightableText` + evidence highlight on review, and Listening `PracticeAudioPlayer` with hybrid audio (`audioUrl` → Piper TTS → Web Speech API fallback), speed control, and post-submit transcript unlock.
- Admin CRUD APIs and two modular dashboard tabs (`ReadingTab`, `ListeningTab`) wired into `AdminSidebar`, `AdminMobileNav`, and `app/admin/dashboard/page.tsx`.
- Three-layer verification: Vitest unit/API tests, static verification (`tsc`, `lint`, `test:coverage`), and live Browser E2E verification.

### Excluded
- Changes to Placement Test `Question` bank, scoring weights, or exam security flow.
- AI-generated subjective evaluation for Reading/Listening (all practice items are objective multiple-choice with Indonesian explanations).
- Grammar Practice database migration, PDF export, or gamification/reminders (tracked as separate sub-projects).
- Unrelated refactoring of existing large files (`useSpeakingSession.ts`, `WritingTab.tsx`, etc.).

---

## 2. Database Schema & Seed Data

All new models in `prisma/schema.prisma` follow existing PRISM conventions (`String @id @default(cuid())`, `isActive Boolean @default(true)`, `onDelete: Cascade`, snake_case `@@map`/`@map`, existing `ProficiencyLevel` enum).

### 2.1 Enums
```prisma
enum ReadingCategory {
  ACADEMIC
  CAMPUS
  SCIENCE
  TECHNOLOGY
  BUSINESS
}

enum ListeningCategory {
  LECTURE
  DIALOGUE
  CAMPUS_ANNOUNCEMENT
  INTERVIEW
}
```

### 2.2 Reading Models
- **`ReadingPassage`** (`@@map("reading_passages")`)
  - `id String @id @default(cuid())`
  - `title String`
  - `description String`
  - `category ReadingCategory @default(ACADEMIC)`
  - `level ProficiencyLevel @default(INTERMEDIATE)`
  - `passageText String @map("passage_text")`
  - `estimatedMinutes Int @default(5) @map("estimated_minutes")`
  - `keyVocabulary Json? @map("key_vocabulary")` — optional array of `{ term: string; meaning: string }`
  - `isActive Boolean @default(true) @map("is_active")`
  - `createdAt DateTime @default(now()) @map("created_at")`
  - `updatedAt DateTime @updatedAt @map("updated_at")`
  - Relations: `questions ReadingQuestion[]`, `sessions ReadingSession[]`
  - Index: `@@index([level, category, isActive])`
- **`ReadingQuestion`** (`@@map("reading_questions")`)
  - `id String @id @default(cuid())`
  - `passageId String @map("passage_id")`
  - `orderIndex Int @default(0) @map("order_index")`
  - `questionText String @map("question_text")`
  - `options String[] @default([])`
  - `correctAnswer String @map("correct_answer")`
  - `explanation String` (Bahasa Indonesia)
  - `evidenceQuote String? @map("evidence_quote")` (exact quote from `passageText` highlighted during review)
  - `skillTag String? @map("skill_tag")` (e.g. `Main Idea`, `Detail`, `Inference`, `Vocabulary`)
  - Relation: `passage ReadingPassage @relation(fields: [passageId], references: [id], onDelete: Cascade)`
  - Index: `@@index([passageId, orderIndex])`
- **`ReadingSession`** (`@@map("reading_sessions")`)
  - `id String @id @default(cuid())`
  - `userId String @map("user_id")`
  - `passageId String @map("passage_id")`
  - `answers Json` — `{ [questionId: string]: string }`
  - `reviewSnapshot Json @map("review_snapshot")` — immutable array of graded items so past reviews survive later admin edits
  - `passageTextSnapshot String @map("passage_text_snapshot")` — passage text captured at submit time so `evidenceQuote` highlights stay accurate even if an admin edits the passage later
  - `score Float` (0–100)
  - `correctCount Int @map("correct_count")`
  - `totalQuestions Int @map("total_questions")`
  - `durationSec Int @default(0) @map("duration_sec")`
  - `completedAt DateTime @default(now()) @map("completed_at")`
  - Relations: `user User @relation(fields: [userId], references: [id], onDelete: Cascade)`, `passage ReadingPassage @relation(fields: [passageId], references: [id], onDelete: Cascade)`
  - Indexes: `@@index([userId, completedAt])`, `@@index([passageId])`

### 2.3 Listening Models
- **`ListeningTrack`** (`@@map("listening_tracks")`)
  - `id String @id @default(cuid())`
  - `title String`
  - `description String`
  - `category ListeningCategory @default(DIALOGUE)`
  - `level ProficiencyLevel @default(INTERMEDIATE)`
  - `audioUrl String? @map("audio_url")` — optional uploaded/stored audio URL; if null, hybrid player uses Piper TTS / Web Speech API
  - `transcript String` — required, validated `<= 2000` characters for Piper TTS compatibility
  - `speakerVoice String @default("en_US-lessac-medium") @map("speaker_voice")`
  - `estimatedMinutes Int @default(5) @map("estimated_minutes")`
  - `isActive Boolean @default(true) @map("is_active")`
  - `createdAt DateTime @default(now()) @map("created_at")`
  - `updatedAt DateTime @updatedAt @map("updated_at")`
  - Relations: `questions ListeningQuestion[]`, `sessions ListeningSession[]`
  - Index: `@@index([level, category, isActive])`
- **`ListeningQuestion`** (`@@map("listening_questions")`)
  - `id String @id @default(cuid())`
  - `trackId String @map("track_id")`
  - `orderIndex Int @default(0) @map("order_index")`
  - `questionText String @map("question_text")`
  - `options String[] @default([])`
  - `correctAnswer String @map("correct_answer")`
  - `explanation String` (Bahasa Indonesia)
  - `skillTag String? @map("skill_tag")`
  - Relation: `track ListeningTrack @relation(fields: [trackId], references: [id], onDelete: Cascade)`
  - Index: `@@index([trackId, orderIndex])`
- **`ListeningSession`** (`@@map("listening_sessions")`)
  - `id String @id @default(cuid())`
  - `userId String @map("user_id")`
  - `trackId String @map("track_id")`
  - `answers Json`
  - `reviewSnapshot Json @map("review_snapshot")` — immutable array of graded items
  - `transcriptSnapshot String @map("transcript_snapshot")` — transcript captured at submit time
  - `score Float` (0–100)
  - `correctCount Int @map("correct_count")`
  - `totalQuestions Int @map("total_questions")`
  - `durationSec Int @default(0) @map("duration_sec")`
  - `completedAt DateTime @default(now()) @map("completed_at")`
  - Relations: `user User @relation(fields: [userId], references: [id], onDelete: Cascade)`, `track ListeningTrack @relation(fields: [trackId], references: [id], onDelete: Cascade)`
  - Indexes: `@@index([userId, completedAt])`, `@@index([trackId])`

### 2.4 User Relations & Seeding
- Add `readingSessions ReadingSession[]` and `listeningSessions ListeningSession[]` to `User`.
- Seed data in `lib/comprehension-seed-data.ts` imported by `prisma/seed-phase2.ts`:
  - **6 Reading Passages** (2 `BEGINNER`, 2 `INTERMEDIATE`, 2 `ADVANCED`), 4–5 questions each with Indonesian explanations, `evidenceQuote`, `skillTag`, and `keyVocabulary`.
  - **6 Listening Tracks** (2 `BEGINNER`, 2 `INTERMEDIATE`, 2 `ADVANCED`), 4–5 questions each with academic/campus transcripts (`<= 2000` chars), `audioUrl: null` (ready for hybrid TTS), and Indonesian explanations.
  - `prisma/seed-phase2.ts` clears and re-seeds only phase-2 practice tables (`readingPassage`, `listeningTrack`, alongside existing `vocabularyCard`, `writingPrompt`, `speakingScenario`), never touching `Question`.

---

## 3. Shared Pure Domain Engine (`lib/comprehension-practice.ts`)

Single source of truth for pure validation, sanitization, and scoring (zero Prisma/HTTP imports so it is directly unit-testable):

- **Zod schemas:**
  - `comprehensionSubmitSchema`: `{ answers: z.record(z.string().min(1), z.string().min(1)), durationSec: z.number().int().min(0).max(7200).default(0) }` (wrapped with `passageId` or `trackId`).
  - `readingPassageAdminSchema` & `listeningTrackAdminSchema`:
    - `title` (3–150 chars), `description` (5–400 chars), valid `level` (`BEGINNER | INTERMEDIATE | ADVANCED` — subset of `ProficiencyLevel` matching Writing/Speaking practice), valid `category`, `estimatedMinutes` (1–60).
    - `questions`: array with `.min(1).max(20)`; each question has `questionText`, `options` (`.min(2).max(6)` unique trimmed strings), `correctAnswer` (super-refined to exist in `options`), `explanation` (non-empty).
    - Listening-specific: `transcript` (20–2000 chars), `audioUrl` optional (must be empty/null, relative `/uploads/...`, or `https?://...`; rejects `javascript:` and protocol-relative `//`), `speakerVoice` optional string.
- **Sanitizers:**
  - `stripReadingQuestionAnswers(questions)` — returns `{ id, orderIndex, questionText, options, skillTag }` only.
  - `stripListeningQuestionAnswers(questions)` — returns `{ id, orderIndex, questionText, options, skillTag }` only.
- **Grading:**
  - `gradeComprehensionSubmission(questions, answers)` — validates that every submitted `questionId` belongs to `questions` and that at least all questions are answered (rejects unknown `questionId` or incomplete submissions with structured error); computes `correctCount`, `totalQuestions`, `score = Math.round((correctCount / totalQuestions) * 1000) / 10`, and builds `reviewItems[]` (`{ questionId, orderIndex, questionText, options, selectedOption, correctAnswer, isCorrect, explanation, evidenceQuote?, skillTag? }`).

---

## 4. API Contracts & Security

All dynamic routes follow Next.js 16 signature `(request: NextRequest, context: { params: Promise<{ id: string }> })`.

### 4.1 Student Endpoints
**Access guard:** Every student route requires an authenticated user (`401` if absent) with `user.role === 'STUDENT' && user.hasModuleAccess === true` (`403` otherwise), matching `tests/module-access.test.ts`.

| Method & Route | Purpose | Key Security / Behavior |
| :--- | :--- | :--- |
| `GET /api/reading/passages` | List active passages (`?level=&category=`) | Includes `questionCount`, user's `sessionCount`, `bestScore`. Never returns answers/explanations. |
| `GET /api/reading/passages/[id]` | Fetch passage text, `keyVocabulary`, sanitized questions | `404` if missing or `!isActive`. Strips `correctAnswer`, `explanation`, `evidenceQuote`. |
| `POST /api/reading/submit` | Grade & save full Reading package | Validates with Zod + `gradeComprehensionSubmission`. Single `$transaction`: creates `ReadingSession` (with `reviewSnapshot` + `passageTextSnapshot`) + `LearningSession(sectionType: 'reading')`. Writes `AuditLog('READING_SUBMITTED')`. Returns score + review items. |
| `GET /api/reading/sessions` | List current student's Reading history | Scoped to `userId`, ordered by `completedAt desc`, includes passage title/level/category. |
| `GET /api/reading/sessions/[id]` | Load full review of a past session | Verifies `session.userId === user.id` (`404` otherwise). Returns `reviewSnapshot` + `passageTextSnapshot`. |
| `GET /api/listening/tracks` | List active tracks (`?level=&category=`) | Includes `questionCount`, `hasAudioFile`, user's `sessionCount`, `bestScore`. Never returns `transcript` or answers. |
| `GET /api/listening/tracks/[id]` | Fetch track metadata + sanitized questions | `404` if missing or `!isActive`. Strips `transcript`, `correctAnswer`, `explanation`. |
| `GET /api/listening/tracks/[id]/audio` | Stream Piper TTS WAV from server-side transcript | Strictly `STUDENT` with `hasModuleAccess` (`403` otherwise). Calls `generateSpeechAudio(track.transcript, track.speakerVoice, 1.0)`. On AI Engine failure/offline, returns `503 { error, fallbackAvailable: true }`. |
| `GET /api/listening/tracks/[id]/tts-fallback` | Return `{ text, voice }` for browser Web Speech API fallback | Strictly `STUDENT` with `hasModuleAccess` (`403` otherwise). Only requested by player when `audioUrl` is absent and `/audio` fails (`503`). UI never displays this text before submission. |
| `POST /api/listening/submit` | Grade & save full Listening package | Single `$transaction`: creates `ListeningSession` (with `reviewSnapshot` + `transcriptSnapshot`) + `LearningSession(sectionType: 'listening')`. Writes `AuditLog('LISTENING_SUBMITTED')`. Returns score + review items + unlocked `transcript`. |
| `GET /api/listening/sessions` | List current student's Listening history | Scoped to `userId`, ordered by `completedAt desc`. |
| `GET /api/listening/sessions/[id]` | Load full review + transcript of a past session | Verifies `session.userId === user.id`. Returns `reviewSnapshot` + `transcriptSnapshot`. |
| `GET /api/student/stats` | Existing dashboard stats endpoint | Add parallel counts `readingCount` and `listeningCount` alongside existing `vocabLearned`, `writingCount`, `speakingCount`, `streak`. |

### 4.2 Admin CRUD Endpoints
**Access guard:** Every admin route requires `user && user.role === 'ADMIN'` (`403` otherwise).

| Method & Route | Purpose | Behavior |
| :--- | :--- | :--- |
| `GET /api/admin/reading` | Paginated active Reading passages (`?page=&limit=&search=&level=&category=`) | Returns passages with nested `questions` ordered by `orderIndex` + `_count.sessions`. |
| `POST /api/admin/reading` | Create passage + nested questions | Zod validation → Prisma nested `create` + `AuditLog('READING_PASSAGE_CREATED')`. |
| `GET /api/admin/reading/[id]` | Fetch single passage with questions | `404` if not found. |
| `PUT /api/admin/reading/[id]` | Update passage + atomically replace questions | Single `$transaction`: update passage fields, replace `readingQuestion` rows cleanly + `AuditLog('READING_PASSAGE_UPDATED')`. Existing `ReadingSession.reviewSnapshot` remains unaffected. |
| `DELETE /api/admin/reading/[id]` | Soft-delete passage (`isActive: false`) | Preserves student history + `AuditLog('READING_PASSAGE_DELETED')`. |
| `GET /api/admin/listening` | Paginated active Listening tracks (`?page=&limit=&search=&level=&category=`) | Returns tracks with nested `questions` + `_count.sessions`. |
| `POST /api/admin/listening` | Create track + nested questions | Supports optional `audioUrl` (uploaded via `POST /api/upload`) or `null` for hybrid TTS + `AuditLog('LISTENING_TRACK_CREATED')`. |
| `GET /api/admin/listening/[id]` | Fetch single track with questions | `404` if not found. |
| `PUT /api/admin/listening/[id]` | Update track + atomically replace questions | Single `$transaction` + `AuditLog('LISTENING_TRACK_UPDATED')`. Existing `ListeningSession.reviewSnapshot` & `transcriptSnapshot` remain unaffected. |
| `DELETE /api/admin/listening/[id]` | Soft-delete track (`isActive: false`) | Preserves student history + `AuditLog('LISTENING_TRACK_DELETED')`. |

---

## 5. Modular UI Architecture & Hybrid Audio Player

Every new page and component must stay focused and under 500 lines (`AGENTS.md`).

### 5.1 Dashboard Integration
- `components/student/StudyModules.tsx`: add **Reading Practice** (`/student/reading`, emerald accent, `menu_book` icon) and **Listening Practice** (`/student/listening`, teal accent, `headphones` icon) → 6 cards in `grid-cols-1 md:grid-cols-3` (3×2).
- `components/student/StatsSection.tsx` & `app/student/page.tsx`: display `readingCount` ("Sesi Reading") and `listeningCount` ("Sesi Listening") alongside existing 4 metrics (`grid-cols-2 md:grid-cols-3 lg:grid-cols-6`).

### 5.2 Shared Student Comprehension Components (`components/student/comprehension/`)
- `types.ts`: shared TypeScript types for sanitized questions, review items, session summaries, and filters.
- `ComprehensionQuestionList.tsx`: renders ordered multiple-choice questions, tracks answered count, highlights unanswered numbers, locks submit button during `isSubmitting`.
- `ComprehensionResultView.tsx`: score hero badge (`>= 80%` green, `>= 50%` amber, `< 50%` red), per-question review cards (student choice, correct answer, Indonesian explanation, optional "Sorot Bukti" button for Reading), and action buttons (*Ulangi Paket* / *Kembali ke Daftar*).
- `ComprehensionHistoryList.tsx`: past sessions list with date, title, level badge, score badge, and click-to-open review detail.

### 5.3 Reading Practice (`app/student/reading/page.tsx` + `components/student/reading/`)
- `app/student/reading/page.tsx`: thin coordinator (`auth/moduleAccess` check, tabs `Daftar Bacaan` / `Riwayat`, selected passage state, timer for `durationSec`, submit & history fetching).
- `ReadingPassageList.tsx`: level/category filter chips + passage cards showing title, category, level, estimated minutes, question count, completion status, and best score.
- `ReadingPracticeView.tsx`: desktop split-pane (`lg:grid-cols-2`), mobile stacked:
  - Left pane (sticky on desktop): `HighlightableText` (extended with optional non-breaking `evidenceQuote?: string | null` prop that highlights the matching quote in emerald/teal during review) + collapsible `keyVocabulary` glossary card.
  - Right pane: `ComprehensionQuestionList` during practice, switching to `ComprehensionResultView` after submit (clicking *"Sorot Bukti"* on any question passes its `evidenceQuote` to the left pane and scrolls smoothly).

### 5.4 Listening Practice (`app/student/listening/page.tsx` + `components/student/listening/`)
- `app/student/listening/page.tsx`: thin coordinator matching Reading's structure (`Daftar Audio` / `Riwayat`, submit, history review).
- `ListeningTrackList.tsx`: level/category filter chips + track cards showing title, category, level, estimated minutes, question count, audio mode badge, and best score.
- `PracticeAudioPlayer.tsx`: **Hybrid Audio Player** with deterministic 3-tier fallback and strict lifecycle cleanup:
  1. **Tier 1 (`audioUrl` present):** loads HTML `<audio>` directly with seekable timeline, unlimited replay, play/pause, and playback speed selector (`0.75x`, `1x`, `1.25x`).
  2. **Tier 2 (`audioUrl` null → Piper TTS):** fetches `GET /api/listening/tracks/[id]/audio` using an `AbortController`; on `200`, creates an object URL from the `audio/wav` blob and drives the same full-featured `<audio>` controls (seek, replay, speed `0.75x`/`1x`/`1.25x`).
  3. **Tier 3 (Piper TTS `503` / network failure → Web Speech API):** fetches `GET /api/listening/tracks/[id]/tts-fallback`, switches to `window.speechSynthesis` with play/pause/restart + speed (`0.75x`/`1x`/`1.25x`) and displays an informative badge (*"Mode Suara Browser"*).
  4. **Total failure (no `audioUrl`, Piper offline, `speechSynthesis` unavailable):** displays a clear error banner with a *"Coba Muat Ulang Audio"* button without exposing the transcript.
  5. **Strict cleanup:** on track change, navigation back, tab switch, or unmount, aborts pending fetches, revokes blob URLs, pauses `<audio>`, and calls `window.speechSynthesis.cancel()`.
- `ListeningPracticeView.tsx`: renders `PracticeAudioPlayer` at top + `ComprehensionQuestionList` during practice; after submit, keeps `PracticeAudioPlayer` available for re-listening alongside `ComprehensionResultView` and unlocks a dedicated collapsible **Transkrip Audio** panel.

### 5.5 Admin Dashboard Tabs (`components/admin/reading/`, `components/admin/listening/`, `components/admin/comprehension/`)
- Wire `reading` ("Bacaan (Reading)", icon `menu_book`) and `listening` ("Audio (Listening)", icon `headphones`) into `studyItems` in `AdminSidebar.tsx`, `AdminMobileNav.tsx`, and `app/admin/dashboard/page.tsx`.
- `components/admin/comprehension/ComprehensionQuestionsEditor.tsx`: shared reusable question-list editor (add/remove/reorder questions, edit options, pick correct answer from options, write Indonesian explanation, optional `skillTag`, optional `evidenceQuote` when `mode === 'reading'`).
- `components/admin/reading/ReadingTab.tsx` + `ReadingFormModal.tsx`: search/level/category filter, paginated table, create/edit/delete passages (including optional `keyVocabulary` entries).
- `components/admin/listening/ListeningTab.tsx` + `ListeningFormModal.tsx`: search/level/category filter, paginated table, create/edit/delete tracks, optional audio file upload via `POST /api/upload` (or clear `audioUrl` to use hybrid TTS), transcript character counter (`0 / 2000`), voice selector, and admin audio preview (plays uploaded `audioUrl` directly or previews draft `transcript` via existing `GET /api/audio/tts` with Web Speech API fallback).

---

## 6. Error Handling & Data Integrity

- **No answer/transcript leaks pre-submit:** `GET /api/reading/passages/[id]` and `GET /api/listening/tracks/[id]` strip `correctAnswer`, `explanation`, `evidenceQuote`, and `transcript` at the server layer before serialization.
- **Immutable history:** `ReadingSession.reviewSnapshot` + `passageTextSnapshot` and `ListeningSession.reviewSnapshot` + `transcriptSnapshot` freeze the exact reviewed state at submit time, preventing broken history or mismatched quotes if an admin edits or soft-deletes items later.
- **Idempotent UI submission:** Submit actions set an in-flight lock (`submittingRef` + disabled button) to prevent duplicate sessions and duplicate `LearningSession` records.
- **Explicit error states:** API failures (`401`, `403`, `400`, `404`, `500`) render visible Indonesian error alerts with retry actions; `401` redirects to `/login`; `403` redirects or displays the module-access lock notice pointing back to `/student`.
- **Clean media teardown:** `PracticeAudioPlayer` uses a monotonic load-generation token + `AbortController` so stale async audio responses arriving after unmount or track switch are discarded immediately.

---

## 7. Testing & Verification Strategy

### Layer 1 — Automated Vitest Suite
1. `tests/comprehension-practice.test.ts`:
   - `gradeComprehensionSubmission`: 0%, partial, 100% scores; unknown `questionId`; missing answers; ordering preservation.
   - Zod schemas: rejects `< 1` question, `< 2` options, `correctAnswer` not in `options`, `transcript > 2000` chars, invalid `audioUrl`.
   - Sanitizers: guarantees `correctAnswer`, `explanation`, `evidenceQuote` are removed.
2. `tests/module-access.test.ts`:
   - Add all new Student Reading & Listening GET/POST handlers to the existing `403` access-control matrix (`hasModuleAccess: false` and `role: ADMIN`).
3. `tests/reading-listening-api.test.ts`:
   - Student routes: `401`, `403`, `404` on inactive/missing IDs, `POST submit` creates session + `LearningSession` atomically and returns review (+ `transcript` for Listening), session ownership isolation (`userId` check), `/audio` streaming WAV vs `503` fallback signal, `/tts-fallback` auth check.
   - Admin routes: `403` for non-admin, `400` validation errors, create/update/soft-delete + `AuditLog`.
   - `GET /api/student/stats`: returns `readingCount` and `listeningCount` alongside existing counters.

### Layer 2 — Static & Coverage Checks
- `pnpm prisma validate` and `pnpm prisma generate`
- `pnpm exec tsc --noEmit`
- `pnpm lint` (0 errors, 0 warnings)
- `pnpm test:coverage`
- `git diff --check`

### Layer 3 — Live Browser E2E Verification
Run against local PostgreSQL (`prisma db push` + `pnpm seed:phase2`) and running Next.js dev server in a real browser:
1. **Student Reading E2E:** Log in as student with `hasModuleAccess: true` → verify 6 cards in `/student` `StudyModules` and updated `StatsSection` → open `/student/reading` → filter by level → open a passage → highlight text → answer all questions → submit → verify score, Indonesian explanations, and `evidenceQuote` highlight → switch to `Riwayat` tab and reopen saved review → return to `/student` and verify `readingCount` and streak incremented.
2. **Student Listening E2E (Hybrid Audio):** Open `/student/listening` → open a seeded track (`audioUrl: null`) → confirm transcript is hidden before submit → test audio playback (Piper TTS if running, or automatic fallback to *Mode Suara Browser* + speed toggle) → answer all questions → submit → verify score, Indonesian explanations, and unlocked transcript panel → verify `Riwayat` tab and `/student` `listeningCount`.
3. **Admin CRUD E2E:** Log in as admin → open `/admin/dashboard` → navigate to **Bacaan (Reading)** and **Audio (Listening)** tabs → create a new passage and a new listening track with questions → edit both → confirm they appear in student pages → soft-delete both → confirm they disappear from student active lists while previously completed student session reviews remain intact.
4. **Network & Console Audit:** Verify 0 uncaught browser console errors, 0 HTTP 500 responses, and confirm pre-submit `GET` payloads contain neither `correctAnswer` nor `transcript`.
