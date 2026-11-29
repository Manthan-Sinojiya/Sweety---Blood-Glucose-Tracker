// src/components/ui/Badge.jsx
import { getGlucoseStatus } from '../../utils/glucose';

/**
 * Colour-coded glucose status badge with text label.
 * @param {{ value: number|null|undefined }} props
 */
export default function Badge({ value }) {
  if (value === null || value === undefined) return null;
  const status = getGlucoseStatus(Math.round(Number(value)));
  return <span className={`level-badge level-badge-${status.key}`}>{status.label}</span>;
}
