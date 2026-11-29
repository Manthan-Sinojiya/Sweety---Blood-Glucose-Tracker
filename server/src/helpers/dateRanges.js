// src/helpers/dateRanges.js
// Pure functions for computing report date ranges – easy to unit-test.

/**
 * Returns { from, to } for the daily report (just the given date).
 * @param {string} dateStr – "YYYY-MM-DD"
 */
function dailyRange(dateStr) {
  return { from: dateStr, to: dateStr };
}

/**
 * Returns { from, to } for month-to-date:
 * from = 1st of dateStr's month, to = dateStr.
 * @param {string} dateStr – "YYYY-MM-DD"
 */
function monthToDateRange(dateStr) {
  const from = dateStr.slice(0, 7) + '-01'; // e.g. "2026-11-01"
  return { from, to: dateStr };
}

/**
 * Returns { from, to } for the entire calendar month BEFORE dateStr's month.
 * Example: dateStr = "2026-11-15"  → { from: "2026-10-01", to: "2026-10-31" }
 * Example: dateStr = "2026-01-10"  → { from: "2025-12-01", to: "2025-12-31" }
 * Handles leap-year February correctly by using Date arithmetic.
 * @param {string} dateStr – "YYYY-MM-DD"
 */
function previousMonthRange(dateStr) {
  const [year, month] = dateStr.split('-').map(Number);

  // Compute the previous month's year and 1-based month number
  let prevYear = year;
  let prevMonth = month - 1; // 0 = December of previous year
  if (prevMonth === 0) {
    prevMonth = 12;
    prevYear -= 1;
  }

  // Pad to 2 digits
  const mm = String(prevMonth).padStart(2, '0');

  // Last day: day 0 of the *current* month = last day of previous month
  const lastDay = new Date(year, month - 1, 0).getDate(); // month-1 is 0-indexed
  const dd = String(lastDay).padStart(2, '0');

  return {
    from: `${prevYear}-${mm}-01`,
    to:   `${prevYear}-${mm}-${dd}`,
  };
}

module.exports = { dailyRange, monthToDateRange, previousMonthRange };
