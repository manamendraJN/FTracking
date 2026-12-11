export interface WorkTimeEntry {
  duration_minutes: number;
  started_at?: Date | string | null;
  ended_at?: Date | string | null;
}

export function trackedMinutes(entries: WorkTimeEntry[], now = Date.now()): number {
  return entries.reduce((total, entry) => {
    const completed = Number(entry.duration_minutes) || 0;
    if (!entry.started_at || entry.ended_at) return total + completed;
    const elapsed = Math.max(0, Math.floor((now - new Date(entry.started_at).getTime()) / 60_000));
    return total + completed + elapsed;
  }, 0);
}

export function taskTimerReadout(entries: WorkTimeEntry[], estimatedMinutes: number | null, now = Date.now()): string {
  const elapsedSeconds = entries.reduce((total, entry) => {
    if (entry.started_at && !entry.ended_at) return total + Math.max(0, Math.floor((now - new Date(entry.started_at).getTime()) / 1000));
    return total + (Number(entry.duration_minutes) || 0) * 60;
  }, 0);
  const clock = (seconds: number) => `${String(Math.floor(seconds / 3600)).padStart(2, '0')}:${String(Math.floor(seconds % 3600 / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  if (estimatedMinutes === null) return `Elapsed ${clock(elapsedSeconds)}`;
  const remainingSeconds = estimatedMinutes * 60 - elapsedSeconds;
  return remainingSeconds >= 0 ? `${clock(remainingSeconds)} left` : `Over estimate ${clock(-remainingSeconds)}`;
}
