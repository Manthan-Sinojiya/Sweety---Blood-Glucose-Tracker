// src/constants/readings.js
// Single source of truth for reading slots, limits, and exact validation messages.

const SLOT_LABELS = {
  morning: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

const SLOTS = Object.keys(SLOT_LABELS);

const MIN_VALUE = 40;
const MAX_VALUE = 600;
const MAX_READINGS_PER_DAY = 4;

const MESSAGES = {
  MISSING_VALUE: 'Please enter a glucose value.',
  VALUE_OUT_OF_RANGE: 'Value must be between 40 and 600 mg/dl.',
  MAX_PER_DAY: 'You can add only 4 readings per day.',
  FUTURE_DATE: 'Date cannot be in the future.',
  INVALID_SLOT: 'Invalid slot.',
  INVALID_DATE: 'Date must be in YYYY-MM-DD format.',
  INVALID_MONTH: 'Month must be in YYYY-MM format.',
  INVALID_ID: 'Invalid reading id.',
  READING_NOT_FOUND: 'Reading not found.',
};

module.exports = {
  SLOT_LABELS,
  SLOTS,
  MIN_VALUE,
  MAX_VALUE,
  MAX_READINGS_PER_DAY,
  MESSAGES,
};
