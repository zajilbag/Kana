import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_CHARACTERS,
  HIRAGANA_CHARACTERS,
  KATAKANA_CHARACTERS,
  LESSONS,
} from '../data/kanaIndex';
import {
  buildLessonQuiz,
  buildSmartQuiz,
  createInitialProgressState,
  getCharactersNeedingPractice,
  getDashboardStats,
  getMasteryLevel,
  markLessonCompleted,
  recordQuizAnswer,
  recordWritingAttempt,
} from './srs';
import { evaluateDrawing, parseSvgPathToPoints } from './strokeEvaluator';

test('dataset includes all 46 Hiragana and 46 Katakana with valid stroke metadata', () => {
  assert.equal(HIRAGANA_CHARACTERS.length, 46);
  assert.equal(KATAKANA_CHARACTERS.length, 46);
  assert.equal(ALL_CHARACTERS.length, 92);

  const uniqueChars = new Set(ALL_CHARACTERS.map((c) => c.char));
  assert.equal(uniqueChars.size, 92);

  for (const c of ALL_CHARACTERS) {
    assert.ok(c.strokes.length >= 1, `${c.char} must have strokes`);
    assert.equal(
      c.strokeLabels.length,
      c.strokes.length,
      `${c.char} strokeLabels count must match strokes`
    );
    assert.ok(c.romaji.length > 0);
    assert.ok(c.arabicApprox.length > 0);
    assert.ok(c.explanation.length > 0);
    assert.ok(c.mnemonic.length > 0);
  }
});

test('lessons cover all 92 basic characters without omissions', () => {
  const coveredIds = new Set(LESSONS.flatMap((l) => l.characterIds));
  assert.equal(coveredIds.size, 92);
  for (const c of ALL_CHARACTERS) {
    assert.ok(coveredIds.has(c.id), `${c.id} must belong to a lesson`);
  }
});

test('SRS tracks correct/incorrect answers, accuracy, mastery, and difficult characters', () => {
  let state = createInitialProgressState();
  const now = new Date('2026-11-29T12:00:00Z').getTime();

  // Answer 'h-a' correctly 3 times
  state = recordQuizAnswer(state, 'h-a', true, now);
  state = recordQuizAnswer(state, 'h-a', true, now + 1000);
  state = recordQuizAnswer(state, 'h-a', true, now + 2000);

  assert.equal(getMasteryLevel(state.characters['h-a']), 'mastered');
  assert.equal(state.characters['h-a'].streak, 3);
  assert.ok(state.characters['h-a'].intervalDays >= 3);

  // Answer 'h-tsu' incorrectly twice
  state = recordQuizAnswer(state, 'h-tsu', false, now + 3000);
  state = recordQuizAnswer(state, 'h-tsu', false, now + 4000);

  assert.equal(getMasteryLevel(state.characters['h-tsu']), 'review');
  assert.equal(state.characters['h-tsu'].streak, 0);
  assert.equal(state.characters['h-tsu'].intervalDays, 0);

  const needing = getCharactersNeedingPractice(state, ALL_CHARACTERS, now + 5000);
  assert.equal(needing.length, 1);
  assert.equal(needing[0].char.id, 'h-tsu');

  const stats = getDashboardStats(state, ALL_CHARACTERS, now + 5000);
  assert.equal(stats.hiraganaLearned, 1); // h-a learned, h-tsu has 0 correct & 0 writing
  assert.equal(stats.totalRemaining, 91);
  assert.equal(stats.accuracyPct, 60); // 3 / 5 = 60%
  assert.equal(stats.dailyStreak, 1);
});

test('writing attempt and lesson completion update dashboard stats', () => {
  let state = createInitialProgressState();
  const now = new Date('2026-11-29T12:00:00Z').getTime();

  state = recordWritingAttempt(state, 'k-a', 82, now);
  assert.equal(state.characters['k-a'].writingCompleted, true);
  assert.equal(state.characters['k-a'].bestWritingScore, 82);

  state = markLessonCompleted(state, 1, ['h-a', 'h-i', 'h-u', 'h-e', 'h-o'], now);
  assert.ok(state.completedLessons.includes(1));

  const stats = getDashboardStats(state, ALL_CHARACTERS, now);
  assert.equal(stats.katakanaLearned, 1);
});

test('quiz builders generate non-empty multi-format questions', () => {
  const state = createInitialProgressState();
  const lesson1Chars = HIRAGANA_CHARACTERS.slice(0, 5);
  const lessonQuiz = buildLessonQuiz(lesson1Chars, ALL_CHARACTERS, state);
  assert.equal(lessonQuiz.length, 5);

  const smartQuiz = buildSmartQuiz('hiragana', state, ALL_CHARACTERS, 6);
  assert.equal(smartQuiz.length, 6);
  for (const q of smartQuiz) {
    if (q.type === 'matching') {
      assert.equal(q.pairs?.length, 4);
    } else {
      assert.equal(q.options.length, 4);
      assert.ok(q.options.some((o) => o.charId === q.targetChar.id));
    }
  }
});

test('stroke evaluator scores exact traces high and rejects empty or wrong strokes', () => {
  const target = HIRAGANA_CHARACTERS[0]; // あ
  const emptyRes = evaluateDrawing([], target.strokes);
  assert.equal(emptyRes.passed, false);
  assert.equal(emptyRes.score, 0);

  // Trace target strokes directly
  const exactTrace = target.strokes.map((d) => parseSvgPathToPoints(d, 10));
  const goodRes = evaluateDrawing(exactTrace, target.strokes);
  assert.equal(goodRes.passed, true);
  assert.ok(goodRes.score >= 85, `Expected >= 85, got ${goodRes.score}`);

  // Tiny corner scribble far from center
  const offTrace = [
    [
      { x: 2, y: 2 },
      { x: 8, y: 8 },
      { x: 10, y: 2 },
    ],
  ];
  const badRes = evaluateDrawing(offTrace, target.strokes);
  assert.equal(badRes.passed, false);
});
