import { useState } from 'react';
import {
  CheckCircle2,
  Play,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Lightbulb,
  GraduationCap,
} from 'lucide-react';
import { CHARACTER_MAP, LESSONS } from '../data/kanaIndex';
import {
  KanaCharacter,
  KanaScript,
  LessonDefinition,
  UserProgressState,
} from '../types/kana';
import { buildLessonQuiz } from '../lib/srs';
import { StrokeEvaluationResult } from '../lib/strokeEvaluator';
import { AudioButton } from './AudioButton';
import { StrokeOrderPlayer } from './StrokeOrderPlayer';
import { WritingCanvas } from './WritingCanvas';
import { QuizView } from './QuizView';

interface LessonsPathViewProps {
  allChars: KanaCharacter[];
  progressState: UserProgressState;
  activeLessonId: number | null;
  onStartLesson: (lessonId: number) => void;
  onCloseLesson: () => void;
  onSelectCharacter: (char: KanaCharacter) => void;
  onMarkCharSeen: (charId: string) => void;
  onWritingEvaluated: (charId: string, result: StrokeEvaluationResult) => void;
  onRecordQuizAnswer: (charId: string, isCorrect: boolean) => void;
  onCompleteLesson: (lessonId: number, charIds: string[]) => void;
  onStartSmartQuiz: () => void;
}

