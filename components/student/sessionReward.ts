export function sessionReward(correct: number, total: number) {
  if (total > 0 && correct === total) {
    return { icon: 'trophy', title: 'Skor sempurna!' } as const;
  }
  if (total > 0 && correct / total >= 0.8) {
    return { icon: 'star', title: 'Sesi selesai dengan gemilang!' } as const;
  }
  return { icon: 'complete', title: 'Sesi selesai!' } as const;
}
