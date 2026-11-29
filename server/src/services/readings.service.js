// src/services/readings.service.js
const pool = require('../config/db');
const {
  assertNotFuture,
  assertNoDuplicateSlot,
  assertMaxReadingsPerDay,
  duplicateSlotError,
} = require('../validators/reading.validator');

/** Fetch all readings for a user on a given date. */
async function getReadingsForDate(userId, dateStr) {
  const { rows } = await pool.query(
    `SELECT id, user_id, reading_date::text AS reading_date, slot, value, created_at, updated_at
     FROM readings
     WHERE user_id = $1 AND reading_date = $2
     ORDER BY
       CASE slot
         WHEN 'morning'         THEN 1
         WHEN 'after_breakfast' THEN 2
         WHEN 'after_lunch'     THEN 3
         WHEN 'after_dinner'    THEN 4
       END`,
    [userId, dateStr],
  );
  return rows;
}

/** List readings for a user, optionally filtered by date. Supports pagination. */
async function listReadings(userId, { date, page = 1, limit = 20 } = {}) {
  const offset = (page - 1) * limit;
  const params = [userId];
  let where = 'WHERE user_id = $1';

  if (date) {
    params.push(date);
    where += ` AND reading_date = $${params.length}`;
  }

  // Run data query and count query in parallel
  const [dataResult, countResult] = await Promise.all([
    pool.query(
      `SELECT id, reading_date::text AS reading_date, slot, value, created_at, updated_at
       FROM readings ${where}
       ORDER BY reading_date DESC, CASE slot
         WHEN 'morning' THEN 1 WHEN 'after_breakfast' THEN 2
         WHEN 'after_lunch' THEN 3 WHEN 'after_dinner' THEN 4
       END
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset],
    ),
    pool.query(`SELECT COUNT(*) FROM readings ${where}`, params),
  ]);

  const total = parseInt(countResult.rows[0].count, 10);
  const totalPages = Math.ceil(total / limit);

  return {
    data: dataResult.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
}

/** Create a new reading after all business-rule checks. */
async function createReading(userId, { date, slot, value }) {
  assertNotFuture(date);

  const existing = await getReadingsForDate(userId, date);
  assertMaxReadingsPerDay(existing);
  assertNoDuplicateSlot(existing, slot);

  try {
    const { rows } = await pool.query(
      `INSERT INTO readings (user_id, reading_date, slot, value)
       VALUES ($1, $2, $3, $4)
       RETURNING id, reading_date::text AS reading_date, slot, value, created_at, updated_at`,
      [userId, date, slot, value],
    );
    return rows[0];
  } catch (err) {
    // Fallback: DB unique-constraint violation
    if (err.code === '23505') {
      throw duplicateSlotError(slot);
    }
    throw err;
  }
}

/** Get a single reading by id, asserting ownership. Returns 404 if not found/owned. */
async function getReadingByIdForUser(userId, readingId) {
  const { rows } = await pool.query(
    `SELECT id, user_id, reading_date::text AS reading_date, slot, value
     FROM readings
     WHERE id = $1 AND user_id = $2`,
    [readingId, userId],
  );
  if (!rows[0]) {
    const err = new Error('Reading not found.');
    err.status = 404;
    throw err;
  }
  return rows[0];
}

/** Update a reading, re-applying all business-rule checks. */
async function updateReading(userId, readingId, { date, slot, value }) {
  // Assert ownership first
  await getReadingByIdForUser(userId, readingId);

  assertNotFuture(date);

  const existing = await getReadingsForDate(userId, date);
  // Exclude the current reading from max/duplicate checks (edit scenario)
  assertMaxReadingsPerDay(existing, readingId);
  assertNoDuplicateSlot(existing, slot, readingId);

  try {
    const { rows } = await pool.query(
      `UPDATE readings
       SET reading_date = $1, slot = $2, value = $3, updated_at = NOW()
       WHERE id = $4 AND user_id = $5
       RETURNING id, reading_date::text AS reading_date, slot, value, created_at, updated_at`,
      [date, slot, value, readingId, userId],
    );
    return rows[0];
  } catch (err) {
    if (err.code === '23505') {
      const label = SLOT_LABELS[slot];
      const e = new Error(`You already have a ${label} reading for this date.`);
      e.isValidation = true;
      e.status = 409;
      throw e;
    }
    throw err;
  }
}

/** Delete a reading, asserting ownership. */
async function deleteReading(userId, readingId) {
  await getReadingByIdForUser(userId, readingId); // throws 404 if not owned
  await pool.query('DELETE FROM readings WHERE id = $1 AND user_id = $2', [readingId, userId]);
}

/** Daily average glucose values for a given YYYY-MM month, for the chart. */
async function getMonthlyChartData(userId, month) {
  const startDate = `${month}-01`;
  const { rows } = await pool.query(
    `SELECT
       reading_date::text AS date,
       ROUND(AVG(value)::numeric, 1)::float AS average
     FROM readings
     WHERE user_id = $1
       AND reading_date >= $2::date
       AND reading_date < ($2::date + INTERVAL '1 month')
     GROUP BY reading_date
     ORDER BY reading_date ASC`,
    [userId, startDate],
  );
  return rows;
}

module.exports = { listReadings, createReading, updateReading, deleteReading, getMonthlyChartData };
