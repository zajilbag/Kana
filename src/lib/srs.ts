import {
  CharacterProgress,
  KanaCharacter,
  MasteryLevel,
  QuizOption,
  QuizQuestion,
  QuizQuestionType,
  UserProgressState,
} from '../types/kana';

const DAY_MS = 24 * 60 * 60 * 1000;

export function getLocalDateKey(nowMs: number = Date.now()): string {
  const d = new Date(nowMs);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function createInitialCharacterProgress(charId: string): CharacterProgress {
  return {
    charId,
    seen: false,
    writingCompleted: false,
    bestWritingScore: 0,
    correctCount: 0,
    incorrectCount: 0,
    streak: 0,
    easeFactor: 2.5,
    intervalDays: 0,
    lastReviewedAt: null,
    nextReviewAt: null,
  };
}

export function createInitialProgressState(): UserProgressState {
  return {
    characters: {},
    completedLessons: [],
    dailyStreak: 0,
    lastStudyDate: null,
    totalQuizzesTaken: 0,
    totalCorrectAnswers: 0,
    totalAnswers: 0,
  };
}

export function touchDailyStreak(
  state: UserProgressState,
  nowMs: number = Date.now()
): { dailyStreak: number; lastStudyDate: string } {
  const today = getLocalDateKey(nowMs);
  if (state.lastStudyDate === today) {
    return { dailyStreak: Math.max(1, state.dailyStreak), lastStudyDate: today };
  }

  if (!state.lastStudyDate) {
    return { dailyStreak: 1, lastStudyDate: today };
  }

  const yesterday = getLocalDateKey(nowMs - DAY_MS);
  if (state.lastStudyDate === yesterday) {
    return { dailyStreak: state.dailyStreak + 1, lastStudyDate: today };
  }

  return { dailyStreak: 1, lastStudyDate: today };
}

export function markCharacterSeen(
  state: UserProgressState,
  charId: string,
  nowMs: number = Date.now()
): UserProgressState {
  const existing =
    state.characters[charId] ?? createInitialCharacterProgress(charId);
  const streakUpdate = touchDailyStreak(state, nowMs);

  return {
    ...state,
    ...streakUpdate,
    characters: {
      ...state.characters,
      [charId]: {
        ...existing,
        seen: true,
        lastReviewedAt: existing.lastReviewedAt ?? nowMs,
        nextReviewAt: existing.nextReviewAt ?? nowMs,
      },
    },
  };
}

export function recordWritingAttempt(
  state: UserProgressState,
  charId: string,
  score: number,
  nowMs: number = Date.now()
): UserProgressState {
  const existing =
    state.characters[charId] ?? createInitialCharacterProgress(charId);
  const streakUpdate = touchDailyStreak(state, nowMs);
  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));
  const passed = clampedScore >= 60;

  return {
    ...state,
    ...streakUpdate,
    characters: {
      ...state.characters,
      [charId]: {
        ...existing,
        seen: true,
        writingCompleted: existing.writingCompleted || passed,
        bestWritingScore: Math.max(existing.bestWritingScore, clampedScore),
        lastReviewedAt: nowMs,
      },
    },
  };
}

