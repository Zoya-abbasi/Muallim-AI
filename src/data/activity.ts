const dayKey = (d: Date) => d.toLocaleDateString("en-CA");

/** Consecutive days with activity, ending today or yesterday. Uses real record dates only. */
export function currentStreak(dates: string[]): number {
  const days = new Set(dates.map((d) => dayKey(new Date(d))));
  const cursor = new Date();
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function countToday(dates: string[]): number {
  const today = dayKey(new Date());
  return dates.filter((d) => dayKey(new Date(d)) === today).length;
}
