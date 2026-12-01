import { create } from 'zustand';

/**
 * Ephemeral (not persisted, not part of the app's data model) signal bus for things that happen
 * outside the normal subjects/homework/schedule data — right now just "an error toast or a voice
 * error just happened", used to pick between the shock/angry stickers near the toast stack.
 */
const STREAK_WINDOW_MS = 30_000;

interface MascotSignalsState {
  errorAt: number;
  errorStreak: number;
  flagError: () => void;
}

export const useMascotSignals = create<MascotSignalsState>((set, get) => ({
  errorAt: 0,
  errorStreak: 0,
  flagError: () => {
    const now = Date.now();
    const prevAt = get().errorAt;
    const withinStreak = prevAt > 0 && now - prevAt < STREAK_WINDOW_MS;
    set({ errorAt: now, errorStreak: withinStreak ? get().errorStreak + 1 : 1 });
  },
}));
