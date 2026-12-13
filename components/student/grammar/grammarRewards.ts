export function currentStreak(
  exercises: readonly { id: string }[],
  index: number,
  results: Record<string, { isCorrect: boolean }>,
) {
  let count = 0;
  for (let i = index; i >= 0; i--) {
    const exercise = exercises[i];
    if (!exercise || !results[exercise.id]?.isCorrect) break;
    count++;
  }
  return count;
}
