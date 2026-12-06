"use client";

import type { ListeningAudioGroup, QuestionRow } from "./types";

interface ListeningGroupsViewProps {
  isLoading: boolean;
  groups: ListeningAudioGroup[];
  expandedGroups: Record<string, boolean>;
  onToggleExpand: (audioUrl: string) => void;
  onAddQuestionForAudio: (audioUrl: string, difficulty: string) => void;
  onDeleteAudioGroup: (questions: QuestionRow[]) => void;
  onEditQuestion: (q: QuestionRow) => void;
  onDeleteQuestion: (id: string) => void;
}

export default function ListeningGroupsView({
  isLoading,
  groups,
  expandedGroups,
  onToggleExpand,
  onAddQuestionForAudio,
  onDeleteAudioGroup,
  onEditQuestion,
  onDeleteQuestion,
}: ListeningGroupsViewProps) {
  return (
    <div className="p-6 space-y-6">
      {isLoading ? (
        <div className="space-y-6">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="animate-pulse bg-white dark:bg-gray-855 rounded-3xl border border-gray-150 dark:border-gray-700 p-6 space-y-4">
              <div className="flex justify-between items-center pb-4 border-b border-gray-100 dark:border-gray-800">
                <div className="h-6 w-48 bg-gray-200 dark:bg-gray-800 rounded-lg"></div>
                <div className="h-6 w-32 bg-gray-200 dark:bg-gray-800 rounded-lg"></div>
              </div>
              <div className="space-y-3">
                <div className="h-12 bg-gray-200 dark:bg-gray-800 rounded-lg"></div>
                <div className="h-12 bg-gray-200 dark:bg-gray-800 rounded-lg"></div>
              </div>
            </div>
          ))}
        </div>
      ) : groups.length === 0 ? (
        <div className="py-12 text-center text-xs font-semibold text-gray-400 dark:text-gray-550 bg-gray-55/10 dark:bg-gray-900/5 rounded-2xl">
          Tidak ada berkas audio ditemukan. Klik &quot;Tambah Soal Baru&quot; di atas untuk mulai menambahkan.
        </div>
      ) : (
        groups.map((group, groupIdx) => {
          const isExpanded = !!expandedGroups[group.audioUrl];
          return (
            <div key={groupIdx} className="bg-white dark:bg-gray-855 rounded-3xl border border-gray-150 dark:border-gray-700 shadow-sm p-6 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-gray-800">
                <div
                  onClick={() => onToggleExpand(group.audioUrl)}
                  className="space-y-1 text-left cursor-pointer select-none flex-1 flex items-start gap-3 group/header"
                >
                  <span className="material-symbols-outlined text-teal-650 dark:text-teal-400 text-lg mt-0.5">audiotrack</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-hanken font-bold text-gray-955 dark:text-white text-base group-hover/header:text-blue-600 dark:group-hover/header:text-blue-400 transition-colors flex items-center gap-1.5">
                        {group.topic} #{groupIdx + 1}
                        <span className={`material-symbols-outlined text-gray-400 text-lg transition-transform duration-200 ${
                          isExpanded ? "rotate-180" : ""
                        }`}>
                          expand_more
                        </span>
                      </h3>
                      <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold border ${
                        group.difficulty === "EASY" ? "bg-green-50 dark:bg-green-955/20 text-green-600 dark:text-green-400 border-green-200/20" :
                        group.difficulty === "MEDIUM" ? "bg-amber-50 dark:bg-amber-955/20 text-amber-600 dark:text-amber-400 border-amber-200/20" :
                        "bg-red-50 dark:bg-red-950/20 text-red-655 dark:text-red-400 border-red-200/20"
                      }`}>
                        {group.difficulty}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-400 font-mono truncate max-w-md" title={group.audioUrl}>
                      Sumber: {group.audioUrl.split("/").pop()} ({group.questions.length} Soal)
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {group.audioUrl && (
                    <div className="bg-gray-50 dark:bg-gray-900/50 px-3 py-1 rounded-xl border border-gray-100 dark:border-gray-800 flex items-center">
                      <audio src={group.audioUrl} controls className="h-6 w-48 text-xs bg-transparent" />
                    </div>
                  )}
                  <button
                    onClick={() => onAddQuestionForAudio(group.audioUrl, group.difficulty)}
                    className="bg-blue-600 hover:bg-blue-750 text-white text-[10px] font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all border-0 cursor-pointer shadow-sm shadow-blue-500/10"
                  >
                    <span className="material-symbols-outlined text-xs">add</span>
                    Tambah Soal ke Audio Ini
                  </button>
                  <button
                    onClick={() => onDeleteAudioGroup(group.questions)}
                    className="bg-red-600 hover:bg-red-750 text-white text-[10px] font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all border-0 cursor-pointer shadow-sm shadow-red-500/10"
                    title="Hapus Audio & Semua Soal"
                  >
                    <span className="material-symbols-outlined text-xs">delete</span>
                    Hapus Audio & Semua Soal
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="space-y-4 pt-2 animate-fadeIn">
                  {group.questions.map((q, idx) => (
                    <div key={q.id} className="p-4 bg-gray-50/50 dark:bg-gray-900/10 border border-gray-150 dark:border-gray-800 rounded-2xl space-y-4 text-left relative group">
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-lg bg-teal-600 text-white flex items-center justify-center font-mono font-bold text-xs">
                            {idx + 1}
                          </span>
                          <p className="font-hanken text-xs font-bold text-gray-955 dark:text-white leading-relaxed pt-0.5">
                            {q.questionText}
                          </p>
                        </div>

                        <div className="flex gap-1.5">
                          <button
                            onClick={() => onEditQuestion(q)}
                            className="text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-955/30 p-1.5 rounded-xl transition-all border-0 bg-transparent cursor-pointer flex items-center"
                            title="Edit Soal"
                          >
                            <span className="material-symbols-outlined text-base">edit</span>
                          </button>
                          <button
                            onClick={() => onDeleteQuestion(q.id)}
                            className="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-955/30 p-1.5 rounded-xl transition-all border-0 bg-transparent cursor-pointer flex items-center"
                            title="Hapus Soal"
                          >
                            <span className="material-symbols-outlined text-base">delete</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] pl-9">
                        {q.options.map((opt) => {
                          const isCorrect = opt === q.correctAnswer;
                          return (
                            <div key={opt} className={`p-2.5 rounded-lg border ${
                              isCorrect
                                ? "bg-green-50/50 dark:bg-green-950/20 border-green-200 dark:border-green-900/35 text-green-755 dark:text-green-400 font-bold"
                                : "bg-white dark:bg-gray-855 border-gray-100 dark:border-gray-800 text-gray-500"
                            }`}>
                              {opt}
                            </div>
                          );
                        })}
                      </div>

                      {q.explanation && (
                        <p className="text-[10px] text-gray-400 pl-9 italic">
                          Penjelasan: {q.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
