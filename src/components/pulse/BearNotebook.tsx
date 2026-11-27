/**
 * Hand-drawn illustration: a white bear cub in a terracotta headband, sitting behind an open
 * notebook with a blue cover, writing with a pencil. Built as inline SVG (not a 3D scene) because
 * the reference art is a flat warm-ink sketch style — a WebGL render of primitives could not match
 * it faithfully. Colors/shapes are fixed to the reference; only the caption below this component
 * (see PulseWidget) carries the automat status, so the illustration itself never gets recolored.
 */
const INK = '#6B4A36';
const INK_DARK = '#3E2A1E';

export function BearNotebook() {
  return (
    <svg viewBox="0 0 400 320" className="pulse-illustration h-full w-full" role="img" aria-label="Медвежонок пишет в тетради">
      <defs>
        <radialGradient id="bg-glow" cx="32%" cy="22%" r="85%">
          <stop offset="0%" stopColor="#FCE28A" />
          <stop offset="100%" stopColor="#F6C93F" />
        </radialGradient>
        <filter id="ink-wobble" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" />
        </filter>
      </defs>

      {/* Warm sunny background card */}
      <rect x="3" y="3" width="394" height="314" rx="30" fill="url(#bg-glow)" />

      <g filter="url(#ink-wobble)">
        {/* Ground shadow under the book */}
        <ellipse cx="200" cy="292" rx="110" ry="12" fill="#C98F2E" opacity="0.35" />

        {/* Body, hunched over the notebook */}
        <path
          d="M132,292 Q120,228 152,196 Q176,176 200,176 Q224,176 248,196 Q280,228 268,292 Z"
          fill="#FFFFFF"
          stroke={INK}
          strokeWidth="4"
          strokeLinejoin="round"
        />

        {/* Blue book cover peeking from under the pages */}
        <rect x="92" y="182" width="216" height="108" rx="12" fill="#3B6EA5" stroke="#2A4E78" strokeWidth="2" />

        {/* Open white pages */}
        <path
          d="M100,188 Q115,178 200,182 Q285,178 300,188 L300,274 Q285,284 200,280 Q115,284 100,274 Z"
          fill="#FFFFFF"
          stroke={INK}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path d="M200,182 Q198,230 200,280" fill="none" stroke={INK} strokeWidth="2" opacity="0.7" />

        {/* Finished lines on the left page */}
        {[204, 216, 228, 240, 252].map((y) => (
          <line key={`l-${y}`} x1="128" y1={y} x2="186" y2={y} stroke="#B9AFA0" strokeWidth="3" strokeLinecap="round" />
        ))}
        {/* Lines being written on the right page — the last one is shorter, mid-sentence */}
        {[204, 216, 228, 240].map((y) => (
          <line key={`r-${y}`} x1="214" y1={y} x2="272" y2={y} stroke="#B9AFA0" strokeWidth="3" strokeLinecap="round" />
        ))}
        <line x1="214" y1="252" x2="244" y2="252" stroke="#B9AFA0" strokeWidth="3" strokeLinecap="round" />

        {/* Left paw, resting flat on the page */}
        <path d="M150,258 Q134,248 140,233" fill="#FFFFFF" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <circle cx="142" cy="230" r="13" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
        <line x1="136" y1="222" x2="133" y2="216" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        <line x1="143" y1="219" x2="142" y2="212" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        <line x1="150" y1="222" x2="152" y2="216" stroke={INK} strokeWidth="2" strokeLinecap="round" />

        {/* Right arm, holding the pencil to the page */}
        <path d="M248,212 Q270,230 260,254 Q252,267 237,261" fill="#FFFFFF" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <circle cx="239" cy="257" r="14" fill="#FFFFFF" stroke={INK} strokeWidth="4" />

        {/* Pencil — animated class rotates gently around its tip while "writing" */}
        <g className="pulse-pencil" style={{ transformOrigin: '182px 243px' }}>
          <path d="M178,236 L190,234 L190,250 L178,248 L172,242 Z" fill={INK} />
          <path d="M178,238 L186,237 L186,247 L178,246 Z" fill={INK_DARK} />
          <rect x="190" y="235" width="60" height="12" rx="2" fill="#F2C14E" stroke={INK} strokeWidth="2" />
          <rect x="244" y="234" width="10" height="14" fill="#D8D3C8" stroke={INK} strokeWidth="1.5" />
          <rect x="253" y="233" width="15" height="16" rx="3" fill="#F3A6A0" stroke={INK} strokeWidth="2" />
        </g>

        {/* Head */}
        <circle cx="200" cy="120" r="58" fill="#FFFFFF" stroke={INK} strokeWidth="4" />

        {/* Ears */}
        <circle cx="155" cy="80" r="24" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
        <circle cx="245" cy="80" r="24" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
        <circle cx="155" cy="84" r="11" fill="#F0B384" />
        <circle cx="245" cy="84" r="11" fill="#F0B384" />

        {/* Headband with a side knot */}
        <path d="M146,92 Q200,70 254,92 L254,106 Q200,86 146,106 Z" fill="#8A5A3B" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M250,96 L272,86 L262,104 Z" fill="#8A5A3B" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M250,101 L270,114 L256,112 Z" fill="#8A5A3B" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="250" cy="99" r="6" fill={INK} />

        {/* Face */}
        <circle cx="182" cy="120" r="5" fill={INK_DARK} />
        <circle cx="218" cy="120" r="5" fill={INK_DARK} />
        <ellipse cx="200" cy="134" rx="7" ry="5" fill={INK_DARK} />
        <path d="M190,140 Q195,146 200,140 Q205,146 210,140" fill="none" stroke={INK_DARK} strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="166" cy="134" rx="10" ry="6" fill="#F3A6A0" opacity="0.6" />
        <ellipse cx="234" cy="134" rx="10" ry="6" fill="#F3A6A0" opacity="0.6" />
        {[126, 134, 142].map((y, i) => (
          <line key={`wl-${y}`} x1="140" y1={126 + i * 7} x2="112" y2={y} stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
        ))}
        {[126, 134, 142].map((y, i) => (
          <line key={`wr-${y}`} x1="260" y1={126 + i * 7} x2="288" y2={y} stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
        ))}
      </g>
    </svg>
  );
}
