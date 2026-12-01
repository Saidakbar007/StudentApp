import { AnimatePresence } from 'motion/react';
import { useRef, useState } from 'react';
import { Girl } from './Girl';
import { Sticker } from './Sticker';

const CLICKS_TO_SNEEZE = 5;
const CLICK_WINDOW_MS = 4000;

/**
 * The small static branding avatar used in the sidebar/mobile header — always a calm neutral
 * face, not tied to any app event, so the heroine isn't "gathered in one place" showing the same
 * mood everywhere. Its one extra trick: tap it a few times quickly for the "sneeze" easter egg.
 */
export function GirlAvatar({ size = 40, className = '' }: { size?: number; className?: string }) {
  const [sneeze, setSneeze] = useState(false);
  const clickTimes = useRef<number[]>([]);

  const handleClick = () => {
    const now = Date.now();
    clickTimes.current = [...clickTimes.current.filter((t) => now - t < CLICK_WINDOW_MS), now];
    if (clickTimes.current.length >= CLICKS_TO_SNEEZE) {
      clickTimes.current = [];
      setSneeze(true);
      setTimeout(() => setSneeze(false), 2800);
    }
  };

  return (
    <span className={`sticker-breathe relative inline-block ${className}`} style={{ width: size, height: size }}>
      <Girl pose="neutral" interactive onPress={handleClick} decorative={false} />
      <div className="pointer-events-none absolute left-1/2 top-full z-20 -translate-x-1/2 pt-1">
        <AnimatePresence>{sneeze && <Sticker pose="sneeze" size={76} />}</AnimatePresence>
      </div>
    </span>
  );
}
