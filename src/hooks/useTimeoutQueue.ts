import { useCallback, useEffect, useRef } from 'react';

type TimeoutHandle = number;

/**
 * Keeps track of scheduled timeouts so they can be cleared together.
 * Returns helpers to schedule callbacks and reset the queue, cleaning up on unmount.
 */
export function useTimeoutQueue() {
  const handlesRef = useRef<TimeoutHandle[]>([]);

  const clearAll = useCallback(() => {
    handlesRef.current.forEach((handle) => window.clearTimeout(handle));
    handlesRef.current = [];
  }, []);

  const schedule = useCallback((callback: () => void, delay: number) => {
    const handle = window.setTimeout(() => {
      handlesRef.current = handlesRef.current.filter((stored) => stored !== handle);
      callback();
    }, delay);

    handlesRef.current.push(handle);
    return handle;
  }, []);

  useEffect(() => clearAll, [clearAll]);

  return { schedule, clearAll };
}
