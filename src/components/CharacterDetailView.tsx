import { ArrowRight, ArrowLeft, Lightbulb, BookOpen, PenTool, HelpCircle } from 'lucide-react';
import { CharacterProgress, KanaCharacter } from '../types/kana';
import { getMasteryLevel } from '../lib/srs';
import { StrokeEvaluationResult } from '../lib/strokeEvaluator';
import { AudioButton } from './AudioButton';
import { StrokeOrderPlayer } from './StrokeOrderPlayer';
import { WritingCanvas } from './WritingCanvas';

interface CharacterDetailViewProps {
  character: KanaCharacter;
  progress?: CharacterProgress;
  hasPrev: boolean;
  hasNext: boolean;
  onBack: () => void;
  onPrev: () => void;
  onNext: () => void;
  onWritingEvaluated: (charId: string, result: StrokeEvaluationResult) => void;
  onStartQuickTest: (char: KanaCharacter) => void;
  onOpenWritingMode: (char: KanaCharacter) => void;
}

const CYCLE_STEPS = [
  '1. شاهد',
  '2. استمع',
  '3. افهم',
  '4. اكتب',
  '5. تذكّر',
  '6. اختبر',
];

export function CharacterDetailView({
  character,
  progress,
  hasPrev,
  hasNext,
  onBack,
  onPrev,
  onNext,
  onWritingEvaluated,
  onStartQuickTest,
  onOpenWritingMode,
}: CharacterDetailViewProps) {
  const mastery = getMasteryLevel(progress);
  const scriptLabel = character.script === 'hiragana' ? 'هيراغانا' : 'كاتاكانا';
  const masteryLabel =
    mastery === 'mastered'
      ? 'متقن'
      : mastery === 'review'
        ? 'يحتاج مراجعة'
        : mastery === 'learning'
          ? 'قيد التعلّم'
          : 'جديد';

  return (
    <div className="space-y-6">
      {/* Top navigation & cycle bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl border border-[#DFDCD2] bg-white text-sm font-medium text-[#1A2228] hover:border-[#1A2228] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للحروف</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-[#5E676E] overflow-x-auto py-1">
          {CYCLE_STEPS.map((step, idx) => (
            <span key={step} className="whitespace-nowrap shrink-0">
              <span className="font-medium text-[#1A2228]">{step}</span>
              {idx < CYCLE_STEPS.length - 1 && (
                <span className="mx-1.5 text-[#A4ABA8]" aria-hidden="true">
                  ·
                </span>
              )}
            </span>
          ))}
        </div>
      </div>

      {/* Hero Character Summary Card */}
      <section className="bg-white border border-[#E4E1D8] rounded-2xl p-5 sm:p-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Giant Japanese Character */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center bg-[#FAF9F5] border border-[#E4E1D8] rounded-2xl py-8 px-4">
            <div className="text-xs text-[#5E676E] mb-2">
              {scriptLabel}
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{masteryLabel}</span>
            </div>
            <div
              className="font-jp text-8xl sm:text-9xl font-semibold text-[#1A2228] leading-none select-none"
              data-testid="detail-character-glyph"
            >
              {character.char}
            </div>
            <div className="flex items-center gap-3 mt-5">
              <span className="text-2xl font-bold text-[#C94A38]">
                {character.arabicApprox}
              </span>
              <span className="text-[#CBC6B8]" aria-hidden="true">/</span>
              <span className="font-mono-num text-xl font-semibold text-[#1A2228]">
                {character.romaji}
              </span>
            </div>
          </div>

          {/* Audio, Explanation, Mnemonic & Example Word */}
          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <AudioButton text={character.char} variant="primary" label="استمع للنطق الصحيح" />
              <AudioButton text={character.char} slow variant="secondary" label="نطق بطيء" />
              <button
                type="button"
                onClick={() => onOpenWritingMode(character)}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-[#DFDCD2] bg-white text-sm font-medium text-[#1A2228] hover:border-[#1A2228] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <PenTool className="w-4 h-4" />
                <span>لوحة الكتابة الموسّعة</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#FAF9F5] border border-[#EAE7DD]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#5E676E] mb-1.5">
                  <BookOpen className="w-4 h-4 text-[#1D6F63]" />
                  <span>كيف يُنطق؟</span>
                </div>
                <p className="text-sm sm:text-base text-[#1A2228] leading-relaxed">
                  {character.explanation}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#FAF9F5] border border-[#EAE7DD]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#5E676E] mb-1.5">
                  <Lightbulb className="w-4 h-4 text-[#C94A38]" />
                  <span>حيلة للتذكّر</span>
                </div>
                <p className="text-sm sm:text-base text-[#1A2228] leading-relaxed">
                  {character.mnemonic}
                </p>
              </div>
            </div>

            {/* Real Japanese Example Word */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#ECE9E0]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-medium text-[#5E676E]">مثال من الواقع:</span>
                <span className="font-jp text-2xl font-semibold text-[#1A2228]">
                  {character.exampleWord.jp}
                </span>
                <span className="font-mono-num text-sm text-[#5E676E]">
                  ({character.exampleWord.romaji})
                </span>
                <span className="text-sm font-semibold text-[#1D6F63]">
                  — {character.exampleWord.ar}
                </span>
              </div>
              <AudioButton
                text={character.exampleWord.jp}
                variant="compact"
                label={`استمع لكلمة ${character.exampleWord.jp}`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Stroke Order & Writing Practice */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <StrokeOrderPlayer character={character} />
        <WritingCanvas
          character={character}
          onEvaluated={(res) => onWritingEvaluated(character.id, res)}
        />
      </section>

      {/* Bottom Cycle Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrev}
            disabled={!hasPrev}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-[#DFDCD2] bg-white text-sm font-medium text-[#1A2228] hover:border-[#1A2228] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>الحرف السابق</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={!hasNext}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-[#DFDCD2] bg-white text-sm font-medium text-[#1A2228] hover:border-[#1A2228] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>الحرف التالي</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onStartQuickTest(character)}
          className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-xl bg-[#1A2228] text-white text-sm font-semibold hover:bg-[#2C3740] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <HelpCircle className="w-4 h-4" />
          <span>اختبر نفسك الآن</span>
        </button>
      </div>
    </div>
  );
}
