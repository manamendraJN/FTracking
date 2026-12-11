import { describe, expect, it } from 'vitest';
import { durationMinutes, formatHours, netAttendanceMinutes } from './attendance';

describe('attendance duration calculations', () => {
  const now = new Date('2026-12-10T12:00:00Z');

  it('keeps minute precision for a completed session', () => {
    expect(durationMinutes({ startedAt: '2026-12-10T08:00:00Z', endedAt: '2026-12-10T16:17:00Z' }, now)).toBe(497);
  });

  it('subtracts only breaks that overlap the attendance interval', () => {
    expect(netAttendanceMinutes(
      { checkedInAt: '2026-12-10T08:00:00Z', checkedOutAt: '2026-12-10T16:00:00Z' },
      [
        { startedAt: '2026-12-10T12:00:00Z', endedAt: '2026-12-10T12:30:00Z' },
        { startedAt: '2026-12-10T07:00:00Z', endedAt: '2026-12-10T08:10:00Z' },
      ], now,
    )).toBe(440);
  });

  it('does not invent a checkout for an open session', () => {
    expect(durationMinutes({ startedAt: '2026-12-10T11:00:00Z' }, now)).toBe(60);
  });

  it('formats whole minutes as hours and minutes', () => {
    expect(formatHours(497.8)).toBe('8h 17m');
  });
});
