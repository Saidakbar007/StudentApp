import { useEffect, useRef, useState } from 'react';

/**
 * Animates a displayed number from its previous value to `target` (not from 0 every time), so
 * re-renders triggered by unrelated state changes don't restart the count. Jumps straight to the
 * final value under prefers-reduced-motion.
 */
export function useCountUp(target: number, durationMs = 600): number {
  const [display, setDisplay] = useState(target);
  const prevRef = useRef(target);
  const frameRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const from = prevRef.current;
    const to = target;
    if (reduceMotion || from === to) {
      setDisplay(to);
      prevRef.current = to;
      return;
    }

    const start = performance.now();
    const ease = (t: number) => 1 - (1 - t) * (1 - t);

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      setDisplay(Math.round(from + (to - from) * ease(progress)));
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        prevRef.current = to;
      }
    };
    frameRef.current = requestAnimationFrame(tick);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, durationMs]);

  return display;
}
