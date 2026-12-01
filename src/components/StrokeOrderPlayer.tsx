import { useEffect, useState } from 'react';
import { Play, RotateCcw, StepForward, Eye, EyeOff } from 'lucide-react';
import { KanaCharacter } from '../types/kana';

interface StrokeOrderPlayerProps {
  character: KanaCharacter;
  compact?: boolean;
}

export function StrokeOrderPlayer({ character, compact = false }: StrokeOrderPlayerProps) {
  const [playKey, setPlayKey] = useState(0);
  const [stepLimit, setStepLimit] = useState<number | null>(null);
  const [slowMode, setSlowMode] = useState(false);
  const [showNumbers, setShowNumbers] = useState(true);

  useEffect(() => {
    setPlayKey((k) => k + 1);
    setStepLimit(null);
  }, [character.id]);

  const strokeCount = character.strokes.length;
  const durationMs = slowMode ? 820 : 480;
  const gapMs = slowMode ? 200 : 110;

  const handlePlayAll = () => {
    setStepLimit(null);
    setPlayKey((k) => k + 1);
  };

  const handleNextStep = () => {
    setStepLimit((prev) => {
      if (prev === null) return 1;
      if (prev >= strokeCount) return 1;
      return prev + 1;
    });
    setPlayKey((k) => k + 1);
  };

  const visibleStrokes =
    stepLimit === null
      ? character.strokes
      : character.strokes.slice(0, stepLimit);

  return (
    <div className="bg-white border border-[#E4E1D8] rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div>
          <h3 className="text-base font-semibold text-[#1A2228]">
            طريقة الكتابة خطوة بخطوة
          </h3>
          <p className="text-xs text-[#5E676E] mt-0.5 tabular-nums">
            عدد الخطوات: {strokeCount} {strokeCount === 1 ? 'خطوة' : 'خطوات'}
            {stepLimit !== null ? ` · الخطوة ${stepLimit} من ${strokeCount}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNumbers((v) => !v)}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg border border-[#E4E1D8] text-xs font-medium text-[#4A535A] hover:text-[#1A2228] hover:border-[#C9C4B8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {showNumbers ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          <span>{showNumbers ? 'إخفاء الأرقام' : 'إظهار الأرقام'}</span>
        </button>
      </div>

      <div
        className={`relative mx-auto bg-[#FAF9F5] border border-[#E4E1D8] rounded-xl overflow-hidden ${
          compact ? 'w-48 h-48' : 'w-56 h-56 sm:w-64 sm:h-64'
        }`}
      >
        <svg
          key={`${character.id}-${playKey}-${stepLimit ?? 'all'}-${slowMode}`}
          viewBox="0 0 100 100"
          className="w-full h-full"
          role="img"
          aria-label={`رسم توضيحي لطريقة كتابة حرف ${character.char}`}
        >
          {/* Genkouyoushi 4-quadrant guide */}
          <line x1="50" y1="0" x2="50" y2="100" stroke="#DDD9CE" strokeWidth="0.7" strokeDasharray="2.5 2.5" />
          <line x1="0" y1="50" x2="100" y2="50" stroke="#DDD9CE" strokeWidth="0.7" strokeDasharray="2.5 2.5" />
          <rect x="6" y="6" width="88" height="88" fill="none" stroke="#EAE7DD" strokeWidth="0.6" />

          {/* Ghost outline of full character */}
          {character.strokes.map((d, idx) => (
            <path
              key={`ghost-${idx}`}
              d={d}
              fill="none"
              stroke="#E6E2D8"
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {/* Animated target strokes */}
          {visibleStrokes.map((d, idx) => {
            const isNewestStep = stepLimit !== null && idx === stepLimit - 1;
            const delay = stepLimit !== null ? 0 : idx * (durationMs + gapMs);
            const shouldAnimate = stepLimit === null || isNewestStep;

            return (
              <path
                key={`stroke-${idx}`}
                d={d}
                pathLength={100}
                fill="none"
                stroke={isNewestStep ? '#C94A38' : '#1A2228'}
                strokeWidth="5.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={shouldAnimate ? 'kana-stroke-animate' : undefined}
                style={
                  shouldAnimate
                    ? ({
                        '--stroke-duration': `${durationMs}ms`,
                        '--stroke-delay': `${delay}ms`,
                      } as React.CSSProperties)
                    : undefined
                }
              />
            );
          })}

          {/* Stroke order start markers */}
          {showNumbers &&
            character.strokeLabels.map((pt, idx) => {
              const active = stepLimit === null || idx < stepLimit;
              const isCurrent = stepLimit !== null && idx === stepLimit - 1;
              return (
                <g key={`label-${idx}`} opacity={active ? 1 : 0.35}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="5.2"
                    fill={isCurrent ? '#C94A38' : '#C94A38'}
                  />
                  <text
                    x={pt.x}
                    y={pt.y + 0.5}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#FFFFFF"
                    fontSize="5.8"
                    fontWeight="700"
                  >
                    {idx + 1}
                  </text>
                </g>
              );
            })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
        <button
          type="button"
          onClick={handlePlayAll}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#1A2228] text-white text-xs sm:text-sm font-medium hover:bg-[#2B353E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {stepLimit === null ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          <span>{stepLimit === null ? 'إعادة العرض' : 'عرض الكل'}</span>
        </button>

        <button
          type="button"
          onClick={handleNextStep}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#DFDCD2] bg-white text-[#1A2228] text-xs sm:text-sm font-medium hover:border-[#1A2228] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <StepForward className="w-4 h-4" />
          <span>{stepLimit === null ? 'خطوة بخطوة' : 'الخطوة التالية'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSlowMode((s) => !s);
            setStepLimit(null);
            setPlayKey((k) => k + 1);
          }}
          className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            slowMode
              ? 'border-[#C94A38] bg-[#C94A38]/8 text-[#C94A38]'
              : 'border-[#DFDCD2] bg-white text-[#4A535A] hover:text-[#1A2228]'
          }`}
        >
          <span>{slowMode ? 'السرعة: بطيئة' : 'السرعة: عادية'}</span>
        </button>
      </div>
    </div>
  );
}
