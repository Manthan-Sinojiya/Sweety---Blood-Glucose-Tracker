// src/services/readings.service.js
const AppError = require('../utils/AppError');
const { MESSAGES } = require('../constants/readings');
const readingRepo = require('../repositories/reading.repository');
const {
  assertNotFuture,
  assertNoDuplicateSlot,
  assertMaxReadingsPerDay,
  duplicateSlotError,
} = require('../validators/reading.validator');

async function listReadings(userId, { date, page = 1, limit = 20 } = {}) {
  const offset = (page - 1) * limit;
  const { rows, total } = await readingRepo.listPaginated(userId, { date, limit, offset });

  return {
    data: rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function createReading(userId, { date, slot, value }) {
  assertNotFuture(date);

  const existing = await readingRepo.findByUserAndDate(userId, date);
  assertMaxReadingsPerDay(existing);
  assertNoDuplicateSlot(existing, slot);

  try {
    return await readingRepo.insertReading(userId, { date, slot, value });
  } catch (err) {
    if (err.code === '23505') {
      throw duplicateSlotError(slot);
    }
    throw err;
  }
}

async function assertOwnership(userId, readingId) {
  const reading = await readingRepo.findByIdForUser(userId, readingId);
  if (!reading) {
    throw new AppError(MESSAGES.READING_NOT_FOUND, 404);
  }
  return reading;
}

async function updateReading(userId, readingId, { date, slot, value }) {
  await assertOwnership(userId, readingId);
  assertNotFuture(date);

  const existing = await readingRepo.findByUserAndDate(userId, date);
  assertMaxReadingsPerDay(existing, readingId);
  assertNoDuplicateSlot(existing, slot, readingId);

  try {
    return await readingRepo.updateReadingRow(userId, readingId, { date, slot, value });
  } catch (err) {
    if (err.code === '23505') {
      throw duplicateSlotError(slot);
    }
    throw err;
  }
}

async function deleteReading(userId, readingId) {
  await assertOwnership(userId, readingId);
  await readingRepo.deleteReadingRow(userId, readingId);
}

async function getMonthlyChartData(userId, month) {
  return readingRepo.getMonthlyChart(userId, month);
}

module.exports = {
  listReadings,
  createReading,
  updateReading,
  deleteReading,
  getMonthlyChartData,
};
