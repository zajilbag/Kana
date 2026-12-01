export type KanaScript = 'hiragana' | 'katakana';

export type MasteryLevel = 'new' | 'learning' | 'review' | 'mastered';

export interface StrokeLabel {
  x: number;
  y: number;
}

export interface KanaExampleWord {
  jp: string;
  romaji: string;
  ar: string;
}

export interface KanaCharacter {
  id: string;
  char: string;
  script: KanaScript;
  row: string;
  romaji: string;
  arabicApprox: string;
  explanation: string;
  mnemonic: string;
  strokes: string[];
  strokeLabels: StrokeLabel[];
  lessonId: number;
  exampleWord: KanaExampleWord;
}

export interface LessonDefinition {
  id: number;
  script: KanaScript;
  title: string;
  subtitle: string;
  characterIds: string[];
}

export interface ExtendedSoundItem {
  char: string;
  katakanaChar?: string;
  romaji: string;
  arabicApprox: string;
  note?: string;
}

export interface ExtendedRuleCard {
  id: string;
  title: string;
  summary: string;
  examples: {
    jp: string;
    romaji: string;
    arabicApprox: string;
    meaning: string;
  }[];
}

export interface CharacterProgress {
  charId: string;
  seen: boolean;
  writingCompleted: boolean;
  bestWritingScore: number;
  correctCount: number;
  incorrectCount: number;
  streak: number;
  easeFactor: number;
  intervalDays: number;
  lastReviewedAt: number | null;
  nextReviewAt: number | null;
}

export interface UserProgressState {
  characters: Record<string, CharacterProgress>;
  completedLessons: number[];
  dailyStreak: number;
  lastStudyDate: string | null; // YYYY-MM-DD
  totalQuizzesTaken: number;
  totalCorrectAnswers: number;
  totalAnswers: number;
}

export type QuizQuestionType =
  | 'char-to-sound'
  | 'sound-to-char'
  | 'audio-to-char'
  | 'matching';

export interface QuizOption {
  id: string;
  label: string;
  sublabel?: string;
  charId: string;
}

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  targetChar: KanaCharacter;
  promptArabic: string;
  options: QuizOption[];
  pairs?: {
    charId: string;
    char: string;
    romaji: string;
    arabicApprox: string;
  }[];
}
