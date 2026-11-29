// src/constants/readings.js
// Mirrored constants from the server for slots, limits, and validation messages.

export const SLOT_OPTIONS = [
  { value: 'morning', label: 'Morning (fasting)', icon: '🌅' },
  { value: 'after_breakfast', label: 'After breakfast', icon: '🍳' },
  { value: 'after_lunch', label: 'After lunch', icon: '🍛' },
  { value: 'after_dinner', label: 'After dinner', icon: '🍽️' },
];

export const SLOT_LABELS = Object.fromEntries(
  SLOT_OPTIONS.map((o) => [o.value, `${o.icon} ${o.label}`]),
);

export const MIN_VALUE = 40;
export const MAX_VALUE = 600;
export const MAX_READINGS_PER_DAY = 4;

export const VALIDATION_MESSAGES = {
  MISSING_VALUE: 'Please enter a glucose value.',
  VALUE_OUT_OF_RANGE: 'Value must be between 40 and 600 mg/dl.',
  FUTURE_DATE: 'Date cannot be in the future.',
};
