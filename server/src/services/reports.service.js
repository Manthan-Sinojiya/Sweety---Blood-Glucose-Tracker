// src/services/reports.service.js
const pool = require('../config/db');
const { dailyRange, monthToDateRange, previousMonthRange } = require('../helpers/dateRanges');
const { todayString } = require('../validators/reading.validator');

/**
 * Run a single SQL aggregate query over a date range for a user.
 * Returns { count, highest, lowest, average } where average is rounded to 1 dp.
 */
async function aggregateRange(userId, from, to) {
  const { rows } = await pool.query(
    `SELECT
       COUNT(*)::int           AS count,
       MAX(value)              AS highest,
       MIN(value)              AS lowest,
       ROUND(AVG(value)::numeric, 1) AS average
     FROM readings
     WHERE user_id = $1
       AND reading_date >= $2
       AND reading_date <= $3`,
    [userId, from, to],
  );

  const row = rows[0];
  return {
    count:   row.count,
    highest: row.highest !== null ? Number(row.highest) : null,
    lowest:  row.lowest  !== null ? Number(row.lowest)  : null,
    average: row.average !== null ? Number(row.average) : null,
  };
}

/**
 * Fetch individual readings for the daily report (with slot labels).
 */
async function getDailyReadings(userId, dateStr) {
  const { rows } = await pool.query(
    `SELECT id, slot, value, reading_date::text AS reading_date
     FROM readings
     WHERE user_id = $1 AND reading_date = $2
     ORDER BY CASE slot
       WHEN 'morning' THEN 1 WHEN 'after_breakfast' THEN 2
       WHEN 'after_lunch' THEN 3 WHEN 'after_dinner' THEN 4
     END`,
    [userId, dateStr],
  );
  return rows;
}

/**
 * Build the full three-report response object.
 */
async function buildReports(userId, dateStr) {
  // Date must not be in the future (soft guard – reports for future = all null)
  const date = dateStr && dateStr <= todayString() ? dateStr : todayString();

  const daily    = dailyRange(date);
  const mtd      = monthToDateRange(date);
  const prevMonth = previousMonthRange(date);

  // Run all DB calls in parallel for speed
  const [dailyAgg, mtdAgg, prevAgg, dailyReadings] = await Promise.all([
    aggregateRange(userId, daily.from,     daily.to),
    aggregateRange(userId, mtd.from,       mtd.to),
    aggregateRange(userId, prevMonth.from, prevMonth.to),
    getDailyReadings(userId, date),
  ]);

  return {
    daily: {
      ...daily,
      ...dailyAgg,
      readings: dailyReadings,
    },
    monthToDate: {
      ...mtd,
      ...mtdAgg,
    },
    previousMonth: {
      ...prevMonth,
      ...prevAgg,
    },
  };
}

module.exports = { buildReports };
