import { useEffect, useState } from 'react';

/**
 * Returns a debounced copy of `value` that updates after `delay` milliseconds.
 * @template T
 * @param {T} value
 * @param {number} [delay=450]
 * @returns {T}
 */
export function useDebounce(value, delay = 450) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
