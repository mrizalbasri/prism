"use client";

import { useEffect, useState, useMemo } from "react";
import QuestionFormModal from "./QuestionFormModal";
import ListeningGroupsView from "./questions-tab/ListeningGroupsView";
import QuestionsFilterBar from "./questions-tab/QuestionsFilterBar";
import QuestionsPagination from "./questions-tab/QuestionsPagination";
import QuestionsTable from "./questions-tab/QuestionsTable";
import { getSectionDesc, getSectionTitle, groupListeningQuestions } from "./questions-tab/helpers";
import type { QuestionRow, QuestionSectionType } from "./questions-tab/types";

interface QuestionsTabProps {
  fixedSection?: QuestionSectionType;
}

export default function QuestionsTab({ fixedSection }: QuestionsTabProps) {
  const [questions, setQuestions] = useState<QuestionRow[]>([]);
  const [isQuestionsLoading, setIsQuestionsLoading] = useState(false);
  const [questionsSearch, setQuestionsSearch] = useState("");
  const [debouncedQuestionsSearch, setDebouncedQuestionsSearch] = useState("");
  const [sectionFilter, setSectionFilter] = useState(fixedSection || "ALL");
  const [questionsPage, setQuestionsPage] = useState(1);
  const [questionsTotalPages, setQuestionsTotalPages] = useState(1);
  const [questionsTotalCount, setQuestionsTotalCount] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [difficultyFilter, setDifficultyFilter] = useState("ALL");

  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<QuestionRow | null>(null);
  const [initialAudioUrl, setInitialAudioUrl] = useState("");
  const [initialDifficulty, setInitialDifficulty] = useState("EASY");

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  const toggleGroupExpand = (audioUrl: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [audioUrl]: !prev[audioUrl],
    }));
  };

  const [prevFixedSection, setPrevFixedSection] = useState(fixedSection);
  if (fixedSection !== prevFixedSection) {
    setPrevFixedSection(fixedSection);
    setSectionFilter(fixedSection || "ALL");
  }

  const listeningAudioGroups = useMemo(() => {
    if (sectionFilter !== "LISTENING") return [];
    return groupListeningQuestions(questions);
  }, [questions, sectionFilter]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuestionsSearch(questionsSearch);
      setQuestionsPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [questionsSearch]);

  useEffect(() => {
    async function fetchQuestions() {
      setIsQuestionsLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(questionsPage),
          search: debouncedQuestionsSearch,
          sectionType: sectionFilter,
          difficulty: difficultyFilter !== "ALL" ? difficultyFilter : "",
          limit: sectionFilter === "LISTENING" ? "100" : "10",
        });

        const res = await fetch(`/api/admin/questions?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setQuestions(data.questions || []);
          setQuestionsTotalPages(data.pagination.totalPages || 1);
          setQuestionsTotalCount(data.pagination.total || 0);
        }
      } catch (err) {
        console.error("Fetch admin questions error:", err);
      } finally {
        setIsQuestionsLoading(false);
      }
    }
    void fetchQuestions();
  }, [questionsPage, debouncedQuestionsSearch, sectionFilter, difficultyFilter, refreshKey]);

  async function handleDeleteQuestion(id: string) {
    if (!confirm("Apakah Anda yakin ingin menghapus soal ini secara permanen?")) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/questions/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        alert("Soal berhasil dihapus!");
        setRefreshKey((prev) => prev + 1);
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.error || "Gagal menghapus soal.");
      }
    } catch (err) {
      console.error("Delete question error:", err);
      alert("Terjadi kesalahan sistem saat menghapus soal.");
    }
  }

  function handleOpenAddModal() {
    setEditingQuestion(null);
    setInitialAudioUrl("");
    setInitialDifficulty("EASY");
    setIsQuestionModalOpen(true);
  }

  async function handleDeleteAudioGroup(questionsToDelete: QuestionRow[]) {
    if (
      !confirm(
        `Apakah Anda yakin ingin menghapus audio ini beserta seluruh (${questionsToDelete.length}) pertanyaan di dalamnya secara permanen?`
      )
    ) {
      return;
    }
    setIsQuestionsLoading(true);
    try {
      const deletePromises = questionsToDelete.map((q) =>
        fetch(`/api/admin/questions/${q.id}`, { method: "DELETE" })
      );
      const results = await Promise.all(deletePromises);
      const allOk = results.every((res) => res.ok);
      if (allOk) {
        alert("Seluruh kelompok soal audio berhasil dihapus!");
      } else {
        alert("Sebagian soal gagal dihapus. Silakan refresh halaman.");
      }
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      console.error("Delete audio group error:", err);
      alert("Terjadi kesalahan sistem saat menghapus kelompok audio.");
    } finally {
      setIsQuestionsLoading(false);
    }
  }

  function handleOpenAddModalForAudio(audioUrl: string, difficulty: string) {
    setEditingQuestion(null);
    setInitialAudioUrl(audioUrl);
    setInitialDifficulty(difficulty);
    setIsQuestionModalOpen(true);
  }

  function handleOpenEditModal(q: QuestionRow) {
    setEditingQuestion(q);
    setIsQuestionModalOpen(true);
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-gray-150 dark:border-gray-800">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="h-6 w-px bg-blue-600 dark:bg-blue-400"></div>
            <h1 className="font-hanken text-3xl font-extrabold text-gray-955 dark:text-white">
              {getSectionTitle(fixedSection)}
            </h1>
          </div>
          <p className="font-inter text-sm text-gray-500 dark:text-gray-400">
            {getSectionDesc(fixedSection)}
          </p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="bg-blue-600 hover:bg-blue-750 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all shadow-md shadow-blue-500/10 border-0 cursor-pointer self-start md:self-auto"
        >
          <span className="material-symbols-outlined text-sm font-bold">add</span> Tambah Soal Baru
        </button>
      </header>

      <div className="bg-white dark:bg-gray-850 rounded-3xl border border-gray-150 dark:border-gray-700 shadow-sm overflow-hidden">
        <QuestionsFilterBar
          questionsSearch={questionsSearch}
          onSearchChange={setQuestionsSearch}
          difficultyFilter={difficultyFilter}
          onDifficultyChange={(value) => {
            setDifficultyFilter(value);
            setQuestionsPage(1);
          }}
          sectionFilter={sectionFilter}
          onSectionChange={(value) => {
            setSectionFilter(value);
            setQuestionsPage(1);
          }}
          fixedSection={fixedSection}
        />

        {sectionFilter === "LISTENING" ? (
          <ListeningGroupsView
            isLoading={isQuestionsLoading}
            groups={listeningAudioGroups}
            expandedGroups={expandedGroups}
            onToggleExpand={toggleGroupExpand}
            onAddQuestionForAudio={handleOpenAddModalForAudio}
            onDeleteAudioGroup={(qs) => void handleDeleteAudioGroup(qs)}
            onEditQuestion={handleOpenEditModal}
            onDeleteQuestion={(id) => void handleDeleteQuestion(id)}
          />
        ) : (
          <QuestionsTable
            isLoading={isQuestionsLoading}
            questions={questions}
            onEditQuestion={handleOpenEditModal}
            onDeleteQuestion={(id) => void handleDeleteQuestion(id)}
          />
        )}

        {!isQuestionsLoading && questionsTotalPages > 1 && (
          <QuestionsPagination
            page={questionsPage}
            totalPages={questionsTotalPages}
            totalCount={questionsTotalCount}
            onPrev={() => setQuestionsPage((prev) => Math.max(1, prev - 1))}
            onNext={() => setQuestionsPage((prev) => Math.min(questionsTotalPages, prev + 1))}
          />
        )}
      </div>

      {isQuestionModalOpen && (
        <QuestionFormModal
          isOpen={isQuestionModalOpen}
          key={editingQuestion ? `edit-${editingQuestion.id}` : `add-${initialAudioUrl || "new"}`}
          onClose={() => setIsQuestionModalOpen(false)}
          fixedSection={fixedSection}
          editingQuestion={editingQuestion}
          initialAudioUrl={initialAudioUrl}
          initialDifficulty={initialDifficulty}
          onSaveSuccess={() => {
            setQuestionsPage(1);
            setRefreshKey((prev) => prev + 1);
          }}
        />
      )}
    </div>
  );
}
