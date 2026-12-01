export interface Point {
  x: number;
  y: number;
}

export interface StrokeEvaluationResult {
  score: number;
  passed: boolean;
  grade: 'excellent' | 'good' | 'try-again';
  feedbackArabic: string;
  tipArabic: string;
}

function sampleLine(p0: Point, p1: Point, steps: number): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push({
      x: p0.x + (p1.x - p0.x) * t,
      y: p0.y + (p1.y - p0.y) * t,
    });
  }
  return pts;
}

function sampleQuad(p0: Point, p1: Point, p2: Point, steps: number): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    pts.push({
      x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
      y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
    });
  }
  return pts;
}

function sampleCubic(
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
  steps: number
): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    pts.push({
      x:
        mt * mt * mt * p0.x +
        3 * mt * mt * t * p1.x +
        3 * mt * t * t * p2.x +
        t * t * t * p3.x,
      y:
        mt * mt * mt * p0.y +
        3 * mt * mt * t * p1.y +
        3 * mt * t * t * p2.y +
        t * t * t * p3.y,
    });
  }
  return pts;
}

export function parseSvgPathToPoints(
  d: string,
  samplesPerSegment: number = 14
): Point[] {
  const tokens = d.match(/[MLQCmlqc]|-?\d*\.?\d+/g);
  if (!tokens) return [];

  const points: Point[] = [];
  let idx = 0;
  let cmd = '';
  let current: Point = { x: 0, y: 0 };

  const nextNum = (): number => {
    const val = parseFloat(tokens[idx] ?? '0');
    idx++;
    return val;
  };

  while (idx < tokens.length) {
    const token = tokens[idx];
    if (/^[MLQCmlqc]$/.test(token)) {
      cmd = token;
      idx++;
    }

    if (cmd === 'M') {
      const x = nextNum();
      const y = nextNum();
      current = { x, y };
      points.push(current);
      cmd = 'L';
    } else if (cmd === 'L') {
      const x = nextNum();
      const y = nextNum();
      const target = { x, y };
      points.push(...sampleLine(current, target, samplesPerSegment).slice(1));
      current = target;
    } else if (cmd === 'Q') {
      const cx = nextNum();
      const cy = nextNum();
      const x = nextNum();
      const y = nextNum();
      const target = { x, y };
      points.push(
        ...sampleQuad(current, { x: cx, y: cy }, target, samplesPerSegment).slice(1)
      );
      current = target;
    } else if (cmd === 'C') {
      const c1x = nextNum();
      const c1y = nextNum();
      const c2x = nextNum();
      const c2y = nextNum();
      const x = nextNum();
      const y = nextNum();
      const target = { x, y };
      points.push(
        ...sampleCubic(
          current,
          { x: c1x, y: c1y },
          { x: c2x, y: c2y },
          target,
          samplesPerSegment
        ).slice(1)
      );
      current = target;
    } else {
      idx++;
    }
  }

  return points;
}

function dist(a: Point, b: Point): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

function polylineLength(pts: Point[]): number {
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    len += dist(pts[i - 1], pts[i]);
  }
  return len;
}

function resampleStroke(pts: Point[], maxPoints: number = 30): Point[] {
  if (pts.length <= maxPoints) return pts;
  const result: Point[] = [];
  const step = (pts.length - 1) / (maxPoints - 1);
  for (let i = 0; i < maxPoints; i++) {
    result.push(pts[Math.round(i * step)]);
  }
  return result;
}

