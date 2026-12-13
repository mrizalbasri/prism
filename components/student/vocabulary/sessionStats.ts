import type { SessionStats } from "./types";

export const initialStats: SessionStats = {
  cardsReviewed: 0,
  correctAnswers: 0,
  streak: 0,
  bestStreak: 0,
};

export function recordReview(previous: SessionStats, correct: boolean): SessionStats {
  const streak = correct ? previous.streak + 1 : 0;
  return {
    cardsReviewed: previous.cardsReviewed + 1,
    correctAnswers: previous.correctAnswers + (correct ? 1 : 0),
    streak,
    bestStreak: Math.max(previous.bestStreak, streak),
  };
}