export function recordQuizAnswer(
  state: UserProgressState,
  charId: string,
  isCorrect: boolean,
  nowMs: number = Date.now()
): UserProgressState {
  const existing =
    state.characters[charId] ?? createInitialCharacterProgress(charId);
  const streakUpdate = touchDailyStreak(state, nowMs);

  let nextStreak = isCorrect ? existing.streak + 1 : 0;
  let nextEase = existing.easeFactor;
  let nextInterval = existing.intervalDays;

  if (isCorrect) {
    nextEase = Math.min(3.0, Number((existing.easeFactor + 0.1).toFixed(2)));
    if (nextStreak === 1) {
      nextInterval = 1;
    } else if (nextStreak === 2) {
      nextInterval = 3;
    } else {
      nextInterval = Math.max(1, Math.round(existing.intervalDays * nextEase));
    }
  } else {
    nextEase = Math.max(1.3, Number((existing.easeFactor - 0.25).toFixed(2)));
    nextInterval = 0; // Immediate / same-day review for difficult characters
  }

  const nextReviewAt = isCorrect
    ? nowMs + nextInterval * DAY_MS
    : nowMs + 5 * 60 * 1000; // 5 minutes later for missed characters

  return {
    ...state,
    ...streakUpdate,
    totalAnswers: state.totalAnswers + 1,
    totalCorrectAnswers: state.totalCorrectAnswers + (isCorrect ? 1 : 0),
    characters: {
      ...state.characters,
      [charId]: {
        ...existing,
        seen: true,
        correctCount: existing.correctCount + (isCorrect ? 1 : 0),
        incorrectCount: existing.incorrectCount + (isCorrect ? 0 : 1),
        streak: nextStreak,
        easeFactor: nextEase,
        intervalDays: nextInterval,
        lastReviewedAt: nowMs,
        nextReviewAt,
      },
    },
  };
}

export function markLessonCompleted(
  state: UserProgressState,
  lessonId: number,
  characterIds: string[],
  nowMs: number = Date.now()
): UserProgressState {
  let nextState = state;
  for (const cid of characterIds) {
    nextState = markCharacterSeen(nextState, cid, nowMs);
  }
  const completedLessons = nextState.completedLessons.includes(lessonId)
    ? nextState.completedLessons
    : [...nextState.completedLessons, lessonId];

  return {
    ...nextState,
    completedLessons,
    totalQuizzesTaken: nextState.totalQuizzesTaken + 1,
  };
}

export function getMasteryLevel(progress?: CharacterProgress): MasteryLevel {
  if (!progress || !progress.seen) return 'new';
  if (
    progress.streak >= 3 &&
    progress.correctCount >= 3 &&
    progress.incorrectCount <= progress.correctCount / 2
  ) {
    return 'mastered';
  }
  if (progress.incorrectCount > progress.correctCount || (progress.incorrectCount > 0 && progress.streak === 0)) {
    return 'review';
  }
  return 'learning';
}

export function isCharacterLearned(progress?: CharacterProgress): boolean {
  if (!progress) return false;
  return progress.seen && (progress.correctCount >= 1 || progress.writingCompleted);
}

export function getDifficultyScore(
  progress: CharacterProgress | undefined,
  nowMs: number = Date.now()
): number {
  if (!progress || !progress.seen) return 0;
  let score = 0;
  score += progress.incorrectCount * 5;
  score -= progress.streak * 2;
  if (progress.nextReviewAt !== null && progress.nextReviewAt <= nowMs) {
    score += 4;
  }
  if (progress.incorrectCount > 0 && progress.correctCount === 0) {
    score += 6;
  }
  return score;
}

export function getCharactersNeedingPractice(
  state: UserProgressState,
  allChars: KanaCharacter[],
  nowMs: number = Date.now()
): { char: KanaCharacter; progress: CharacterProgress; accuracyPct: number }[] {
  const results: {
    char: KanaCharacter;
    progress: CharacterProgress;
    accuracyPct: number;
    urgency: number;
  }[] = [];

  for (const char of allChars) {
    const p = state.characters[char.id];
    if (!p || !p.seen) continue;
    const total = p.correctCount + p.incorrectCount;
    const accuracyPct = total > 0 ? Math.round((p.correctCount / total) * 100) : 100;
    const isDue = p.nextReviewAt !== null && p.nextReviewAt <= nowMs;
    const needsWork = p.incorrectCount > 0 && (accuracyPct < 80 || p.streak < 2);
    const lowWriting = p.bestWritingScore > 0 && p.bestWritingScore < 65;

    if (needsWork || lowWriting || (isDue && p.incorrectCount > 0)) {
      results.push({
        char,
        progress: p,
        accuracyPct,
        urgency: getDifficultyScore(p, nowMs) + (lowWriting ? 2 : 0),
      });
    }
  }

  return results
    .sort((a, b) => b.urgency - a.urgency)
    .map(({ char, progress, accuracyPct }) => ({ char, progress, accuracyPct }));
}

