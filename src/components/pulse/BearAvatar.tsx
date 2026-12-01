/** Small round sidebar avatar — just the mascot's head, cropped from the same palette as BearNotebook. */
export function BearAvatar({ size = 48, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="130 54 140 130" className={className} role="img" aria-label="Медвежонок">
      <defs>
        <linearGradient id="avatar-fur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#EDE6F7" />
        </linearGradient>
        <linearGradient id="avatar-band" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D79A6E" />
          <stop offset="100%" stopColor="#A9663E" />
        </linearGradient>
      </defs>
      <circle cx="200" cy="120" r="58" fill="#D9C8F4" />
      <circle cx="155" cy="80" r="24" fill="url(#avatar-fur)" stroke="#B9A8D9" strokeWidth="2.5" />
      <circle cx="245" cy="80" r="24" fill="url(#avatar-fur)" stroke="#B9A8D9" strokeWidth="2.5" />
      <circle cx="155" cy="84" r="11" fill="#F0B384" />
      <circle cx="245" cy="84" r="11" fill="#F0B384" />
      <circle cx="200" cy="120" r="58" fill="url(#avatar-fur)" stroke="#B9A8D9" strokeWidth="2.5" />
      <path d="M146,92 Q200,70 254,92 L254,106 Q200,86 146,106 Z" fill="url(#avatar-band)" stroke="#8A5436" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="250" cy="99" r="6" fill="#8A5436" />
      <circle cx="182" cy="120" r="5" fill="#3E2A4E" />
      <circle cx="218" cy="120" r="5" fill="#3E2A4E" />
      <ellipse cx="200" cy="134" rx="7" ry="5" fill="#3E2A4E" />
      <path d="M190,140 Q195,146 200,140 Q205,146 210,140" fill="none" stroke="#3E2A4E" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="166" cy="134" rx="10" ry="6" fill="#F3A6A0" opacity="0.65" />
      <ellipse cx="234" cy="134" rx="10" ry="6" fill="#F3A6A0" opacity="0.65" />
    </svg>
  );
}
