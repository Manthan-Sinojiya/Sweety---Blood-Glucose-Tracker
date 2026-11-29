// src/utils/date.js
// Pure date string helpers ("YYYY-MM-DD") to avoid timezone bugs.

/**
 * Returns today's server calendar date as "YYYY-MM-DD".
 * @returns {string}
 */
function todayString() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Returns { from, to } for the daily report.
 * @param {string} dateStr - "YYYY-MM-DD"
 * @returns {{ from: string, to: string }}
 */
function dailyRange(dateStr) {
  return { from: dateStr, to: dateStr };
}

/**
 * Returns { from, to } for month-to-date.
 * @param {string} dateStr - "YYYY-MM-DD"
 * @returns {{ from: string, to: string }}
 */
function monthToDateRange(dateStr) {
  return { from: `${dateStr.slice(0, 7)}-01`, to: dateStr };
}

/**
 * Returns { from, to } for the full calendar month before `dateStr`'s month.
 * Handles January -> December year wrap and leap-year February.
 * @param {string} dateStr - "YYYY-MM-DD"
 * @returns {{ from: string, to: string }}
 */
function previousMonthRange(dateStr) {
  const [year, month] = dateStr.split('-').map(Number);

  let prevYear = year;
  let prevMonth = month - 1;
  if (prevMonth === 0) {
    prevMonth = 12;
    prevYear -= 1;
  }

  const mm = String(prevMonth).padStart(2, '0');
  const lastDay = new Date(year, month - 1, 0).getDate();
  const dd = String(lastDay).padStart(2, '0');

  return {
    from: `${prevYear}-${mm}-01`,
    to: `${prevYear}-${mm}-${dd}`,
  };
}

module.exports = {
  todayString,
  dailyRange,
  monthToDateRange,
  previousMonthRange,
};