export interface DashboardStats {
  hiraganaLearned: number;
  hiraganaTotal: number;
  hiraganaPct: number;
  katakanaLearned: number;
  katakanaTotal: number;
  katakanaPct: number;
  totalLearned: number;
  totalRemaining: number;
  totalChars: number;
  accuracyPct: number;
  dailyStreak: number;
  dueReviewCount: number;
}

export function getDashboardStats(
  state: UserProgressState,
  allChars: KanaCharacter[],
  nowMs: number = Date.now()
): DashboardStats {
  const hiragana = allChars.filter((c) => c.script === 'hiragana');
  const katakana = allChars.filter((c) => c.script === 'katakana');

  const hiraganaLearned = hiragana.filter((c) =>
    isCharacterLearned(state.characters[c.id])
  ).length;
  const katakanaLearned = katakana.filter((c) =>
    isCharacterLearned(state.characters[c.id])
  ).length;

  const totalLearned = hiraganaLearned + katakanaLearned;
  const totalChars = allChars.length;
  const totalRemaining = totalChars - totalLearned;

  const accuracyPct =
    state.totalAnswers > 0
      ? Math.round((state.totalCorrectAnswers / state.totalAnswers) * 100)
      : 0;

  const dueReviewCount = allChars.filter((c) => {
    const p = state.characters[c.id];
    return p?.seen && p.nextReviewAt !== null && p.nextReviewAt <= nowMs;
  }).length;

  return {
    hiraganaLearned,
    hiraganaTotal: hiragana.length,
    hiraganaPct: hiragana.length > 0 ? Math.round((hiraganaLearned / hiragana.length) * 100) : 0,
    katakanaLearned,
    katakanaTotal: katakana.length,
    katakanaPct: katakana.length > 0 ? Math.round((katakanaLearned / katakana.length) * 100) : 0,
    totalLearned,
    totalRemaining,
    totalChars,
    accuracyPct,
    dailyStreak: state.dailyStreak,
    dueReviewCount,
  };
}

function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildOptionsForChar(
  target: KanaCharacter,
  pool: KanaCharacter[],
  mode: 'sound' | 'char',
  rng: () => number = Math.random
): QuizOption[] {
  const sameScriptPool = pool.filter(
    (c) => c.script === target.script && c.id !== target.id && c.romaji !== target.romaji
  );
  const distractors = shuffleArray(sameScriptPool, rng).slice(0, 3);
  const allChoices = shuffleArray([target, ...distractors], rng);

  return allChoices.map((c) => ({
    id: `${target.id}-${c.id}`,
    charId: c.id,
    label: mode === 'sound' ? c.arabicApprox : c.char,
    sublabel: mode === 'sound' ? c.romaji : undefined,
  }));
}

export function buildQuestionForChar(
  target: KanaCharacter,
  type: QuizQuestionType,
  allChars: KanaCharacter[],
  index: number,
  rng: () => number = Math.random
): QuizQuestion {
  if (type === 'matching') {
    const sameScript = allChars.filter(
      (c) => c.script === target.script && c.id !== target.id && c.romaji !== target.romaji
    );
    const others = shuffleArray(sameScript, rng).slice(0, 3);
    const group = shuffleArray([target, ...others], rng);
    return {
      id: `q-${index}-${target.id}-match`,
      type: 'matching',
      targetChar: target,
      promptArabic: 'طابِق كل حرف ياباني مع نطقه الصحيح',
      options: [],
      pairs: group.map((c) => ({
        charId: c.id,
        char: c.char,
        romaji: c.romaji,
        arabicApprox: c.arabicApprox,
      })),
    };
  }

  if (type === 'char-to-sound') {
    return {
      id: `q-${index}-${target.id}-c2s`,
      type,
      targetChar: target,
      promptArabic: 'ما النطق الصحيح لهذا الحرف؟',
      options: buildOptionsForChar(target, allChars, 'sound', rng),
    };
  }

  if (type === 'audio-to-char') {
    return {
      id: `q-${index}-${target.id}-a2c`,
      type,
      targetChar: target,
      promptArabic: 'استمع للصوت واختر الحرف الياباني المطابق',
      options: buildOptionsForChar(target, allChars, 'char', rng),
    };
  }

  return {
    id: `q-${index}-${target.id}-s2c`,
    type: 'sound-to-char',
    targetChar: target,
    promptArabic: `اختر الحرف الذي يُنطق "${target.arabicApprox}" (${target.romaji})`,
    options: buildOptionsForChar(target, allChars, 'char', rng),
  };
}

