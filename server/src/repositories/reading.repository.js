// src/repositories/reading.repository.js
// SQL-only data access for readings and report aggregates.
const pool = require('../config/db');

const SLOT_ORDER_SQL = `
  CASE slot
    WHEN 'morning' THEN 1
    WHEN 'after_breakfast' THEN 2
    WHEN 'after_lunch' THEN 3
    WHEN 'after_dinner' THEN 4
  END`;

async function findByUserAndDate(userId, dateStr) {
  const { rows } = await pool.query(
    `SELECT id, user_id, reading_date::text AS reading_date, slot, value, created_at, updated_at
     FROM readings
     WHERE user_id = $1 AND reading_date = $2
     ORDER BY ${SLOT_ORDER_SQL}`,
    [userId, dateStr],
  );
  return rows;
}

async function listPaginated(userId, { date, limit, offset }) {
  const params = [userId];
  let where = 'WHERE user_id = $1';
  if (date) {
    params.push(date);
    where += ` AND reading_date = $${params.length}`;
  }

  const [dataResult, countResult] = await Promise.all([
    pool.query(
      `SELECT id, reading_date::text AS reading_date, slot, value, created_at, updated_at
       FROM readings ${where}
       ORDER BY reading_date DESC, ${SLOT_ORDER_SQL}
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset],
    ),
    pool.query(`SELECT COUNT(*)::int AS total FROM readings ${where}`, params),
  ]);

  return {
    rows: dataResult.rows,
    total: countResult.rows[0].total,
  };
}

async function insertReading(userId, { date, slot, value }) {
  const { rows } = await pool.query(
    `INSERT INTO readings (user_id, reading_date, slot, value)
     VALUES ($1, $2, $3, $4)
     RETURNING id, reading_date::text AS reading_date, slot, value, created_at, updated_at`,
    [userId, date, slot, value],
  );
  return rows[0];
}

async function findByIdForUser(userId, readingId) {
  const { rows } = await pool.query(
    `SELECT id, user_id, reading_date::text AS reading_date, slot, value
     FROM readings
     WHERE id = $1 AND user_id = $2`,
    [readingId, userId],
  );
  return rows[0] || null;
}

async function updateReadingRow(userId, readingId, { date, slot, value }) {
  const { rows } = await pool.query(
    `UPDATE readings
     SET reading_date = $1, slot = $2, value = $3, updated_at = NOW()
     WHERE id = $4 AND user_id = $5
     RETURNING id, reading_date::text AS reading_date, slot, value, created_at, updated_at`,
    [date, slot, value, readingId, userId],
  );
  return rows[0] || null;
}

async function deleteReadingRow(userId, readingId) {
  await pool.query('DELETE FROM readings WHERE id = $1 AND user_id = $2', [readingId, userId]);
}

async function aggregateByRange(userId, from, to) {
  const { rows } = await pool.query(
    `SELECT
       COUNT(*)::int                 AS count,
       MAX(value)                    AS highest,
       MIN(value)                    AS lowest,
       ROUND(AVG(value)::numeric, 1) AS average
     FROM readings
     WHERE user_id = $1
       AND reading_date >= $2
       AND reading_date <= $3`,
    [userId, from, to],
  );
  return rows[0];
}

async function getMonthlyChart(userId, month) {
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

module.exports = {
  findByUserAndDate,
  listPaginated,
  insertReading,
  findByIdForUser,
  updateReadingRow,
  deleteReadingRow,
  aggregateByRange,
  getMonthlyChart,
};
