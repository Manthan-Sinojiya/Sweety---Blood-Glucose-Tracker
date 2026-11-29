// src/utils/date.js
// Pure string-based date helpers ("YYYY-MM-DD") to avoid timezone bugs.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Returns today's local date as "YYYY-MM-DD". */
export function todayLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Formats "2026-11-01" as "1 Nov 2026". */
export function formatFriendlyDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** Formats a date range as "1 Nov – 15 Nov 2026". */
export function formatFriendlyRange(from, to) {
  if (!from || !to) return '';
  const [y1, m1, d1] = from.split('-').map(Number);
  const [y2, m2, d2] = to.split('-').map(Number);
  if (y1 === y2) {
    return `${d1} ${MONTHS[m1 - 1]} – ${d2} ${MONTHS[m2 - 1]} ${y1}`;
  }
  return `${formatFriendlyDate(from)} – ${formatFriendlyDate(to)}`;
}

/** Returns "Today (29 Nov 2026)" when `from` equals today, otherwise "1 Nov 2026". */
export function buildReportLabel(from, todayStr = todayLocal()) {
  if (!from) return '';
  const formatted = formatFriendlyDate(from);
  return from === todayStr ? `Today (${formatted})` : formatted;
}

/** Shifts a "YYYY-MM-DD" string by `deltaDays` using UTC calendar arithmetic. */
export function shiftDate(dateStr, deltaDays) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

/** Formats "2026-11" as "Nov 2026". */
export function formatMonthTitle(monthStr) {
  if (!monthStr) return '';
  const [y, m] = monthStr.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}
