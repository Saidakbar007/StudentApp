import angry from '../../assets/stickers/angry.webp';
import approve from '../../assets/stickers/approve.webp';
import coolClass from '../../assets/stickers/cool-class.webp';
import confused from '../../assets/stickers/confused.webp';
import cry from '../../assets/stickers/cry.webp';
import goodnight from '../../assets/stickers/goodnight.webp';
import hey from '../../assets/stickers/hey.webp';
import hooray from '../../assets/stickers/hooray.webp';
import kiss from '../../assets/stickers/kiss.webp';
import laugh from '../../assets/stickers/laugh.webp';
import love from '../../assets/stickers/love.webp';
import morning from '../../assets/stickers/morning.webp';
import neutral from '../../assets/stickers/neutral.webp';
import question from '../../assets/stickers/question.webp';
import remind from '../../assets/stickers/remind.webp';
import shock from '../../assets/stickers/shock.webp';
import sleepy from '../../assets/stickers/sleepy.webp';
import sneeze from '../../assets/stickers/sneeze.webp';
import sunglasses from '../../assets/stickers/sunglasses.webp';
import wow from '../../assets/stickers/wow.webp';
import yummy from '../../assets/stickers/yummy.webp';
import type { MascotEmotion } from './emotions';

/**
 * Own-made sticker set (see character-source/) — 20 real cutouts, one per MascotEmotion, plus a
 * calm "neutral" pose used only by the static branding avatar.
 */
export const STICKER_IMAGES: Record<MascotEmotion, string> = {
  morning,
  laugh,
  cry,
  sleepy,
  shock,
  question,
  wow,
  approve,
  'cool-class': coolClass,
  hey,
  remind,
  sneeze,
  angry,
  confused,
  yummy,
  love,
  sunglasses,
  goodnight,
  hooray,
  kiss,
};

export const NEUTRAL_STICKER_IMAGE = neutral;
