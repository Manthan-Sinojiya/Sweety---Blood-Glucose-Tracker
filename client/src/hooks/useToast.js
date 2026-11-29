// src/hooks/useToast.js
import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * Manages a temporary status toast that auto-dismisses after `durationMs`.
 * @param {number} [durationMs=3000]
 */
export function useToast(durationMs = 3000) {
  const [message, setMessage] = useState('');
  const timerRef = useRef(null);

  const showToast = useCallback((msg) => {
    setMessage(msg);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setMessage(''), durationMs);
  }, [durationMs]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  return { message, showToast };
}