export function buildLessonQuiz(
  lessonChars: KanaCharacter[],
  allChars: KanaCharacter[],
  state: UserProgressState,
  rng: () => number = Math.random
): QuizQuestion[] {
  const script = lessonChars[0]?.script ?? 'hiragana';
  const prevSeenSameScript = allChars.filter(
    (c) =>
      c.script === script &&
      !lessonChars.some((lc) => lc.id === c.id) &&
      state.characters[c.id]?.seen
  );

  // Include up to 2 previously learned / difficult characters for spaced review
  const prioritizedPrev = [...prevSeenSameScript]
    .sort((a, b) => getDifficultyScore(state.characters[b.id]) - getDifficultyScore(state.characters[a.id]))
    .slice(0, 2);

  const targets = shuffleArray([...lessonChars, ...prioritizedPrev], rng);
  const types: QuizQuestionType[] = [
    'char-to-sound',
    'sound-to-char',
    'audio-to-char',
    'char-to-sound',
    'matching',
    'sound-to-char',
    'audio-to-char',
  ];

  return targets.map((target, idx) =>
    buildQuestionForChar(target, types[idx % types.length], allChars, idx, rng)
  );
}

export type QuizScope = 'hiragana' | 'katakana' | 'difficult' | 'all' | 'learned';

export function buildSmartQuiz(
  scope: QuizScope,
  state: UserProgressState,
  allChars: KanaCharacter[],
  count: number = 8,
  nowMs: number = Date.now(),
  rng: () => number = Math.random
): QuizQuestion[] {
  let pool: KanaCharacter[] = [];

  if (scope === 'hiragana') {
    pool = allChars.filter((c) => c.script === 'hiragana');
  } else if (scope === 'katakana') {
    pool = allChars.filter((c) => c.script === 'katakana');
  } else if (scope === 'difficult') {
    pool = getCharactersNeedingPractice(state, allChars, nowMs).map((item) => item.char);
    if (pool.length === 0) {
      pool = allChars.filter((c) => state.characters[c.id]?.seen);
    }
  } else if (scope === 'learned') {
    pool = allChars.filter((c) => state.characters[c.id]?.seen);
  } else {
    pool = allChars;
  }

  if (pool.length === 0) {
    pool = allChars.slice(0, 10);
  }

  // Weight toward difficult & due characters (spaced repetition)
  const weighted: KanaCharacter[] = [];
  for (const char of pool) {
    const p = state.characters[char.id];
    const diff = getDifficultyScore(p, nowMs);
    const copies = diff >= 5 ? 3 : diff >= 1 ? 2 : 1;
    for (let i = 0; i < copies; i++) {
      weighted.push(char);
    }
  }

  const picked: KanaCharacter[] = [];
  const shuffledWeighted = shuffleArray(weighted, rng);
  for (const c of shuffledWeighted) {
    if (picked.length >= count) break;
    if (!picked.some((p) => p.id === c.id) || pool.length < count) {
      picked.push(c);
    }
  }

  const types: QuizQuestionType[] = [
    'char-to-sound',
    'sound-to-char',
    'audio-to-char',
    'matching',
    'char-to-sound',
    'sound-to-char',
  ];

  return picked.map((target, idx) =>
    buildQuestionForChar(target, types[idx % types.length], allChars, idx, rng)
  );
}
