import { useEffect, useState } from 'react';

/** Forces a re-render on an interval so time-of-day-derived UI (e.g. "is it morning?") stays
 * fresh without wiring a dedicated clock store. */
export function useMinuteTick(intervalMs = 60_000): void {
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
}
