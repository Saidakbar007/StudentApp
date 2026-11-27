import type { AutomatStatusKind } from '../../types';

// Status-tinted accent used for the small caption under the Pulse illustration — never applied to
// the illustration's own warm-yellow background or the bear itself (those stay fixed to match the
// reference art), only to this short text line.
export const statusGlowColor: Record<AutomatStatusKind, string> = {
  closed: '#34d399',
  risk: '#fb7185',
  progress: '#fcd34d',
  unclear: '#9b95ab',
};
