import type { MascotEmotion } from './emotions';
import { EMOTION_LABEL } from './emotions';
import { NEUTRAL_STICKER_IMAGE, STICKER_IMAGES } from './stickerImages';

/** Internal-only pose used solely by the small static branding avatar (Sidebar / mobile header) —
 * deliberately not part of the public 20-sticker vocabulary described in emotions.ts. */
export type GirlPose = MascotEmotion | 'neutral';

interface Props {
  pose: GirlPose;
  interactive?: boolean;
  onPress?: () => void;
  decorative?: boolean;
  className?: string;
}

/** Our own hand-made sticker cutouts (see character-source/) rendered full-bleed inside whatever
 * box the caller sizes — the gentle breathing/sway idle animation and press spring live on this
 * element via CSS/the Sticker wrapper's motion props. */
export function Girl({ pose, interactive = false, onPress, decorative = true, className = '' }: Props) {
  const src = pose === 'neutral' ? NEUTRAL_STICKER_IMAGE : STICKER_IMAGES[pose];
  const label = pose === 'neutral' ? 'Героиня приложения' : EMOTION_LABEL[pose];

  return (
    <img
      src={src}
      alt={decorative ? '' : label}
      aria-hidden={decorative || undefined}
      draggable={false}
      className={`girl-frame h-full w-full select-none object-contain ${className}`}
      onClick={interactive ? onPress : undefined}
      style={interactive ? { cursor: 'pointer' } : undefined}
    />
  );
}
