// src/validators/reading.validator.js
// All business-rule validation lives here so the controller stays thin.
const { z } = require('zod');

// ── Slot labels (used in user-facing messages) ───────────────────────────────
const SLOT_LABELS = {
  morning:          'Morning (fasting)',
  after_breakfast:  'After breakfast',
  after_lunch:      'After lunch',
  after_dinner:     'After dinner',
};

const VALID_SLOTS = Object.keys(SLOT_LABELS);

// ── Zod schema ────────────────────────────────────────────────────────────────
const readingSchema = z.object({
  date:  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format.'),
  slot:  z.enum(VALID_SLOTS, { errorMap: () => ({ message: 'Invalid slot.' }) }),
  value: z.number({
             required_error: 'Please enter a glucose value.',
             invalid_type_error: 'Please enter a glucose value.',
           })
           .int('Value must be between 40 and 600 mg/dl.')
           .min(40, 'Value must be between 40 and 600 mg/dl.')
           .max(600, 'Value must be between 40 and 600 mg/dl.'),
}).strict();

/**
 * Validate raw request body for a reading.
 * value is sent as JSON number; date & slot as strings.
 */
function validateReading(body) {
  // Coerce value to number so Zod can type-check properly
  const data = {
    ...body,
    value: body.value === undefined || body.value === null || body.value === '' ? undefined : Number(body.value),
  };

  const result = readingSchema.safeParse(data);
  if (!result.success) {
    const message = result.error.errors[0].message;
    const err = new Error(message);
    err.isValidation = true;
    err.status = 400;
    throw err;
  }
  return result.data;
}

/**
 * Returns today's date string (server calendar date) as "YYYY-MM-DD".
 */
function todayString() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Throws a validation error if `dateStr` is in the future.
 */
function assertNotFuture(dateStr) {
  if (dateStr > todayString()) {
    const err = new Error('Date cannot be in the future.');
    err.isValidation = true;
    err.status = 400;
    throw err;
  }
}

function duplicateSlotError(slot) {
  const label = SLOT_LABELS[slot];
  const article = /^[aeiou]/i.test(label) ? 'an' : 'a';
  const err = new Error(`You already have ${article} ${label} reading for this date.`);
  err.isValidation = true;
  err.status = 409;
  return err;
}

/**
 * Throws a validation error if the slot is already taken for that date.
 * Pass `excludeId` when editing so we don't flag the row being updated.
 */
function assertNoDuplicateSlot(existingReadings, slot, excludeId = null) {
  const taken = existingReadings.find(
    (r) => r.slot === slot && r.id !== excludeId,
  );
  if (taken) {
    throw duplicateSlotError(slot);
  }
}

/**
 * Throws if the day already has 4 readings (excluding the one being edited).
 */
function assertMaxReadingsPerDay(existingReadings, excludeId = null) {
  const count = existingReadings.filter((r) => r.id !== excludeId).length;
  if (count >= 4) {
    const err = new Error('You can add only 4 readings per day.');
    err.isValidation = true;
    err.status = 400;
    throw err;
  }
}

function validatePagination(query) {
  let page = 1;
  let limit = 20;

  if (query.page !== undefined) {
    if (!/^\d+$/.test(String(query.page)) || Number(query.page) < 1) {
      const err = new Error('Page must be a positive whole number.');
      err.isValidation = true;
      err.status = 400;
      throw err;
    }
    page = Number(query.page);
  }

  if (query.limit !== undefined) {
    if (!/^\d+$/.test(String(query.limit)) || Number(query.limit) < 1 || Number(query.limit) > 100) {
      const err = new Error('Limit must be a whole number between 1 and 100.');
      err.isValidation = true;
      err.status = 400;
      throw err;
    }
    limit = Number(query.limit);
  }

  return { page, limit };
}

function validateMonth(month) {
  if (!month || !/^\d{4}-(0[1-9]|1[0-2])$/.test(String(month))) {
    const err = new Error('Month must be in YYYY-MM format.');
    err.isValidation = true;
    err.status = 400;
    throw err;
  }
  return String(month);
}

function validateIdParam(id) {
  if (!/^\d+$/.test(String(id)) || Number(id) < 1) {
    const err = new Error('Invalid reading id.');
    err.isValidation = true;
    err.status = 400;
    throw err;
  }
  return Number(id);
}

function validateDateQuery(date) {
  if (date === undefined) return undefined;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date))) {
    const err = new Error('Date must be in YYYY-MM-DD format.');
    err.isValidation = true;
    err.status = 400;
    throw err;
  }
  return String(date);
}

module.exports = {
  validateReading,
  validatePagination,
  validateMonth,
  validateIdParam,
  validateDateQuery,
  assertNotFuture,
  assertNoDuplicateSlot,
  assertMaxReadingsPerDay,
  duplicateSlotError,
  SLOT_LABELS,
  todayString,
};
