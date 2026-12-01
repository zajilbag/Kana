import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eraser, Undo2, AlertCircle, Sparkles } from 'lucide-react';
import { KanaCharacter } from '../types/kana';
import { evaluateDrawing, Point, StrokeEvaluationResult } from '../lib/strokeEvaluator';

interface WritingCanvasProps {
  character: KanaCharacter;
  size?: 'md' | 'lg';
  onEvaluated?: (result: StrokeEvaluationResult) => void;
}

type GuideLevel = 'visible' | 'faint' | 'hidden';

export function WritingCanvas({
  character,
  size = 'md',
  onEvaluated,
}: WritingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const activeStrokeRef = useRef<Point[] | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [guideLevel, setGuideLevel] = useState<GuideLevel>('faint');
  const [showOrderHints, setShowOrderHints] = useState(true);
  const [evaluation, setEvaluation] = useState<StrokeEvaluationResult | null>(null);

  const canvasPx = size === 'lg' ? 320 : 260;

  // Reset canvas when switching characters
  useEffect(() => {
    setStrokes([]);
    activeStrokeRef.current = null;
    setIsDrawing(false);
    setEvaluation(null);
  }, [character.id]);

  const redrawCanvas = useCallback(
    (strokesToDraw: Point[][], currentStroke: Point[] | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const displayWidth = canvas.clientWidth || canvasPx;
      const displayHeight = canvas.clientHeight || canvasPx;

      if (
        canvas.width !== Math.round(displayWidth * dpr) ||
        canvas.height !== Math.round(displayHeight * dpr)
      ) {
        canvas.width = Math.round(displayWidth * dpr);
        canvas.height = Math.round(displayHeight * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, displayWidth, displayHeight);

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#1A2228';
      ctx.lineWidth = size === 'lg' ? 12 : 10;

      const renderStroke = (pts: Point[]) => {
        if (pts.length === 0) return;
        if (pts.length === 1) {
          ctx.beginPath();
          ctx.arc(pts[0].x, pts[0].y, ctx.lineWidth / 2, 0, Math.PI * 2);
          ctx.fillStyle = '#1A2228';
          ctx.fill();
          return;
        }
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          const midX = (pts[i].x + pts[i + 1].x) / 2;
          const midY = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last.x, last.y);
        ctx.stroke();
      };

      for (const s of strokesToDraw) {
        renderStroke(s);
      }
      if (currentStroke) {
        renderStroke(currentStroke);
      }

      ctx.restore();
    },
    [canvasPx, size]
  );

  useEffect(() => {
    redrawCanvas(strokes, activeStrokeRef.current);
  }, [strokes, redrawCanvas]);

  const getPointerCoords = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(rect.width, e.clientX - rect.left)),
      y: Math.max(0, Math.min(rect.height, e.clientY - rect.top)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getPointerCoords(e);
    activeStrokeRef.current = [pt];
    setIsDrawing(true);
    setEvaluation(null);
    redrawCanvas(strokes, activeStrokeRef.current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !activeStrokeRef.current) return;
    e.preventDefault();
    const pt = getPointerCoords(e);
    const current = activeStrokeRef.current;
    const prev = current[current.length - 1];
    if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) >= 2.2) {
      current.push(pt);
      redrawCanvas(strokes, current);
    }
  };

  const finishStroke = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const finished = activeStrokeRef.current;
    activeStrokeRef.current = null;
    if (finished && finished.length > 0) {
      // Ensure single-tap dots have 2 points so length checks work cleanly
      const finalPts = finished.length === 1 ? [finished[0], { x: finished[0].x + 0.5, y: finished[0].y + 0.5 }] : finished;
      setStrokes((prev) => [...prev, finalPts]);
    }
  };

  const handleUndo = () => {
    setEvaluation(null);
    setStrokes((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    activeStrokeRef.current = null;
    setIsDrawing(false);
    setStrokes([]);
    setEvaluation(null);
  };

  const handleEvaluate = () => {
    const canvas = canvasRef.current;
    const width = canvas?.clientWidth || canvasPx;
    const height = canvas?.clientHeight || canvasPx;

    const normalized = strokes.map((stroke) =>
      stroke.map((pt) => ({
        x: (pt.x / width) * 100,
        y: (pt.y / height) * 100,
      }))
    );

    const res = evaluateDrawing(normalized, character.strokes);
    setEvaluation(res);
    onEvaluated?.(res);
  };

  const guideStrokeOpacity =
    guideLevel === 'visible' ? 0.32 : guideLevel === 'faint' ? 0.14 : 0;

  return (
    <div className="bg-white border border-[#E4E1D8] rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-base font-semibold text-[#1A2228]">
            منطقة التدرّب على الكتابة
          </h3>
          <p className="text-xs text-[#5E676E] mt-0.5">
            اكتب بالإصبع أو المؤشر متبعاً الترتيب من 1 إلى {character.strokes.length}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F2EFE8] rounded-lg">
          <button
            type="button"
            onClick={() => setGuideLevel('visible')}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              guideLevel === 'visible'
                ? 'bg-white text-[#1A2228] shadow-xs'
                : 'text-[#5E676E] hover:text-[#1A2228]'
            }`}
          >
            ظل واضح
          </button>
          <button
            type="button"
            onClick={() => setGuideLevel('faint')}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              guideLevel === 'faint'
                ? 'bg-white text-[#1A2228] shadow-xs'
                : 'text-[#5E676E] hover:text-[#1A2228]'
            }`}
          >
            ظل خفيف
          </button>
          <button
            type="button"
            onClick={() => setGuideLevel('hidden')}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              guideLevel === 'hidden'
                ? 'bg-white text-[#1A2228] shadow-xs'
                : 'text-[#5E676E] hover:text-[#1A2228]'
            }`}
          >
            حُرّ
          </button>
        </div>
      </div>

      {/* Interactive Drawing Box */}
      <div
        className={`relative mx-auto bg-[#FAF9F5] border-2 border-dashed border-[#D8D3C5] rounded-2xl overflow-hidden select-none ${
          size === 'lg' ? 'w-72 h-72 sm:w-80 sm:h-80' : 'w-64 h-64'
        }`}
      >
        {/* Background SVG grid + tracing guide + stroke order hints */}
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <line x1="50" y1="0" x2="50" y2="100" stroke="#DDD9CE" strokeWidth="0.7" strokeDasharray="2.5 2.5" />
          <line x1="0" y1="50" x2="100" y2="50" stroke="#DDD9CE" strokeWidth="0.7" strokeDasharray="2.5 2.5" />

          {guideStrokeOpacity > 0 &&
            character.strokes.map((d, idx) => (
              <path
                key={`guide-${idx}`}
                d={d}
                fill="none"
                stroke="#1A2228"
                strokeOpacity={guideStrokeOpacity}
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}

          {showOrderHints &&
            guideLevel !== 'hidden' &&
            character.strokeLabels.map((pt, idx) => (
              <g key={`hint-${idx}`} opacity={0.7}>
                <circle cx={pt.x} cy={pt.y} r="4.6" fill="#C94A38" />
                <text
                  x={pt.x}
                  y={pt.y + 0.5}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#FFFFFF"
                  fontSize="5.2"
                  fontWeight="700"
                >
                  {idx + 1}
                </text>
              </g>
            ))}
        </svg>

        <canvas
          ref={canvasRef}
          data-testid="writing-canvas"
          aria-label={`لوحة التدرّب على كتابة حرف ${character.char}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          className="relative z-10 w-full h-full touch-none cursor-crosshair block"
        />
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 mt-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={strokes.length === 0}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl border border-[#DFDCD2] bg-white text-xs sm:text-sm font-medium text-[#1A2228] hover:border-[#1A2228] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Undo2 className="w-4 h-4" />
            <span>تراجع</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl border border-[#DFDCD2] bg-white text-xs sm:text-sm font-medium text-[#1A2228] hover:border-[#C94A38] hover:text-[#C94A38] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Eraser className="w-4 h-4" />
            <span>مسح</span>
          </button>

          <button
            type="button"
            onClick={() => setShowOrderHints((v) => !v)}
            className="inline-flex items-center min-h-[44px] px-3 py-2 rounded-xl border border-[#DFDCD2] bg-white text-xs font-medium text-[#5E676E] hover:text-[#1A2228] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showOrderHints ? 'إخفاء الترقيم' : 'ترقيم الخطوط'}
          </button>
        </div>

        <button
          type="button"
          onClick={handleEvaluate}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2 rounded-xl bg-[#C94A38] text-white text-sm font-semibold hover:bg-[#B23E2D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>تقييم الكتابة</span>
        </button>
      </div>

      {/* Evaluation Feedback */}
      {evaluation && (
        <div
          data-testid="writing-evaluation-result"
          className={`mt-4 p-3.5 rounded-xl border flex items-start gap-3 ${
            evaluation.passed
              ? 'bg-[#EEF7F5] border-[#B6DDD5] text-[#124B42]'
              : 'bg-[#FDF4EC] border-[#F0D3B8] text-[#7A4111]'
          }`}
        >
          {evaluation.passed ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#1D6F63]" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#C94A38]" />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold">{evaluation.feedbackArabic}</p>
              <span className="font-mono-num text-sm font-bold">
                {evaluation.score}%
              </span>
            </div>
            <p className="text-xs mt-1 opacity-90 leading-relaxed">
              {evaluation.tipArabic}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
