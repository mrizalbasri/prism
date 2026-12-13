import { describe, expect, it } from 'vitest';
import { sessionReward } from '@/components/student/sessionReward';
import { currentStreak } from '@/components/student/grammar/grammarRewards';

describe('Grammar practice rewards', () => {
  it.each([
    [0, 5, 'complete'],
    [3, 5, 'complete'],
    [4, 5, 'star'],
    [5, 5, 'trophy'],
  ])('awards %i/%i the %s badge', (correct, total, icon) => {
    expect(sessionReward(correct, total).icon).toBe(icon);
  });

  it('starts at zero while exercises are loading or the current item is unavailable', () => {
    expect(currentStreak([], 0, {})).toBe(0);
    expect(currentStreak([{ id: 'a' }], 1, { a: { isCorrect: true } })).toBe(0);
  });

  it('counts consecutive correct answers only within the current session', () => {
    const exercises = ['a', 'b', 'c', 'd', 'e'].map(id => ({ id }));
    const right = { isCorrect: true };
    const results = { a: right, b: right, c: right, d: { isCorrect: false }, e: right };
    expect(currentStreak(exercises, 2, results)).toBe(3);
    expect(currentStreak(exercises, 3, results)).toBe(0);
    expect(currentStreak(exercises, 4, results)).toBe(1);
    expect(currentStreak(exercises, 0, {})).toBe(0);
  });
});
