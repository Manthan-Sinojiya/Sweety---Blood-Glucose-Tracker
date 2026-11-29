// src/validators/reading.validator.js
// Zod schemas and business-rule assertions for readings and reports.
const { z } = require('zod');
const AppError = require('../utils/AppError');
const { todayString } = require('../utils/date');
const {
  SLOTS,
  SLOT_LABELS,
  MIN_VALUE,
  MAX_VALUE,
  MAX_READINGS_PER_DAY,
  MESSAGES,
} = require('../constants/readings');

const readingBodySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, MESSAGES.INVALID_DATE),
  slot: z.enum(SLOTS, { errorMap: () => ({ message: MESSAGES.INVALID_SLOT }) }),
  value: z.preprocess(
    (val) => (val === undefined || val === null || val === '' ? undefined : Number(val)),
    z.number({
      required_error: MESSAGES.MISSING_VALUE,
      invalid_type_error: MESSAGES.MISSING_VALUE,
    })
      .int(MESSAGES.VALUE_OUT_OF_RANGE)
      .min(MIN_VALUE, MESSAGES.VALUE_OUT_OF_RANGE)
      .max(MAX_VALUE, MESSAGES.VALUE_OUT_OF_RANGE),
  ),
}).strict();

const readingIdParamsSchema = z.object({
  id: z.string()
    .regex(/^\d+$/, MESSAGES.INVALID_ID)
    .transform(Number)
    .refine((n) => n >= 1, MESSAGES.INVALID_ID),
});

const listReadingsQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, MESSAGES.INVALID_DATE).optional(),
  page: z.string()
    .regex(/^\d+$/, 'Page must be a positive whole number.')
    .transform(Number)
    .refine((n) => n >= 1, 'Page must be a positive whole number.')
    .default('1'),
  limit: z.string()
    .regex(/^\d+$/, 'Limit must be a whole number between 1 and 100.')
    .transform(Number)
    .refine((n) => n >= 1 && n <= 100, 'Limit must be a whole number between 1 and 100.')
    .default('20'),
});

const chartQuerySchema = z.object({
  month: z.string({ required_error: MESSAGES.INVALID_MONTH })
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, MESSAGES.INVALID_MONTH),
});

const reportQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, MESSAGES.INVALID_DATE).optional(),
});

function duplicateSlotError(slot) {
  const label = SLOT_LABELS[slot];
  const article = /^[aeiou]/i.test(label) ? 'an' : 'a';
  return new AppError(`You already have ${article} ${label} reading for this date.`, 409);
}

function assertNotFuture(dateStr) {
  if (dateStr > todayString()) {
    throw new AppError(MESSAGES.FUTURE_DATE, 400);
  }
}

function assertNoDuplicateSlot(existingReadings, slot, excludeId = null) {
  const taken = existingReadings.find((r) => r.slot === slot && r.id !== excludeId);
  if (taken) {
    throw duplicateSlotError(slot);
  }
}

function assertMaxReadingsPerDay(existingReadings, excludeId = null) {
  const count = existingReadings.filter((r) => r.id !== excludeId).length;
  if (count >= MAX_READINGS_PER_DAY) {
    throw new AppError(MESSAGES.MAX_PER_DAY, 400);
  }
}

module.exports = {
  readingBodySchema,
  readingIdParamsSchema,
  listReadingsQuerySchema,
  chartQuerySchema,
  reportQuerySchema,
  duplicateSlotError,
  assertNotFuture,
  assertNoDuplicateSlot,
  assertMaxReadingsPerDay,
};
