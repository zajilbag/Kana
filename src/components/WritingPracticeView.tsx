import { useState } from 'react';
import { ArrowLeft, ArrowRight, Shuffle } from 'lucide-react';
import { HIRAGANA_CHARACTERS, KATAKANA_CHARACTERS } from '../data/kanaIndex';
import { KanaCharacter, KanaScript, UserProgressState } from '../types/kana';
import { StrokeEvaluationResult } from '../lib/strokeEvaluator';
import { AudioButton } from './AudioButton';
import { StrokeOrderPlayer } from './StrokeOrderPlayer';
import { WritingCanvas } from './WritingCanvas';

interface WritingPracticeViewProps {
  initialCharacter?: KanaCharacter | null;
  progressState: UserProgressState;
  onWritingEvaluated: (charId: string, result: StrokeEvaluationResult) => void;
  onOpenDetail: (char: KanaCharacter) => void;
}

export function WritingPracticeView({
  initialCharacter,
  progressState,
  onWritingEvaluated,
  onOpenDetail,
}: WritingPracticeViewProps) {
  const [script, setScript] = useState<KanaScript>(
    initialCharacter?.script ?? 'hiragana'
  );
  const [selectedChar, setSelectedChar] = useState<KanaCharacter>(
    initialCharacter ?? HIRAGANA_CHARACTERS[0]
  );

  const list = script === 'hiragana' ? HIRAGANA_CHARACTERS : KATAKANA_CHARACTERS;
  const currentIdx = Math.max(
    0,
    list.findIndex((c) => c.id === selectedChar.id)
  );

  const handleSwitchScript = (nextScript: KanaScript) => {
    setScript(nextScript);
    const nextList =
      nextScript === 'hiragana' ? HIRAGANA_CHARACTERS : KATAKANA_CHARACTERS;
    setSelectedChar(nextList[0]);
  };

  const handleRandom = () => {
    const idx = Math.floor(Math.random() * list.length);
    setSelectedChar(list[idx]);
  };

  const charProgress = progressState.characters[selectedChar.id];

  return (
    <div className="space-y-6">
      {/* Header & Script Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1A2228]">
            وضع التدرّب على الكتابة
          </h1>
          <p className="text-sm text-[#5E676E] mt-1">
            تدرّب بلا حدود على رسم كل حرف بالطريقة اليابانية الصحيحة مع التقييم الفوري.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex items-center gap-1 p-1 bg-[#EAE7DD] rounded-xl">
            <button
              type="button"
              onClick={() => handleSwitchScript('hiragana')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                script === 'hiragana'
                  ? 'bg-white text-[#1A2228] shadow-xs'
                  : 'text-[#525B62] hover:text-[#1A2228]'
              }`}
            >
              هيراغانا (46)
            </button>
            <button
              type="button"
              onClick={() => handleSwitchScript('katakana')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                script === 'katakana'
                  ? 'bg-white text-[#1A2228] shadow-xs'
                  : 'text-[#525B62] hover:text-[#1A2228]'
              }`}
            >
              كاتاكانا (46)
            </button>
          </div>

          <button
            type="button"
            onClick={handleRandom}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#DFDCD2] bg-white text-xs sm:text-sm font-medium text-[#1A2228] hover:border-[#1A2228] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Shuffle className="w-4 h-4" />
            <span>حرف عشوائي</span>
          </button>
        </div>
      </div>

      {/* Horizontal Character Selector */}
      <div className="bg-white border border-[#E4E1D8] rounded-2xl p-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {list.map((c) => {
            const active = c.id === selectedChar.id;
            const written = progressState.characters[c.id]?.writingCompleted;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedChar(c)}
                className={`min-w-[48px] min-h-[52px] px-2 py-1.5 rounded-xl border flex flex-col items-center justify-center shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#C94A38] text-white border-[#C94A38]'
                    : written
                      ? 'bg-[#F3FAF8] text-[#1D6F63] border-[#BCE0D7] hover:border-[#1D6F63]'
                      : 'bg-[#FAF9F5] text-[#1A2228] border-[#E8E4DA] hover:border-[#1A2228]'
                }`}
              >
                <span className="font-jp text-xl font-semibold leading-none">
                  {c.char}
                </span>
                <span className="font-mono-num text-[10px] mt-1 opacity-80">
                  {c.romaji}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Practice Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Large Writing Canvas */}
        <div className="lg:col-span-7">
          <WritingCanvas
            character={selectedChar}
            size="lg"
            onEvaluated={(res) => onWritingEvaluated(selectedChar.id, res)}
          />
        </div>

        {/* Character Info + Animated Stroke Guide */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-[#E4E1D8] rounded-2xl p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-[#FAF9F5] border border-[#E4E1D8] flex items-center justify-center font-jp text-5xl font-semibold text-[#1A2228]">
                {selectedChar.char}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold text-[#C94A38]">
                    {selectedChar.arabicApprox}
                  </span>
                  <span className="font-mono-num text-base font-semibold text-[#1A2228]">
                    ({selectedChar.romaji})
                  </span>
                </div>
                <p className="text-xs text-[#5E676E] mt-1">
                  {charProgress?.bestWritingScore
                    ? `أعلى نتيجة لك: ${charProgress.bestWritingScore}%`
                    : 'لم يتم تقييم هذا الحرف بعد'}
                </p>
                <button
                  type="button"
                  onClick={() => onOpenDetail(selectedChar)}
                  className="text-xs font-semibold text-[#1D6F63] hover:underline mt-1.5 cursor-pointer"
                >
                  عرض الشرح وحيلة التذكّر ←
                </button>
              </div>
            </div>

            <AudioButton text={selectedChar.char} variant="compact" />
          </div>

          <StrokeOrderPlayer character={selectedChar} compact />

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIdx <= 0}
              onClick={() => setSelectedChar(list[currentIdx - 1])}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-[#DFDCD2] bg-white text-sm font-medium text-[#1A2228] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowRight className="w-4 h-4" />
              <span>السابق</span>
            </button>

            <span className="text-xs text-[#5E676E] tabular-nums">
              {currentIdx + 1} / {list.length}
            </span>

            <button
              type="button"
              disabled={currentIdx >= list.length - 1}
              onClick={() => setSelectedChar(list[currentIdx + 1])}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-[#DFDCD2] bg-white text-sm font-medium text-[#1A2228] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>التالي</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
