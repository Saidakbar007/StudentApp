/**
 * The app mascot: a white bear cub in a terracotta headband with a side knot, blush, whiskers,
 * sitting behind an open notebook with a blue cover, writing with a pencil. Repainted in a soft
 * claymorphism style (gradients, specular highlights, soft shadows) to match the new light theme —
 * silhouette, colors-of-record (terracotta band, blue book) and pose are unchanged from the original.
 */
export function BearNotebook({ celebrate = false, className = '' }: { celebrate?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 400 320"
      className={`bear-illustration h-full w-full ${celebrate ? 'bear-celebrate' : ''} ${className}`}
      role="img"
      aria-label="Медвежонок пишет в тетради"
    >
      <defs>
        <radialGradient id="bg-glow" cx="30%" cy="18%" r="90%">
          <stop offset="0%" stopColor="#F3EAFB" />
          <stop offset="100%" stopColor="#D9C8F4" />
        </radialGradient>
        <linearGradient id="fur-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#EDE6F7" />
        </linearGradient>
        <linearGradient id="band-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D79A6E" />
          <stop offset="100%" stopColor="#A9663E" />
        </linearGradient>
        <linearGradient id="book-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6E8FD1" />
          <stop offset="100%" stopColor="#4A6CB0" />
        </linearGradient>
        <linearGradient id="pencil-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#F6D374" />
          <stop offset="100%" stopColor="#E8B94B" />
        </linearGradient>
        <filter id="clay-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="6" stdDeviation="7" floodColor="#6B4F9C" floodOpacity="0.22" />
        </filter>
      </defs>

      <rect x="3" y="3" width="394" height="314" rx="30" fill="url(#bg-glow)" />

      <g filter="url(#clay-shadow)">
        <ellipse cx="200" cy="292" rx="110" ry="12" fill="#6B4F9C" opacity="0.14" />

        {/* Body */}
        <path
          d="M132,292 Q120,228 152,196 Q176,176 200,176 Q224,176 248,196 Q280,228 268,292 Z"
          fill="url(#fur-grad)"
          stroke="#B9A8D9"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <ellipse cx="172" cy="210" rx="18" ry="10" fill="#FFFFFF" opacity="0.65" />

        {/* Notebook */}
        <rect x="92" y="182" width="216" height="108" rx="12" fill="url(#book-grad)" stroke="#395489" strokeWidth="1.5" />
        <path
          d="M100,188 Q115,178 200,182 Q285,178 300,188 L300,274 Q285,284 200,280 Q115,284 100,274 Z"
          fill="#FFFFFF"
          stroke="#CDBFE8"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M200,182 Q198,230 200,280" fill="none" stroke="#CDBFE8" strokeWidth="2" opacity="0.8" />

        {[204, 216, 228, 240, 252].map((y) => (
          <line key={`l-${y}`} x1="128" y1={y} x2="186" y2={y} stroke="#D9D0EC" strokeWidth="3" strokeLinecap="round" />
        ))}
        {[204, 216, 228, 240].map((y) => (
          <line key={`r-${y}`} x1="214" y1={y} x2="272" y2={y} stroke="#D9D0EC" strokeWidth="3" strokeLinecap="round" />
        ))}
        <line x1="214" y1="252" x2="244" y2="252" stroke="#D9D0EC" strokeWidth="3" strokeLinecap="round" />

        {/* Left paw */}
        <path d="M150,258 Q134,248 140,233" fill="url(#fur-grad)" stroke="#B9A8D9" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="142" cy="230" r="13" fill="url(#fur-grad)" stroke="#B9A8D9" strokeWidth="2.5" />

        {/* Right arm + pencil */}
        <path d="M248,212 Q270,230 260,254 Q252,267 237,261" fill="url(#fur-grad)" stroke="#B9A8D9" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="239" cy="257" r="14" fill="url(#fur-grad)" stroke="#B9A8D9" strokeWidth="2.5" />

        <g className="bear-pencil" style={{ transformOrigin: '182px 243px' }}>
          <path d="M178,236 L190,234 L190,250 L178,248 L172,242 Z" fill="#8A6A52" />
          <path d="M178,238 L186,237 L186,247 L178,246 Z" fill="#5E4535" />
          <rect x="190" y="235" width="60" height="12" rx="2" fill="url(#pencil-grad)" stroke="#B8903A" strokeWidth="1.5" />
          <rect x="244" y="234" width="10" height="14" fill="#E7E1F2" stroke="#B9A8D9" strokeWidth="1.2" />
          <rect x="253" y="233" width="15" height="16" rx="3" fill="#F3A6A0" stroke="#C97B76" strokeWidth="1.5" />
        </g>

        {/* Head */}
        <circle cx="200" cy="120" r="58" fill="url(#fur-grad)" stroke="#B9A8D9" strokeWidth="2.5" />
        <ellipse cx="180" cy="98" rx="20" ry="12" fill="#FFFFFF" opacity="0.7" />

        {/* Ears */}
        <circle cx="155" cy="80" r="24" fill="url(#fur-grad)" stroke="#B9A8D9" strokeWidth="2.5" />
        <circle cx="245" cy="80" r="24" fill="url(#fur-grad)" stroke="#B9A8D9" strokeWidth="2.5" />
        <circle cx="155" cy="84" r="11" fill="#F0B384" />
        <circle cx="245" cy="84" r="11" fill="#F0B384" />

        {/* Headband with side knot */}
        <path d="M146,92 Q200,70 254,92 L254,106 Q200,86 146,106 Z" fill="url(#band-grad)" stroke="#8A5436" strokeWidth="2" strokeLinejoin="round" />
        <path d="M250,96 L272,86 L262,104 Z" fill="url(#band-grad)" stroke="#8A5436" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M250,101 L270,114 L256,112 Z" fill="url(#band-grad)" stroke="#8A5436" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="250" cy="99" r="6" fill="#8A5436" />

        {/* Face */}
        <g className="bear-eyes">
          <circle cx="182" cy="120" r="5" fill="#3E2A4E" />
          <circle cx="218" cy="120" r="5" fill="#3E2A4E" />
        </g>
        <ellipse cx="200" cy="134" rx="7" ry="5" fill="#3E2A4E" />
        <path d="M190,140 Q195,146 200,140 Q205,146 210,140" fill="none" stroke="#3E2A4E" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="166" cy="134" rx="10" ry="6" fill="#F3A6A0" opacity="0.65" />
        <ellipse cx="234" cy="134" rx="10" ry="6" fill="#F3A6A0" opacity="0.65" />
        {[126, 134, 142].map((y, i) => (
          <line key={`wl-${y}`} x1="140" y1={126 + i * 7} x2="112" y2={y} stroke="#B9A8D9" strokeWidth="1.5" strokeLinecap="round" />
        ))}
        {[126, 134, 142].map((y, i) => (
          <line key={`wr-${y}`} x1="260" y1={126 + i * 7} x2="288" y2={y} stroke="#B9A8D9" strokeWidth="1.5" strokeLinecap="round" />
        ))}
      </g>

      {celebrate && (
        <g className="bear-sparkles">
          <path d="M310 70 l5 13 13 5 -13 5 -5 13 -5 -13 -13 -5 13 -5Z" fill="#7658C4" />
          <path d="M90 60 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4Z" fill="#C97F1F" />
        </g>
      )}
    </svg>
  );
}
