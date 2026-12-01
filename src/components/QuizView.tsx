import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Volume2,
  RotateCcw,
  ArrowLeft,
  Sparkles,
  Brain,
} from 'lucide-react';
import {
  KanaCharacter,
  QuizQuestion,
  UserProgressState,
} from '../types/kana';
import {
  buildSmartQuiz,
  getCharactersNeedingPractice,
  QuizScope,
} from '../lib/srs';
import { speakJapanese } from '../lib/audio';

interface QuizViewProps {
  allChars: KanaCharacter[];
  progressState: UserProgressState;
  initialScope?: QuizScope;
  customQuestions?: QuizQuestion[];
  customTitle?: string;
  onRecordAnswer: (charId: string, isCorrect: boolean) => void;
  onCompleteQuiz?: (summary: { correct: number; total: number }) => void;
  onSelectCharacter?: (char: KanaCharacter) => void;
  onExit?: () => void;
}

export function QuizView({
  allChars,
  progressState,
  initialScope = 'hiragana',
  customQuestions,
  customTitle,
  onRecordAnswer,
  onCompleteQuiz,
  onSelectCharacter,
  onExit,
}: QuizViewProps) {
  const [scope, setScope] = useState<QuizScope>(initialScope);
  const [questions, setQuestions] = useState<QuizQuestion[]>(() =>
    customQuestions && customQuestions.length > 0
      ? customQuestions
      : buildSmartQuiz(initialScope, progressState, allChars, 8)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isCorrectCurrent, setIsCorrectCurrent] = useState<boolean | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [missedIds, setMissedIds] = useState<string[]>([]);
  const [isFinished, setIsFinished] = useState(false);

  // Matching question sub-state
  const [selectedMatchCharId, setSelectedMatchCharId] = useState<string | null>(null);
  const [matchedCharIds, setMatchedCharIds] = useState<string[]>([]);
  const [matchErrorPair, setMatchErrorPair] = useState<string | null>(null);
  const [shuffledSounds, setShuffledSounds] = useState<
    { charId: string; romaji: string; arabicApprox: string }[]
  >([]);

  const difficultCount = getCharactersNeedingPractice(
    progressState,
    allChars
  ).length;

  const currentQuestion = questions[currentIndex];

  useEffect(() => {
    if (!currentQuestion) return;
    setSelectedMatchCharId(null);
    setMatchedCharIds([]);
    setMatchErrorPair(null);

    if (currentQuestion.type === 'matching' && currentQuestion.pairs) {
      const sounds = currentQuestion.pairs.map((p) => ({
        charId: p.charId,
        romaji: p.romaji,
        arabicApprox: p.arabicApprox,
      }));
      // Deterministic-friendly shuffle different from character order
      setShuffledSounds([...sounds].reverse());
    }

    if (currentQuestion.type === 'audio-to-char') {
      speakJapanese(currentQuestion.targetChar.char);
    }
  }, [currentIndex, currentQuestion]);

  const startNewQuiz = (newScope: QuizScope) => {
    setScope(newScope);
    const nextQs = buildSmartQuiz(newScope, progressState, allChars, 8);
    setQuestions(nextQs);
    setCurrentIndex(0);
    setSelectedOptionId(null);
    setIsCorrectCurrent(null);
    setCorrectCount(0);
    setMissedIds([]);
    setIsFinished(false);
  };

  const handleSelectOption = (optionId: string, optionCharId: string) => {
    if (selectedOptionId !== null || !currentQuestion) return;
    const isCorrect = optionCharId === currentQuestion.targetChar.id;
    setSelectedOptionId(optionId);
    setIsCorrectCurrent(isCorrect);

    onRecordAnswer(currentQuestion.targetChar.id, isCorrect);
    speakJapanese(currentQuestion.targetChar.char);

    if (isCorrect) {
      setCorrectCount((c) => c + 1);
    } else {
      setMissedIds((prev) =>
        prev.includes(currentQuestion.targetChar.id)
          ? prev
          : [...prev, currentQuestion.targetChar.id]
      );
    }
  };

  const handleSelectMatchSound = (soundCharId: string) => {
    if (!selectedMatchCharId || !currentQuestion || matchedCharIds.includes(soundCharId)) {
      return;
    }

    const isMatch = selectedMatchCharId === soundCharId;
    if (isMatch) {
      const nextMatched = [...matchedCharIds, soundCharId];
      setMatchedCharIds(nextMatched);
      setSelectedMatchCharId(null);
      setMatchErrorPair(null);
      onRecordAnswer(soundCharId, true);
      const matchedPair = currentQuestion.pairs?.find((p) => p.charId === soundCharId);
      if (matchedPair) {
        speakJapanese(matchedPair.char);
      }

      if (
        currentQuestion.pairs &&
        nextMatched.length === currentQuestion.pairs.length
      ) {
        setIsCorrectCurrent(true);
        setCorrectCount((c) => c + 1);
      }
    } else {
      setMatchErrorPair(`${selectedMatchCharId}-${soundCharId}`);
      onRecordAnswer(selectedMatchCharId, false);
      setMissedIds((prev) =>
        prev.includes(selectedMatchCharId) ? prev : [...prev, selectedMatchCharId]
      );
      setTimeout(() => setMatchErrorPair(null), 500);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 >= questions.length) {
      setIsFinished(true);
      onCompleteQuiz?.({ correct: correctCount, total: questions.length });
    } else {
      setCurrentIndex((i) => i + 1);
      setSelectedOptionId(null);
      setIsCorrectCurrent(null);
    }
  };

  if (isFinished) {
    const accuracy =
      questions.length > 0
        ? Math.round((correctCount / questions.length) * 100)
        : 0;
    const missedChars = missedIds
      .map((id) => allChars.find((c) => c.id === id))
      .filter((c): c is KanaCharacter => Boolean(c));

    return (
      <div
        className="max-w-2xl mx-auto bg-white border border-[#E4E1D8] rounded-2xl p-6 sm:p-8 text-center space-y-6"
        data-testid="quiz-summary"
      >
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#EEF7F5] text-[#1D6F63]">
          <Sparkles className="w-7 h-7" />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-[#1A2228]">
            {accuracy >= 80 ? 'أداء ممتاز!' : 'أنهيت التمرين!'}
          </h2>
          <p className="text-sm text-[#5E676E] mt-1">
            أجبت بشكل صحيح على{' '}
            <span className="font-bold text-[#1A2228] tabular-nums">
              {correctCount}
            </span>{' '}
            من أصل{' '}
            <span className="font-bold text-[#1A2228] tabular-nums">
              {questions.length}
            </span>{' '}
            أسئلة ({accuracy}%).
          </p>
        </div>

        {missedChars.length > 0 && (
          <div className="bg-[#FAF9F5] border border-[#E8E4DA] rounded-xl p-4 text-right">
            <p className="text-xs font-semibold text-[#5E676E] mb-3">
              حروف ستتكرر معك أكثر تلقائياً لتثبيتها:
            </p>
            <div className="flex flex-wrap gap-2">
              {missedChars.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelectCharacter?.(c)}
                  className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E4E1D8] hover:border-[#C94A38] transition-colors cursor-pointer"
                >
                  <span className="font-jp text-2xl font-semibold text-[#1A2228]">
                    {c.char}
                  </span>
                  <span className="text-xs text-[#C94A38] font-medium">
                    {c.arabicApprox}
                  </span>
                  <span className="font-mono-num text-xs text-[#5E676E]">
                    ({c.romaji})
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {missedChars.length > 0 && !customQuestions && (
            <button
              type="button"
              onClick={() => startNewQuiz('difficult')}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C94A38] text-white text-sm font-semibold hover:bg-[#B23E2D] transition-colors cursor-pointer"
            >
              <Brain className="w-4 h-4" />
              <span>تدرّب على الحروف الصعبة</span>
            </button>
          )}

          {!customQuestions && (
            <button
              type="button"
              onClick={() => startNewQuiz(scope)}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1A2228] text-white text-sm font-semibold hover:bg-[#2C3740] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>اختبار جديد</span>
            </button>
          )}

          {onExit && (
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl border border-[#DFDCD2] bg-white text-[#1A2228] text-sm font-semibold hover:border-[#1A2228] transition-colors cursor-pointer"
            >
              <span>متابعة التعلّم</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Scope selector when not in a fixed lesson quiz */}
      {!customQuestions && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#1A2228]">
              {customTitle ?? 'اختبار الحفظ والمراجعة الذكية'}
            </h1>
            <p className="text-xs sm:text-sm text-[#5E676E] mt-0.5">
              تُعاد الحروف التي تخطئ فيها تلقائياً بتكرار متباعد حتى تثبت في ذاكرتك.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EAE7DD] rounded-xl self-start">
            {(
              [
                { id: 'hiragana', label: 'هيراغانا' },
                { id: 'katakana', label: 'كاتاكانا' },
                { id: 'all', label: 'شامل' },
                ...(difficultCount > 0
                  ? [{ id: 'difficult', label: `الصعبة (${difficultCount})` }]
                  : []),
              ] as { id: QuizScope; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => startNewQuiz(tab.id)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  scope === tab.id
                    ? 'bg-white text-[#1A2228] shadow-xs'
                    : 'text-[#525B62] hover:text-[#1A2228]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Progress bar */}
      <div className="bg-white border border-[#E4E1D8] rounded-2xl p-5 sm:p-7 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs font-semibold text-[#5E676E] tabular-nums">
            السؤال {currentIndex + 1} من {questions.length}
          </span>
          <div className="flex-1 h-2 bg-[#EFECE3] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#C94A38] transition-all duration-300"
              style={{
                width: `${((currentIndex + (isCorrectCurrent !== null ? 1 : 0)) / questions.length) * 100}%`,
              }}
            />
          </div>
          <span className="text-xs font-semibold text-[#1D6F63] tabular-nums">
            صحيح: {correctCount}
          </span>
        </div>

        {/* Question Prompt */}
        {currentQuestion && (
          <div className="space-y-6">
            <h2 className="text-lg sm:text-xl font-bold text-[#1A2228] text-center">
              {currentQuestion.promptArabic}
            </h2>

            {/* Type 1: Character -> Sound */}
            {currentQuestion.type === 'char-to-sound' && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => speakJapanese(currentQuestion.targetChar.char)}
                  className="group relative flex flex-col items-center justify-center w-40 h-40 rounded-2xl bg-[#FAF9F5] border border-[#E4E1D8] hover:border-[#C94A38] transition-colors cursor-pointer"
                  aria-label={`استمع لنطق الحرف ${currentQuestion.targetChar.char}`}
                >
                  <span className="font-jp text-7xl font-semibold text-[#1A2228]">
                    {currentQuestion.targetChar.char}
                  </span>
                  <span className="mt-2 inline-flex items-center gap-1 text-xs text-[#5E676E] group-hover:text-[#C94A38]">
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>اضغط للاستماع</span>
                  </span>
                </button>
              </div>
            )}

            {/* Type 2: Audio -> Character */}
            {currentQuestion.type === 'audio-to-char' && (
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakJapanese(currentQuestion.targetChar.char)}
                  className="inline-flex items-center gap-2.5 min-h-[56px] px-6 py-3 rounded-2xl bg-[#1A2228] text-white text-base font-semibold hover:bg-[#2C3740] transition-colors cursor-pointer"
                >
                  <Volume2 className="w-5 h-5" />
                  <span>تشغيل الصوت مرة أخرى</span>
                </button>
                <span className="text-xs text-[#5E676E]">
                  التلميح الكتابي: {currentQuestion.targetChar.arabicApprox} ({currentQuestion.targetChar.romaji})
                </span>
              </div>
            )}

            {/* Multiple Choice Options (types 1, 2, 3) */}
            {currentQuestion.type !== 'matching' && (
              <div className="grid grid-cols-2 gap-3">
                {currentQuestion.options.map((opt) => {
                  const isSelected = selectedOptionId === opt.id;
                  const isTarget = opt.charId === currentQuestion.targetChar.id;
                  const answered = selectedOptionId !== null;

                  let styleClass =
                    'bg-[#FAF9F5] border-[#E4E1D8] text-[#1A2228] hover:border-[#1A2228] hover:bg-white';
                  if (answered) {
                    if (isTarget) {
                      styleClass = 'bg-[#EEF7F5] border-[#1D6F63] text-[#124B42]';
                    } else if (isSelected && !isTarget) {
                      styleClass = 'bg-[#FDF1EF] border-[#C94A38] text-[#8E2E20]';
                    } else {
                      styleClass = 'bg-[#FAF9F5] border-[#E4E1D8] text-[#8C9398] opacity-65';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={answered}
                      onClick={() => handleSelectOption(opt.id, opt.charId)}
                      data-testid={`quiz-option-${opt.charId}`}
                      className={`min-h-[84px] p-4 rounded-xl border-2 flex flex-col items-center justify-center transition-colors cursor-pointer disabled:cursor-default ${styleClass}`}
                    >
                      <span
                        className={
                          currentQuestion.type === 'char-to-sound'
                            ? 'text-xl font-bold'
                            : 'font-jp text-4xl font-semibold'
                        }
                      >
                        {opt.label}
                      </span>
                      {opt.sublabel && (
                        <span className="font-mono-num text-xs mt-1 opacity-80">
                          {opt.sublabel}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Type 4: Interactive 4-Pair Matching */}
            {currentQuestion.type === 'matching' && currentQuestion.pairs && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-[#5E676E] text-center">
                    1. اختر الحرف
                  </p>
                  {currentQuestion.pairs.map((pair) => {
                    const isMatched = matchedCharIds.includes(pair.charId);
                    const isSelected = selectedMatchCharId === pair.charId;
                    return (
                      <button
                        key={pair.charId}
                        type="button"
                        disabled={isMatched}
                        onClick={() => {
                          setSelectedMatchCharId(pair.charId);
                          speakJapanese(pair.char);
                        }}
                        className={`w-full min-h-[60px] rounded-xl border-2 font-jp text-3xl font-semibold transition-colors cursor-pointer ${
                          isMatched
                            ? 'bg-[#EEF7F5] border-[#1D6F63] text-[#1D6F63] opacity-75 cursor-default'
                            : isSelected
                              ? 'bg-[#FDF3F1] border-[#C94A38] text-[#C94A38]'
                              : 'bg-[#FAF9F5] border-[#E4E1D8] text-[#1A2228] hover:border-[#1A2228]'
                        }`}
                      >
                        {pair.char}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-[#5E676E] text-center">
                    2. طابقه بالنطق
                  </p>
                  {shuffledSounds.map((sound) => {
                    const isMatched = matchedCharIds.includes(sound.charId);
                    const isErr =
                      matchErrorPair === `${selectedMatchCharId}-${sound.charId}`;
                    return (
                      <button
                        key={sound.charId}
                        type="button"
                        disabled={isMatched || !selectedMatchCharId}
                        onClick={() => handleSelectMatchSound(sound.charId)}
                        className={`w-full min-h-[60px] px-3 rounded-xl border-2 flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-default ${
                          isMatched
                            ? 'bg-[#EEF7F5] border-[#1D6F63] text-[#1D6F63] opacity-75'
                            : isErr
                              ? 'bg-[#FDF1EF] border-[#C94A38] text-[#C94A38]'
                              : selectedMatchCharId
                                ? 'bg-white border-[#D6D1C4] text-[#1A2228] hover:border-[#C94A38]'
                                : 'bg-[#FAF9F5] border-[#E4E1D8] text-[#5E676E]'
                        }`}
                      >
                        <span className="text-base font-bold">
                          {sound.arabicApprox}
                        </span>
                        <span className="font-mono-num text-xs opacity-75">
                          ({sound.romaji})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Answer Feedback & Next Button */}
            {isCorrectCurrent !== null && (
              <div
                className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                  isCorrectCurrent
                    ? 'bg-[#EEF7F5] border-[#B6DDD5] text-[#124B42]'
                    : 'bg-[#FDF1EF] border-[#F0C8C1] text-[#8E2E20]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {isCorrectCurrent ? (
                    <CheckCircle2 className="w-5 h-5 shrink-0 text-[#1D6F63]" />
                  ) : (
                    <XCircle className="w-5 h-5 shrink-0 text-[#C94A38]" />
                  )}
                  <div className="text-sm font-medium">
                    {isCorrectCurrent ? (
                      <span>أحسنت! إجابة صحيحة.</span>
                    ) : (
                      <span>
                        الإجابة الصحيحة هي:{' '}
                        <strong className="font-jp text-lg mx-1">
                          {currentQuestion.targetChar.char}
                        </strong>
                        ({currentQuestion.targetChar.arabicApprox} ·{' '}
                        {currentQuestion.targetChar.romaji})
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleNextQuestion}
                  data-testid="quiz-next-button"
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2 rounded-xl bg-[#1A2228] text-white text-sm font-semibold hover:bg-[#2C3740] transition-colors cursor-pointer"
                >
                  <span>
                    {currentIndex + 1 >= questions.length
                      ? 'عرض النتيجة'
                      : 'السؤال التالي'}
                  </span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
