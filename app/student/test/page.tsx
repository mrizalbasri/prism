"use client";

import BottomNavBar from "@/components/student/BottomNavBar";
import SectionProgress from "@/components/student/test/SectionProgress";
import SubmitReviewModal from "@/components/student/test/SubmitReviewModal";
import TestHeader from "@/components/student/test/TestHeader";
import ConnectionWaitOverlay from "@/components/student/test/ConnectionWaitOverlay";
import TestSectionContent from "@/components/student/test/TestSectionContent";
import {
  formatExamClock,
  SECTION_LABELS,
  usePlacementTest,
} from "@/components/student/test/usePlacementTest";

export default function StudentTestPage() {
  const {
    sections,
    sectionIndex,
    currentSection,
    isLastSection,
    currentListeningGroupIdx,
    setCurrentListeningGroupIdx,
    answers,
    handleAnswerChange,
    writingResponse,
    setWritingResponse,
    speakingResponse,
    setSpeakingResponse,
    timeLeft,
    isLoading,
    error,
    saveStatus,
    saveError,
    isWaitingForConnection,
    audioUrlState,
    setAudioUrlState,
    isUploadingAudio,
    setIsUploadingAudio,
    isSubmitModalOpen,
    setIsSubmitModalOpen,
    isSubmitting,
    warningCount,
    showViolationModal,
    setShowViolationModal,
    readingGroups,
    listeningGroups,
    scrollToQuestion,
    progress,
    isSectionComplete,
    currentSectionAnswerStats,
    persist,
    submitTest,
    moveNext,
    completionSummary,
    reviewFirstUnanswered,
  } = usePlacementTest();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="font-hanken font-bold text-blue-600 dark:text-blue-400">
            Mempersiapkan Lembar Ujian...
          </p>
        </div>
      </div>
    );
  }

  if (!currentSection) {
    return (
      <main className="p-10 text-center font-hanken font-bold text-primary">
        Seksi tes tidak tersedia.
      </main>
    );
  }

  const isTimeUrgent = timeLeft < 120;
  // Leaves time to upload a recording that is still running when the section ends.
  const isTimeAlmostUp = timeLeft <= 15;

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 font-inter text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <TestHeader
        key={sectionIndex}
        timeLabel={formatExamClock(timeLeft)}
        progress={progress}
        isTimeUrgent={isTimeUrgent}
        isSectionComplete={isSectionComplete}
        isUploadingAudio={isUploadingAudio}
        isLastSection={isLastSection}
        onNext={() => void moveNext(false)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10 pb-32">
        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-red-600 dark:border-red-900/30 dark:bg-red-900/20 dark:text-red-400">
            <span className="material-symbols-outlined">error</span>
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        <SectionProgress
          sectionLabel={SECTION_LABELS[currentSection.section]}
          sectionIndex={sectionIndex}
          totalSections={sections.length}
          answeredCount={currentSectionAnswerStats.answered}
          totalQuestions={currentSectionAnswerStats.total}
          saveStatus={saveStatus}
          onRetrySave={() => void persist(currentSection.section)}
        />

        {saveError && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-900/40 dark:bg-red-900/20 dark:text-red-300">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined">cloud_off</span>
              <p className="text-sm font-bold">{saveError}</p>
            </div>
            <button
              type="button"
              onClick={() => void persist(currentSection.section)}
              className="rounded-xl bg-red-600 px-3 py-2 text-xs font-black text-white transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500/30"
            >
              Coba lagi
            </button>
          </div>
        )}

        <TestSectionContent
          currentSection={currentSection}
          readingGroups={readingGroups}
          answers={answers}
          onAnswerChange={handleAnswerChange}
          writingResponse={writingResponse}
          setWritingResponse={setWritingResponse}
          speakingResponse={speakingResponse}
          setSpeakingResponse={setSpeakingResponse}
          audioUrlState={audioUrlState}
          setAudioUrlState={setAudioUrlState}
          setIsUploadingAudio={setIsUploadingAudio}
          isTimeAlmostUp={isTimeAlmostUp}
          listeningGroups={listeningGroups}
          currentListeningGroupIdx={currentListeningGroupIdx}
          setCurrentListeningGroupIdx={setCurrentListeningGroupIdx}
          isSectionComplete={isSectionComplete}
          moveNext={moveNext}
        />
      </main>

      <SubmitReviewModal
        isOpen={isSubmitModalOpen}
        isSubmitting={isSubmitting}
        summary={completionSummary}
        onCancel={() => setIsSubmitModalOpen(false)}
        onConfirm={() => void submitTest()}
        onReviewUnanswered={reviewFirstUnanswered}
      />

      {showViolationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-900 border border-amber-200 dark:border-amber-900/50">
            <div className="mb-4 flex items-center gap-3 text-amber-600 dark:text-amber-400">
              <span className="material-symbols-outlined text-3xl">warning</span>
              <h3 className="font-hanken text-lg font-bold">
                Peringatan Integritas Ujian
              </h3>
            </div>
            <p className="mb-3 text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
              Sistem mendeteksi bahwa Anda meninggalkan halaman atau berpindah tab{" "}
              <strong className="text-amber-600 dark:text-amber-400">
                ({warningCount}x)
              </strong>
              . Berpindah tab atau aplikasi saat ujian berlangsung tidak diperbolehkan.
            </p>
            <p className="mb-6 rounded-xl bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 font-medium border border-amber-200/60 dark:border-amber-900/40">
              Catatan pelanggaran ini telah direkam ke server dan dapat mempengaruhi evaluasi validitas hasil ujian Anda.
            </p>
            <button
              type="button"
              onClick={() => setShowViolationModal(false)}
              className="w-full rounded-xl bg-amber-600 px-4 py-3 font-hanken text-sm font-bold text-white transition hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-500/30 shadow-lg shadow-amber-600/20"
            >
              Saya Mengerti &amp; Lanjutkan Ujian
            </button>
          </div>
        </div>
      )}

      {isWaitingForConnection && <ConnectionWaitOverlay />}

      <BottomNavBar
        currentSection={currentSection}
        answers={answers}
        writingResponse={writingResponse}
        speakingResponse={speakingResponse}
        speakingAudioUrl={audioUrlState}
        sectionLabels={SECTION_LABELS}
        onQuestionClick={scrollToQuestion}
        isUploadingAudio={isUploadingAudio}
      />
    </div>
  );
}
