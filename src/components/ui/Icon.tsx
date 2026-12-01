import type { SVGProps } from 'react';

export type IconName =
  | 'home'
  | 'subjects'
  | 'homework'
  | 'schedule'
  | 'settings'
  | 'camera'
  | 'sparkle'
  | 'download'
  | 'upload'
  | 'reset'
  | 'edit'
  | 'close'
  | 'mic'
  | 'hourglass'
  | 'stop'
  | 'check'
  | 'checkCircle'
  | 'warning'
  | 'help'
  | 'plus'
  | 'minus'
  | 'chevronRight'
  | 'flame'
  | 'key'
  | 'eye'
  | 'eyeOff'
  | 'trophy'
  | 'book';

interface Props extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
}

/**
 * One hand-rolled stroke icon set so every screen shares the exact same visual language
 * (anti-checklist forbids emoji-as-icons and mixed styles). Kept as a single switch instead of
 * per-icon files/library because the set is small and fixed.
 */
export function Icon({ name, size = 20, strokeWidth = 1.8, ...rest }: Props) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none' as const,
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    ...rest,
  };

  switch (name) {
    case 'home':
      return (
        <svg {...common}>
          <path d="M4 10.5 12 4l8 6.5" />
          <path d="M6 9.5V19a1 1 0 0 0 1 1h3v-5h4v5h3a1 1 0 0 0 1-1V9.5" />
        </svg>
      );
    case 'subjects':
      return (
        <svg {...common}>
          <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5Z" />
          <path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5Z" />
        </svg>
      );
    case 'book':
      return (
        <svg {...common}>
          <path d="M4 19.5V5.5A1.5 1.5 0 0 1 5.5 4H18a1 1 0 0 1 1 1v14.5" />
          <path d="M6 20h12" />
          <path d="M4 19.5A1.5 1.5 0 0 1 5.5 18H19" />
        </svg>
      );
    case 'homework':
      return (
        <svg {...common}>
          <rect x="5" y="4" width="14" height="17" rx="2" />
          <path d="M9 3.5h6a1 1 0 0 1 1 1V6H8V4.5a1 1 0 0 1 1-1Z" />
          <path d="m8.5 13 2 2 4.5-4.5" />
        </svg>
      );
    case 'schedule':
      return (
        <svg {...common}>
          <rect x="4" y="5.5" width="16" height="14.5" rx="2" />
          <path d="M4 10h16" />
          <path d="M8 3.5v3M16 3.5v3" />
        </svg>
      );
    case 'settings':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 13.5a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.04 1.56V20a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.04-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.56-1.04H4a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.56-1.04 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H10a1.7 1.7 0 0 0 1.04-1.56V4a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1.04 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V10c.63.16 1.17.56 1.56 1.04.39.49.44 1.14.44 1.46Z" />
        </svg>
      );
    case 'camera':
      return (
        <svg {...common}>
          <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1-2h7l1 2h2A1.5 1.5 0 0 1 20 8.5v9A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5Z" />
          <circle cx="12" cy="13" r="3.2" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg {...common}>
          <path d="M12 3.5 13.4 8l4.6 1.4-4.6 1.4L12 15.3 10.6 10.8 6 9.4l4.6-1.4Z" />
          <path d="M18.5 15.5 19.2 17.6l2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7Z" />
        </svg>
      );
    case 'download':
      return (
        <svg {...common}>
          <path d="M12 4v11" />
          <path d="m7.5 11 4.5 4.5L16.5 11" />
          <path d="M5 19.5h14" />
        </svg>
      );
    case 'upload':
      return (
        <svg {...common}>
          <path d="M12 20V9" />
          <path d="m7.5 13 4.5-4.5L16.5 13" />
          <path d="M5 19.5h14" />
        </svg>
      );
    case 'reset':
      return (
        <svg {...common}>
          <path d="M5 11a7 7 0 1 1 1.8 4.7" />
          <path d="M5 16v-4h4" />
        </svg>
      );
    case 'edit':
      return (
        <svg {...common}>
          <path d="m15.2 5.3 3.5 3.5L8.4 19.1 4.5 20l.9-3.9Z" />
        </svg>
      );
    case 'close':
      return (
        <svg {...common}>
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      );
    case 'mic':
      return (
        <svg {...common}>
          <rect x="9" y="3.5" width="6" height="11" rx="3" />
          <path d="M6 11a6 6 0 0 0 12 0" />
          <path d="M12 17v3.5M9 20.5h6" />
        </svg>
      );
    case 'hourglass':
      return (
        <svg {...common}>
          <path d="M6 3.5h12M6 20.5h12" />
          <path d="M7 3.5v3.2c0 1.6 1 3 2.5 4L12 12l2.5-1.3c1.5-1 2.5-2.4 2.5-4V3.5" />
          <path d="M7 20.5v-3.2c0-1.6 1-3 2.5-4L12 12l2.5 1.3c1.5 1 2.5 2.4 2.5 4v3.2" />
        </svg>
      );
    case 'stop':
      return (
        <svg {...common}>
          <rect x="6" y="6" width="12" height="12" rx="2.5" />
        </svg>
      );
    case 'check':
      return (
        <svg {...common}>
          <path d="m5 12.5 4.5 4.5L19 7" />
        </svg>
      );
    case 'checkCircle':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="m8.3 12.3 2.5 2.5 5-5.2" />
        </svg>
      );
    case 'warning':
      return (
        <svg {...common}>
          <path d="M12 4 2.5 20.5h19Z" />
          <path d="M12 10v4.2" />
          <circle cx="12" cy="17.3" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'help':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1 .8-1 1.7" />
          <circle cx="12" cy="17" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'plus':
      return (
        <svg {...common}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case 'minus':
      return (
        <svg {...common}>
          <path d="M5 12h14" />
        </svg>
      );
    case 'chevronRight':
      return (
        <svg {...common}>
          <path d="m9 5 7 7-7 7" />
        </svg>
      );
    case 'flame':
      return (
        <svg {...common}>
          <path d="M12 3.5c1 2.5-2.5 3.5-2.5 6.5a2.5 2.5 0 0 0 5 0c0-1-.5-1.5-.5-1.5.8 1 1.5 2.2 1.5 3.7a4.5 4.5 0 1 1-9 0c0-4 3-5 3.5-8.7Z" />
        </svg>
      );
    case 'key':
      return (
        <svg {...common}>
          <circle cx="8" cy="15" r="3.5" />
          <path d="M10.5 12.5 18 5M15.5 7.5 18 5l2 2-2.3 2.3M14 9l1.8 1.8" />
        </svg>
      );
    case 'eye':
      return (
        <svg {...common}>
          <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
          <circle cx="12" cy="12" r="2.6" />
        </svg>
      );
    case 'eyeOff':
      return (
        <svg {...common}>
          <path d="M3.5 3.5l17 17" />
          <path d="M10.6 5.7A10.6 10.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a15.4 15.4 0 0 1-3.2 4M7.9 7.3C5 9 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.2 0 2.3-.2 3.3-.6" />
          <path d="M9.9 9.9a2.6 2.6 0 0 0 3.6 3.6" />
        </svg>
      );
    case 'trophy':
      return (
        <svg {...common}>
          <path d="M7 4h10v4a5 5 0 0 1-10 0Z" />
          <path d="M7 5.5H4a3 3 0 0 0 3 4.8M17 5.5h3a3 3 0 0 1-3 4.8" />
          <path d="M12 13.5V17M9 20.5h6M8.5 17h7v2a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1Z" />
        </svg>
      );
    default:
      return null;
  }
}
