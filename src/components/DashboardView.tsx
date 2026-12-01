import { useState } from 'react';
import { Flame, CheckCircle2, Target, BookOpen, PenTool, Brain, RotateCcw } from 'lucide-react';
import { KanaCharacter, UserProgressState } from '../types/kana';
import { getCharactersNeedingPractice, getDashboardStats } from '../lib/srs';

interface DashboardViewProps {
  allChars: KanaCharacter[];
  progressState: UserProgressState;
  onSelectCharacter: (char: KanaCharacter) => void;
  onPracticeWriting: (char: KanaCharacter) => void;
  onStartDifficultQuiz: () => void;
  onResetProgress: () => void;
}

export function DashboardView({
  allChars,
  progressState,
  onSelectCharacter,
  onPracticeWriting,
  onStartDifficultQuiz,
  onResetProgress,
}: DashboardViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const stats = getDashboardStats(progressState, allChars);
  const needingPractice = getCharactersNeedingPractice(progressState, allChars);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1A2228]">
            لوحة التقدّم والإنجاز
          </h1>
          <p className="text-sm text-[#5E676E] mt-1">
            متابعة تلقائية لمستوى حفظك وإتقانك لحروف الهيراغانا والكاتاكانا.
          </p>
        </div>

        {needingPractice.length > 0 && (
          <button
            type="button"
            onClick={onStartDifficultQuiz}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#C94A38] text-white text-sm font-semibold hover:bg-[#B23E2D] transition-colors self-start sm:self-auto cursor-pointer"
          >
            <Brain className="w-4 h-4" />
            <span>اختبر الحروف الصعبة ({needingPractice.length})</span>
          </button>
        )}
      </div>

      {/* 4 Primary KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-[#E4E1D8] rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[#5E676E]">
            <span>الحروف المتعلّمة</span>
            <CheckCircle2 className="w-4 h-4 text-[#1D6F63]" />
          </div>
          <p
            className="font-mono-num text-2xl sm:text-3xl font-bold text-[#1A2228] mt-2"
            data-testid="stat-learned-count"
          >
            {stats.totalLearned}
            <span className="text-sm font-normal text-[#7D858C] mx-1">
              / {stats.totalChars}
            </span>
          </p>
        </div>

        <div className="bg-white border border-[#E4E1D8] rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[#5E676E]">
            <span>الحروف المتبقية</span>
            <BookOpen className="w-4 h-4 text-[#5E676E]" />
          </div>
          <p
            className="font-mono-num text-2xl sm:text-3xl font-bold text-[#1A2228] mt-2"
            data-testid="stat-remaining-count"
          >
            {stats.totalRemaining}
          </p>
        </div>

        <div className="bg-white border border-[#E4E1D8] rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[#5E676E]">
            <span>السلسلة اليومية</span>
            <Flame className="w-4 h-4 text-[#C94A38]" />
          </div>
          <p className="font-mono-num text-2xl sm:text-3xl font-bold text-[#1A2228] mt-2">
            {stats.dailyStreak}{' '}
            <span className="text-sm font-normal text-[#5E676E] font-sans">
              {stats.dailyStreak === 1 ? 'يوم' : 'أيام'}
            </span>
          </p>
        </div>

        <div className="bg-white border border-[#E4E1D8] rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[#5E676E]">
            <span>دقة الاختبارات</span>
            <Target className="w-4 h-4 text-[#1D6F63]" />
          </div>
          <p
            className="font-mono-num text-2xl sm:text-3xl font-bold text-[#1A2228] mt-2"
            data-testid="stat-accuracy-pct"
          >
            {progressState.totalAnswers > 0 ? `${stats.accuracyPct}%` : '—'}
          </p>
        </div>
      </section>

      {/* Hiragana & Katakana Completion Bars */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-[#E4E1D8] rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#1A2228]">
                نسبة إتمام الهيراغانا (ひらがな)
              </h2>
              <p className="text-xs text-[#5E676E] mt-0.5 tabular-nums">
                {stats.hiraganaLearned} من أصل {stats.hiraganaTotal} حرفاً
              </p>
            </div>
            <span className="font-mono-num text-xl font-bold text-[#C94A38]">
              {stats.hiraganaPct}%
            </span>
          </div>
          <div className="h-3 bg-[#EFECE3] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#C94A38] transition-all duration-300"
              style={{ width: `${stats.hiraganaPct}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-[#E4E1D8] rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#1A2228]">
                نسبة إتمام الكاتاكانا (カタカナ)
              </h2>
              <p className="text-xs text-[#5E676E] mt-0.5 tabular-nums">
                {stats.katakanaLearned} من أصل {stats.katakanaTotal} حرفاً
              </p>
            </div>
            <span className="font-mono-num text-xl font-bold text-[#1D6F63]">
              {stats.katakanaPct}%
            </span>
          </div>
          <div className="h-3 bg-[#EFECE3] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1D6F63] transition-all duration-300"
              style={{ width: `${stats.katakanaPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Characters Needing More Practice */}
      <section className="bg-white border border-[#E4E1D8] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-lg font-bold text-[#1A2228]">
              حروف تحتاج لمزيد من التدريب
            </h2>
            <p className="text-xs sm:text-sm text-[#5E676E] mt-0.5">
              تُرتّب هنا الحروف التي أخطأت فيها أو حصلت فيها على دقة كتابة منخفضة.
            </p>
          </div>
        </div>

        {needingPractice.length === 0 ? (
          <div className="bg-[#FAF9F5] border border-[#E8E4DA] rounded-xl p-6 text-center text-sm text-[#5E676E]">
            لا توجد حروف متعثرة حالياً. استمر في الدروس والاختبارات وسيقوم النظام بتحديد الحروف التي تحتاج مراجعة هنا تلقائياً.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {needingPractice.map(({ char, progress, accuracyPct }) => (
              <div
                key={char.id}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA]"
              >
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectCharacter(char)}
                    className="w-12 h-12 rounded-xl bg-white border border-[#E4E1D8] hover:border-[#C94A38] flex items-center justify-center font-jp text-2xl font-semibold text-[#1A2228] cursor-pointer"
                  >
                    {char.char}
                  </button>
                  <div>
                    <div className="text-sm font-bold text-[#1A2228]">
                      {char.arabicApprox}{' '}
                      <span className="font-mono-num text-xs font-normal text-[#5E676E]">
                        ({char.romaji})
                      </span>
                    </div>
                    <div className="text-xs text-[#C94A38] mt-0.5 tabular-nums">
                      الدقة: {accuracyPct}% · أخطاء: {progress.incorrectCount}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onPracticeWriting(char)}
                    aria-label={`تدرّب على كتابة ${char.char}`}
                    className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-lg border border-[#DFDCD2] bg-white text-[#1A2228] hover:border-[#1A2228] cursor-pointer"
                  >
                    <PenTool className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Safe 2-step Progress Reset */}
      <div className="flex justify-end pt-2">
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg text-xs text-[#6B7379] hover:text-[#C94A38] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة ضبط التقدّم</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 bg-white border border-[#E4E1D8] rounded-xl px-3.5 py-2">
            <span className="text-xs text-[#1A2228]">هل تريد مسح جميع التقدّم المحفوظ؟</span>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="px-3 py-1.5 rounded-lg bg-[#C94A38] text-white text-xs font-semibold cursor-pointer"
            >
              تأكيد المسح
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-1.5 rounded-lg bg-[#EAE7DD] text-[#1A2228] text-xs font-semibold cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
