// tests/dateRanges.test.js – pure function unit tests (no DB needed)
const { dailyRange, monthToDateRange, previousMonthRange } = require('../src/helpers/dateRanges');

describe('dailyRange', () => {
  it('returns same date for from and to', () => {
    expect(dailyRange('2026-11-15')).toEqual({ from: '2026-11-15', to: '2026-11-15' });
  });
});

describe('monthToDateRange', () => {
  it('starts on the 1st of the given month', () => {
    expect(monthToDateRange('2026-11-15')).toEqual({ from: '2026-11-01', to: '2026-11-15' });
  });

  it('works when date is already the 1st', () => {
    expect(monthToDateRange('2026-11-01')).toEqual({ from: '2026-11-01', to: '2026-11-01' });
  });

  it('works at month end', () => {
    expect(monthToDateRange('2026-10-31')).toEqual({ from: '2026-10-01', to: '2026-10-31' });
  });
});

describe('previousMonthRange', () => {
  it('returns October for November selection', () => {
    expect(previousMonthRange('2026-11-15')).toEqual({ from: '2026-10-01', to: '2026-10-31' });
  });

  it('January → December of previous year (year boundary)', () => {
    expect(previousMonthRange('2026-01-10')).toEqual({ from: '2025-12-01', to: '2025-12-31' });
  });

  it('handles February leap year correctly', () => {
    // 2024 is a leap year; previous month of March 2024 → February 2024 (29 days)
    expect(previousMonthRange('2024-03-01')).toEqual({ from: '2024-02-01', to: '2024-02-29' });
  });

  it('handles non-leap February correctly', () => {
    // 2023 is not a leap year; previous month of March 2023 → February 2023 (28 days)
    expect(previousMonthRange('2023-03-15')).toEqual({ from: '2023-02-01', to: '2023-02-28' });
  });

  it('handles month-end boundary (selected = last day of month)', () => {
    expect(previousMonthRange('2026-10-31')).toEqual({ from: '2026-09-01', to: '2026-09-30' });
  });
});
