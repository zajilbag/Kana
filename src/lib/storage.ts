import { UserProgressState } from '../types/kana';
import { createInitialProgressState } from './srs';

const STORAGE_KEY = 'kana_arabic_learning_progress_v1';

export function loadProgress(): UserProgressState {
  if (typeof window === 'undefined') {
    return createInitialProgressState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgressState();
    const parsed = JSON.parse(raw) as Partial<UserProgressState>;
    return {
      ...createInitialProgressState(),
      ...parsed,
      characters: parsed.characters ?? {},
      completedLessons: Array.isArray(parsed.completedLessons)
        ? parsed.completedLessons
        : [],
    };
  } catch {
    return createInitialProgressState();
  }
}

export function saveProgress(state: UserProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearProgress(): UserProgressState {
  const initial = createInitialProgressState();
  saveProgress(initial);
  return initial;
}
