export interface AttendanceSpan {
  checkedInAt: Date | string;
  checkedOutAt?: Date | string | null;
}

export interface TimeSpan { startedAt: Date | string; endedAt?: Date | string | null }

const milliseconds = (value: Date | string) => new Date(value).getTime();

export function durationMinutes(span: TimeSpan, now = new Date()): number {
  const start = milliseconds(span.startedAt);
  const end = span.endedAt ? milliseconds(span.endedAt) : now.getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return 0;
  return (end - start) / 60_000;
}

export function netAttendanceMinutes(
  attendance: AttendanceSpan,
  breaks: TimeSpan[] = [],
  now = new Date(),
): number {
  const total = durationMinutes({ startedAt: attendance.checkedInAt, endedAt: attendance.checkedOutAt }, now);
  const overlap = breaks.reduce((sum, item) => {
    const start = Math.max(milliseconds(item.startedAt), milliseconds(attendance.checkedInAt));
    const attendanceEnd = attendance.checkedOutAt ? milliseconds(attendance.checkedOutAt) : now.getTime();
    const end = Math.min(item.endedAt ? milliseconds(item.endedAt) : now.getTime(), attendanceEnd);
    return sum + Math.max(0, end - start) / 60_000;
  }, 0);
  return Math.max(0, total - overlap);
}

export function formatHours(minutes: number): string {
  const wholeMinutes = Math.floor(Math.max(0, minutes));
  return `${Math.floor(wholeMinutes / 60)}h ${wholeMinutes % 60}m`;
}
