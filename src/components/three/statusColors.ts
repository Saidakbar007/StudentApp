import type { AutomatStatusKind } from '../../types';

// Soft Dark palette equivalents of the status colors in src/index.css. Kept as literal hex (not
// CSS vars) because PulseOrb's three.js materials can't resolve CSS custom properties, and PulseWidget
// reuses the same values for its CSS glow — this tiny file has zero three.js/R3F imports so importing
// it from PulseWidget never drags the lazy-loaded 3D bundle into the main chunk.
export const statusGlowColor: Record<AutomatStatusKind, string> = {
  closed: '#34d399',
  risk: '#fb7185',
  progress: '#fcd34d',
  unclear: '#9b95ab',
};