export function LessonsPathView({
  allChars,
  progressState,
  activeLessonId,
  onStartLesson,
  onCloseLesson,
  onSelectCharacter,
  onMarkCharSeen,
  onWritingEvaluated,
  onRecordQuizAnswer,
  onCompleteLesson,
  onStartSmartQuiz,
}: LessonsPathViewProps) {
  const [scriptFilter, setScriptFilter] = useState<KanaScript>('hiragana');
  const [stepIndex, setStepIndex] = useState(0);
  const [inQuizPhase, setInQuizPhase] = useState(false);

  const activeLesson: LessonDefinition | undefined = LESSONS.find(
    (l) => l.id === activeLessonId
  );

  const handleOpenLesson = (lessonId: number) => {
    setStepIndex(0);
    setInQuizPhase(false);
    const lesson = LESSONS.find((l) => l.id === lessonId);
    if (lesson && lesson.characterIds[0]) {
      onMarkCharSeen(lesson.characterIds[0]);
    }
    onStartLesson(lessonId);
  };

  // Active Guided Lesson Session (5 characters + spaced-repetition mini-quiz)
  if (activeLesson) {
    const lessonChars = activeLesson.characterIds
      .map((id) => CHARACTER_MAP[id])
      .filter((c): c is KanaCharacter => Boolean(c));
    const currentChar = lessonChars[stepIndex];

    if (inQuizPhase) {
      const lessonQuestions = buildLessonQuiz(
        lessonChars,
        allChars,
        progressState
      );

      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setInQuizPhase(false)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#DFDCD2] bg-white text-sm font-medium text-[#1A2228] hover:border-[#1A2228] transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
              <span>العودة لشرح الحروف</span>
            </button>

            <span className="text-sm font-semibold text-[#5E676E]">
              اختبار {activeLesson.title}
            </span>
          </div>

          <QuizView
            allChars={allChars}
            progressState={progressState}
            customQuestions={lessonQuestions}
            customTitle={`اختبار ${activeLesson.title}`}
            onRecordAnswer={onRecordQuizAnswer}
            onCompleteQuiz={() => {
              onCompleteLesson(activeLesson.id, activeLesson.characterIds);
            }}
            onSelectCharacter={onSelectCharacter}
            onExit={() => {
              setInQuizPhase(false);
              onCloseLesson();
            }}
          />
        </div>
      );
    }

    if (currentChar) {
      const isLastChar = stepIndex + 1 >= lessonChars.length;

      return (
        <div className="space-y-6" data-testid="lesson-session">
          {/* Lesson Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onCloseLesson}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#DFDCD2] bg-white text-sm font-medium text-[#1A2228] hover:border-[#1A2228] transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
              <span>قائمة الدروس</span>
            </button>

            <div className="text-center">
              <h1 className="text-base sm:text-lg font-bold text-[#1A2228]">
                {activeLesson.title}
              </h1>
              <p className="text-xs text-[#5E676E] tabular-nums">
                الحرف {stepIndex + 1} من {lessonChars.length}
              </p>
            </div>

            {/* Step Tabs for chars in this lesson */}
            <div className="flex items-center gap-1.5">
              {lessonChars.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setStepIndex(idx);
                    onMarkCharSeen(c.id);
                  }}
                  className={`min-w-[40px] min-h-[40px] rounded-xl font-jp text-lg font-semibold border transition-colors cursor-pointer ${
                    idx === stepIndex
                      ? 'bg-[#C94A38] text-white border-[#C94A38]'
                      : 'bg-white text-[#1A2228] border-[#E4E1D8] hover:border-[#1A2228]'
                  }`}
                >
                  {c.char}
                </button>
              ))}
            </div>
          </div>

          {/* See -> Hear -> Understand -> Remember */}
          <div className="bg-white border border-[#E4E1D8] rounded-2xl p-5 sm:p-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-4 flex flex-col items-center justify-center bg-[#FAF9F5] border border-[#E4E1D8] rounded-2xl py-7 px-4">
                <span className="font-jp text-8xl font-semibold text-[#1A2228] leading-none">
                  {currentChar.char}
                </span>
                <div className="mt-4 flex items-center gap-2.5">
                  <span className="text-2xl font-bold text-[#C94A38]">
                    {currentChar.arabicApprox}
                  </span>
                  <span className="text-[#C7C2B5]">/</span>
                  <span className="font-mono-num text-xl font-semibold text-[#1A2228]">
                    {currentChar.romaji}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <AudioButton text={currentChar.char} variant="primary" />
                  <AudioButton text={currentChar.char} slow variant="secondary" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#EAE7DD]">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5E676E] mb-1">
                      <BookOpen className="w-4 h-4 text-[#1D6F63]" />
                      <span>الشرح والنطق</span>
                    </div>
                    <p className="text-sm text-[#1A2228] leading-relaxed">
                      {currentChar.explanation}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#EAE7DD]">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5E676E] mb-1">
                      <Lightbulb className="w-4 h-4 text-[#C94A38]" />
                      <span>حيلة للتذكّر</span>
                    </div>
                    <p className="text-sm text-[#1A2228] leading-relaxed">
                      {currentChar.mnemonic}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Write & Stroke Order */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <StrokeOrderPlayer character={currentChar} compact />
            <WritingCanvas
              character={currentChar}
              onEvaluated={(res) => onWritingEvaluated(currentChar.id, res)}
            />
          </div>

          {/* Lesson Navigation */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-[#DFDCD2] bg-white text-sm font-medium text-[#1A2228] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowRight className="w-4 h-4" />
              <span>الحرف السابق</span>
            </button>

            {isLastChar ? (
              <button
                type="button"
                onClick={() => setInQuizPhase(true)}
                data-testid="lesson-start-quiz-btn"
                className="inline-flex items-center gap-2 min-h-[48px] px-6 py-2.5 rounded-xl bg-[#C94A38] text-white text-sm sm:text-base font-semibold hover:bg-[#B23E2D] transition-colors cursor-pointer"
              >
                <GraduationCap className="w-5 h-5" />
                <span>ابدأ اختبار الدرس والمراجعة</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const nextIdx = stepIndex + 1;
                  setStepIndex(nextIdx);
                  const nextChar = lessonChars[nextIdx];
                  if (nextChar) onMarkCharSeen(nextChar.id);
                }}
                data-testid="lesson-next-char-btn"
                className="inline-flex items-center gap-1.5 min-h-[48px] px-6 py-2.5 rounded-xl bg-[#1A2228] text-white text-sm sm:text-base font-semibold hover:bg-[#2C3740] transition-colors cursor-pointer"
              >
                <span>الحرف التالي</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      );
    }
  }

  // Main Learning Path Home Screen
  const nextRecommended =
    LESSONS.find((l) => !progressState.completedLessons.includes(l.id)) ??
    LESSONS[0];
  const filteredLessons = LESSONS.filter((l) => l.script === scriptFilter);

  return (
    <div className="space-y-8">
      {/* Calm Hero Focus Card */}
      <section className="bg-white border border-[#E4E1D8] rounded-2xl p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <p className="text-xs font-semibold text-[#C94A38]">
              منهج تدريجي باللغة العربية · 5 حروف في كل درس
            </p>
            <h1 className="text-2xl sm:text-4xl font-bold text-[#1A2228] leading-snug max-w-2xl">
              تعلّم قراءة وكتابة اليابانية من الصفر خطوة بخطوة
            </h1>
            <p className="text-sm sm:text-base text-[#4A535A] max-w-xl leading-relaxed">
              شاهد شكل الحرف، استمع لنطقه الياباني الصحيح، تعرّف على ترتيب خطوطه بالرسوم المتحركة، واكتبه بيدك، ثم ثبّته بالاختبارات الذكية.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleOpenLesson(nextRecommended.id)}
                data-testid="continue-recommended-lesson"
                className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#C94A38] text-white text-sm sm:text-base font-semibold hover:bg-[#B23E2D] transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>
                  {progressState.completedLessons.length > 0
                    ? `تابع: ${nextRecommended.title}`
                    : `ابدأ ${nextRecommended.title}`}
                </span>
              </button>

              <button
                type="button"
                onClick={onStartSmartQuiz}
                className="inline-flex items-center gap-2 min-h-[48px] px-5 py-3 rounded-xl border border-[#DFDCD2] bg-[#FAF9F5] text-[#1A2228] text-sm font-semibold hover:border-[#1A2228] transition-colors cursor-pointer"
              >
                <span>مراجعة سريعة بالتكرار المتباعد</span>
              </button>
            </div>
          </div>

          {/* Visual Cycle Card */}
          <div className="lg:col-span-4 bg-[#FAF9F5] border border-[#E4E1D8] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#5E676E]">
                الدرس المقترح الآن
              </span>
              <span className="text-xs text-[#C94A38] font-semibold">
                {nextRecommended.script === 'hiragana' ? 'هيراغانا' : 'كاتاكانا'}
              </span>
            </div>
            <div className="flex items-center justify-center gap-2.5 py-3">
              {nextRecommended.characterIds.map((cid) => {
                const ch = CHARACTER_MAP[cid];
                if (!ch) return null;
                return (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => onSelectCharacter(ch)}
                    className="w-12 h-14 rounded-xl bg-white border border-[#E4E1D8] hover:border-[#C94A38] flex flex-col items-center justify-center transition-colors cursor-pointer"
                  >
                    <span className="font-jp text-2xl font-semibold text-[#1A2228]">
                      {ch.char}
                    </span>
                    <span className="font-mono-num text-[10px] text-[#5E676E]">
                      {ch.romaji}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#5E676E] text-center">
              شاهد ← استمع ← افهم ← اكتب ← تذكّر ← اختبر
            </p>
          </div>
        </div>
      </section>

      {/* Lessons List Section */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#1A2228]">
              مسار الدروس اليومية
            </h2>
            <p className="text-xs sm:text-sm text-[#5E676E] mt-0.5">
              46 حرفاً في الهيراغانا و46 حرفاً في الكاتاكانا مقسمة على دروس قصيرة ومريحة.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-[#EAE7DD] rounded-xl self-start">
            <button
              type="button"
              onClick={() => setScriptFilter('hiragana')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                scriptFilter === 'hiragana'
                  ? 'bg-white text-[#1A2228] shadow-xs'
                  : 'text-[#525B62] hover:text-[#1A2228]'
              }`}
            >
              القسم أ: هيراغانا
            </button>
            <button
              type="button"
              onClick={() => setScriptFilter('katakana')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                scriptFilter === 'katakana'
                  ? 'bg-white text-[#1A2228] shadow-xs'
                  : 'text-[#525B62] hover:text-[#1A2228]'
              }`}
            >
              القسم ب: كاتاكانا
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredLessons.map((lesson) => {
            const isCompleted = progressState.completedLessons.includes(lesson.id);
            const chars = lesson.characterIds
              .map((id) => CHARACTER_MAP[id])
              .filter((c): c is KanaCharacter => Boolean(c));

            return (
              <div
                key={lesson.id}
                className={`bg-white border rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isCompleted
                    ? 'border-[#BCE0D7]'
                    : 'border-[#E4E1D8] hover:border-[#C5BFB2]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#5E676E] mb-1">
                      <span>{lesson.script === 'hiragana' ? 'هيراغانا' : 'كاتاكانا'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {chars.length === 1 ? 'حرف واحد + مراجعة' : `${chars.length} حروف`}
                      </span>
                      {isCompleted && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-[#1D6F63] font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>مكتمل</span>
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-[#1A2228]">
                      {lesson.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenLesson(lesson.id)}
                    data-testid={`start-lesson-${lesson.id}`}
                    className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isCompleted
                        ? 'border border-[#DFDCD2] bg-[#FAF9F5] text-[#1A2228] hover:border-[#1A2228]'
                        : 'bg-[#1A2228] text-white hover:bg-[#2C3740]'
                    }`}
                  >
                    {isCompleted ? 'مراجعة الدرس' : 'ابدأ الدرس'}
                  </button>
                </div>

                {/* Clickable preview of each character inside the lesson */}
                <div className="flex flex-wrap items-center gap-2">
                  {chars.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onSelectCharacter(c)}
                      className="inline-flex items-center gap-2 min-h-[44px] px-3 py-1.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] hover:border-[#C94A38] transition-colors cursor-pointer"
                    >
                      <span className="font-jp text-xl font-semibold text-[#1A2228]">
                        {c.char}
                      </span>
                      <span className="font-mono-num text-xs text-[#5E676E]">
                        {c.romaji}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
