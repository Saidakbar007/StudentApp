import { motion, useReducedMotion } from 'motion/react';
import type { MascotEmotion } from './emotions';
import { EMOTION_LABEL } from './emotions';
import { Girl } from './Girl';

interface Props {
  pose: MascotEmotion;
  size?: number;
  captionPosition?: 'bottom' | 'top' | 'none';
  className?: string;
}

/**
 * One contextual "sticker": the heroine's face/bust in a given pose plus its Russian caption
 * (status is always duplicated as text, never color/picture alone). Mount inside an
 * `<AnimatePresence>` at the call site so it gets a soft spring entrance and a quick exit when the
 * triggering condition goes away.
 */
export function Sticker({ pose, size = 84, captionPosition = 'bottom', className = '' }: Props) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.6, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75, transition: { duration: 0.15 } }}
      transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 360, damping: 22 }}
      whileTap={reduceMotion ? undefined : { scale: 0.95 }}
      className={`pointer-events-none flex flex-col items-center gap-1 ${className}`}
    >
      <div className="sticker-breathe" style={{ width: size, height: size }}>
        <Girl pose={pose} decorative />
      </div>
      {/* Status is always duplicated as text for screen readers, even where there's no room to
          show it visually (sr-only then) — never conveyed by the picture alone. */}
      <span
        className={
          captionPosition === 'none'
            ? 'sr-only'
            : `max-w-[9rem] text-center text-[11px] font-bold leading-tight text-[var(--color-accent)] ${captionPosition === 'top' ? 'order-first' : ''}`
        }
      >
        {EMOTION_LABEL[pose]}
      </span>
    </motion.div>
  );
}
