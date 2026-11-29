// src/utils/glucose.js
// Single source of truth for glucose status colour-coding and text labels.

/**
 * Maps a numeric blood glucose value (mg/dl) to a status key and plain-text label.
 * @param {number} value
 * @returns {{ key: 'normal' | 'caution' | 'very-high', label: string }}
 */
export function getGlucoseStatus(value) {
  if (value > 250) return { key: 'very-high', label: 'Very high' };
  if (value < 70) return { key: 'caution', label: 'Low' };
  if (value > 140) return { key: 'caution', label: 'High' };
  return { key: 'normal', label: 'Normal' };
}
