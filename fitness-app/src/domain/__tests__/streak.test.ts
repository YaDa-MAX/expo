import { addDays, daysBetween, startOfWeek, todayIso } from '../dates';
import { computeStreak } from '../streak';

describe('date helpers', () => {
  it('adds days across month borders', () => {
    expect(addDays('2026-08-30', 3)).toBe('2026-09-02');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
  });

  it('counts whole days between two dates', () => {
    expect(daysBetween('2026-08-01', '2026-08-08')).toBe(7);
    expect(daysBetween('2026-08-08', '2026-08-01')).toBe(-7);
  });

  it('starts the week on monday', () => {
    expect(startOfWeek('2026-08-09')).toBe('2026-08-03'); // sunday -> previous monday
    expect(startOfWeek('2026-08-03')).toBe('2026-08-03');
  });

  it('formats today as an ISO date', () => {
    expect(todayIso()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('computeStreak', () => {
  it('counts consecutive training days up to today', () => {
    const streak = computeStreak(['2026-08-07', '2026-08-08', '2026-08-09'], [], '2026-08-09');
    expect(streak.current).toBe(3);
  });

  it('keeps the streak alive on a day that has not been trained yet', () => {
    const streak = computeStreak(['2026-08-07', '2026-08-08'], [], '2026-08-09');
    expect(streak.current).toBe(2);
    expect(streak.trainedToday).toBe(false);
  });

  it('breaks when a day was neither trained nor a planned rest day', () => {
    const streak = computeStreak(['2026-08-05', '2026-08-08', '2026-08-09'], [], '2026-08-09');
    expect(streak.current).toBe(2);
  });

  it('bridges planned rest days without counting them', () => {
    const streak = computeStreak(['2026-08-06', '2026-08-09'], ['2026-08-07', '2026-08-08'], '2026-08-09');
    expect(streak.current).toBe(2);
  });

  it('ignores duplicate logs on the same day', () => {
    const streak = computeStreak(['2026-08-09', '2026-08-09', '2026-08-08'], [], '2026-08-09');
    expect(streak.current).toBe(2);
  });

  it('reports the longest streak ever reached', () => {
    const streak = computeStreak(
      ['2026-07-01', '2026-07-02', '2026-07-03', '2026-07-04', '2026-08-09'],
      [],
      '2026-08-09'
    );
    expect(streak.longest).toBe(4);
    expect(streak.current).toBe(1);
  });

  it('is zero without any training', () => {
    expect(computeStreak([], [], '2026-08-09')).toEqual({
      current: 0,
      longest: 0,
      trainedToday: false,
      lastTrainingDate: null,
    });
  });
});