export function evaluateDrawing(
  userStrokesNormalized: Point[][],
  targetSvgStrokes: string[]
): StrokeEvaluationResult {
  const nonEmptyUserStrokes = userStrokesNormalized.filter((s) => s.length >= 2);
  if (nonEmptyUserStrokes.length === 0) {
    return {
      score: 0,
      passed: false,
      grade: 'try-again',
      feedbackArabic: 'لم تكتب شيئاً بعد',
      tipArabic: 'تتبّع الخطوط الإرشادية داخل المربع بإصبعك أو المؤشر.',
    };
  }

  const userTotalLength = nonEmptyUserStrokes.reduce(
    (acc, s) => acc + polylineLength(s),
    0
  );

  const targetStrokePoints = targetSvgStrokes.map((d) =>
    parseSvgPathToPoints(d, 16)
  );
  const targetTotalLength = targetStrokePoints.reduce(
    (acc, s) => acc + polylineLength(s),
    0
  );

  if (userTotalLength < Math.max(12, targetTotalLength * 0.25)) {
    return {
      score: 20,
      passed: false,
      grade: 'try-again',
      feedbackArabic: 'الكتابة قصيرة جداً',
      tipArabic: 'أكمل جميع خطوط الحرف بالحجم الكامل داخل الإطار.',
    };
  }

  const allUserPts = nonEmptyUserStrokes.flatMap((s) => resampleStroke(s, 36));
  const allTargetPts = targetStrokePoints.flat();

  if (allTargetPts.length === 0) {
    return {
      score: 75,
      passed: true,
      grade: 'good',
      feedbackArabic: 'عمل رائع!',
      tipArabic: 'استمر في الممارسة لترسيخ شكل الحرف.',
    };
  }

  // Precision: fraction of user points close to target skeleton (within 13 units on 100x100 grid)
  const tolerance = 13.5;
  let userNearTarget = 0;
  let sumUserDist = 0;
  for (const up of allUserPts) {
    let minD = Infinity;
    for (const tp of allTargetPts) {
      const d = dist(up, tp);
      if (d < minD) minD = d;
    }
    sumUserDist += minD;
    if (minD <= tolerance) userNearTarget++;
  }
  const precision = userNearTarget / allUserPts.length;
  const avgUserDist = sumUserDist / allUserPts.length;

  // Recall: fraction of target points covered by user drawing (within 15 units)
  let targetCovered = 0;
  let sumTargetDist = 0;
  for (const tp of allTargetPts) {
    let minD = Infinity;
    for (const up of allUserPts) {
      const d = dist(tp, up);
      if (d < minD) minD = d;
    }
    sumTargetDist += minD;
    if (minD <= tolerance + 2) targetCovered++;
  }
  const recall = targetCovered / allTargetPts.length;
  const avgTargetDist = sumTargetDist / allTargetPts.length;

  // Stroke count bonus/penalty
  const strokeDiff = Math.abs(
    nonEmptyUserStrokes.length - targetSvgStrokes.length
  );
  const strokePenalty = Math.min(20, strokeDiff * 6);

  // Length ratio penalty if wildly overdrawn
  const lengthRatio = userTotalLength / Math.max(1, targetTotalLength);
  const lengthPenalty = lengthRatio > 2.2 ? Math.min(25, (lengthRatio - 2.2) * 20) : 0;

  const baseScore =
    precision * 45 +
    recall * 45 +
    Math.max(0, 10 - (avgUserDist + avgTargetDist) * 0.35);

  const rawScore = Math.round(
    Math.max(5, Math.min(100, baseScore - strokePenalty - lengthPenalty))
  );

  if (rawScore >= 80) {
    return {
      score: rawScore,
      passed: true,
      grade: 'excellent',
      feedbackArabic: 'ممتاز! رسم دقيق ومتناسق',
      tipArabic:
        strokeDiff === 0
          ? 'عدد الخطوط وموضعها مطابقان تماماً للطريقة اليابانية.'
          : `أحسنت! تذكّر أن الحرف يُكتب في ${targetSvgStrokes.length} خطوات.`,
    };
  }

  if (rawScore >= 60) {
    return {
      score: rawScore,
      passed: true,
      grade: 'good',
      feedbackArabic: 'جيد جداً! الحرف واضح ومفهوم',
      tipArabic:
        recall < 0.65
          ? 'حاول تغطية كامل أجزاء الحرف دون ترك أطراف ناقصة.'
          : 'ممتاز، يمكنك إعادة المحاولة لزيادة الدقة أو الانتقال للحرف التالي.',
    };
  }

  let tipArabic = 'حاول اتباع الظل الإرشادي ببطء من النقطة رقم 1.';
  if (recall < 0.45) {
    tipArabic = 'بعض أجزاء الحرف ما زالت مفقودة، تأكد من إكمال الشكل كاملاً.';
  } else if (precision < 0.5) {
    tipArabic = 'ابتعدت خطوطك قليلاً عن المسار الصحيح، فعّل الظل الإرشادي وتتبّعه.';
  }

  return {
    score: rawScore,
    passed: false,
    grade: 'try-again',
    feedbackArabic: 'قريب! حاول مرة أخرى',
    tipArabic,
  };
}
