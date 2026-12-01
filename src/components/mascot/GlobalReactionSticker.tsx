import { AnimatePresence } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { REACTION_DURATION_MS } from './emotions';
import { useRecordReaction } from '../../lib/useRecordReaction';
import { useMascotSignals } from '../../store/useMascotSignals';
import { Sticker } from './Sticker';

/**
 * App-wide, always-mounted reaction slot: "a record was added" (approve/wow/hooray) or "an error
 * happened" (shock/angry — angry only on the 2nd+ error within 30s, so a one-off mistake doesn't
 * get an exaggerated reaction). Fixed bottom-left, mirroring the toast stack's bottom-right, so the
 * two never overlap and at most one extra sticker from this slot is ever on screen at once.
 */
export function GlobalReactionSticker() {
  const recordReaction = useRecordReaction();
  const errorAt = useMascotSignals((s) => s.errorAt);
  const errorStreak = useMascotSignals((s) => s.errorStreak);

  const [errorActive, setErrorActive] = useState(false);
  const prevErrorAt = useRef(0);
  useEffect(() => {
    if (errorAt === 0 || errorAt === prevErrorAt.current) return;
    prevErrorAt.current = errorAt;
    setErrorActive(true);
    const t = setTimeout(() => setErrorActive(false), REACTION_DURATION_MS);
    return () => clearTimeout(t);
  }, [errorAt]);

  const pose = errorActive ? (errorStreak >= 2 ? 'angry' : 'shock') : recordReaction;

  return (
    <div className="pointer-events-none fixed bottom-24 left-3 z-[90] lg:bottom-4">
      <AnimatePresence mode="wait">{pose && <Sticker key={pose} pose={pose} size={72} />}</AnimatePresence>
    </div>
  );
}
