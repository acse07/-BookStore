import { useEffect, useState } from 'react';

/** Returns `value` only after it has stayed stable for `delayMs`. */
export function useDebouncedValue(value, delayMs = 340) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);

  return debounced;
}
