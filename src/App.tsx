import { useEffect, useState } from 'react';
import {
  Compass,
  Grid,
  PenTool,
  BarChart3,
  Brain,
} from 'lucide-react';
import { ALL_CHARACTERS } from './data/kanaIndex';
import { KanaCharacter, UserProgressState } from './types/kana';
import {
  buildQuestionForChar,
  markCharacterSeen,
  markLessonCompleted,
  QuizScope,
  recordQuizAnswer,
  recordWritingAttempt,
} from './lib/srs';
import { clearProgress, loadProgress, saveProgress } from './lib/storage';
import { StrokeEvaluationResult } from './lib/strokeEvaluator';
import { LessonsPathView } from './components/LessonsPathView';
import { CharacterGridView } from './components/CharacterGridView';
import { CharacterDetailView } from './components/CharacterDetailView';
import { WritingPracticeView } from './components/WritingPracticeView';
import { QuizView } from './components/QuizView';
import { DashboardView } from './components/DashboardView';

type AppView =
  | 'lessons'
  | 'charts'
  | 'character-detail'
  | 'writing'
  | 'quiz'
  | 'dashboard';

export default function App() {
  const [progressState, setProgressState] = useState<UserProgressState>(() =>
    loadProgress()
  );
  const [view, setView] = useState<AppView>('lessons');
  const [selectedChar, setSelectedChar] = useState<KanaCharacter>(
    ALL_CHARACTERS[0]
  );
  const [writingInitialChar, setWritingInitialChar] =
    useState<KanaCharacter | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<number | null>(null);
  const [quizScope, setQuizScope] = useState<QuizScope>('hiragana');
  const [quickCharQuizQuestions, setQuickCharQuizQuestions] = useState<
    ReturnType<typeof buildQuestionForChar>[] | undefined
  >(undefined);

  useEffect(() => {
    saveProgress(progressState);
  }, [progressState]);

  const navigateToView = (nextView: AppView) => {
    if (nextView !== 'lessons') {
      setActiveLessonId(null);
    }
    if (nextView === 'quiz') {
      setQuickCharQuizQuestions(undefined);
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCharacter = (char: KanaCharacter) => {
    setSelectedChar(char);
    setProgressState((prev) => markCharacterSeen(prev, char.id));
    setView('character-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkCharSeen = (charId: string) => {
    setProgressState((prev) => markCharacterSeen(prev, charId));
  };

  const handleWritingEvaluated = (
    charId: string,
    result: StrokeEvaluationResult
  ) => {
    setProgressState((prev) =>
      recordWritingAttempt(prev, charId, result.score)
    );
  };

  const handleRecordQuizAnswer = (charId: string, isCorrect: boolean) => {
    setProgressState((prev) => recordQuizAnswer(prev, charId, isCorrect));
  };

  const handleCompleteLesson = (lessonId: number, charIds: string[]) => {
    setProgressState((prev) => markLessonCompleted(prev, lessonId, charIds));
  };

  const handleStartQuickCharQuiz = (char: KanaCharacter) => {
    const q1 = buildQuestionForChar(char, 'char-to-sound', ALL_CHARACTERS, 0);
    const q2 = buildQuestionForChar(char, 'sound-to-char', ALL_CHARACTERS, 1);
    const q3 = buildQuestionForChar(char, 'audio-to-char', ALL_CHARACTERS, 2);
    setQuickCharQuizQuestions([q1, q2, q3]);
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenWritingForChar = (char: KanaCharacter) => {
    setWritingInitialChar(char);
    setView('writing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedIndex = ALL_CHARACTERS.findIndex(
    (c) => c.id === selectedChar.id
  );

  const navItems: { id: AppView; label: string }[] = [
    { id: 'lessons', label: 'المسار' },
    { id: 'charts', label: 'الحروف' },
    { id: 'writing', label: 'الكتابة' },
    { id: 'dashboard', label: 'التقدّم' },
  ];

  const isNavActive = (id: AppView) =>
    view === id || (id === 'charts' && view === 'character-detail');

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5F0] text-[#1A2228]">
      {/* Top Navigation Bar — 1 row, 3 zones */}
      <header className="sticky top-0 z-30 h-14 bg-[#F6F5F0]/95 backdrop-blur-md border-b border-[#E4E1D8]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark (single line) */}
          <button
            type="button"
            onClick={() => navigateToView('lessons')}
            className="text-xl font-bold tracking-tight text-[#1A2228] hover:text-[#C94A38] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            كانا
          </button>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-6"
          >
            {navItems.map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateToView(item.id)}
                  className={`min-h-[40px] px-1 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'text-[#C94A38] border-[#C94A38]'
                      : 'text-[#4A535A] border-transparent hover:text-[#1A2228]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                setQuizScope('hiragana');
                navigateToView('quiz');
              }}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-[#1A2228] text-white text-xs sm:text-sm font-semibold hover:bg-[#2C3740] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>اختبار سريع</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 md:pb-12">
        {view === 'lessons' && (
          <LessonsPathView
            allChars={ALL_CHARACTERS}
            progressState={progressState}
            activeLessonId={activeLessonId}
            onStartLesson={(id) => setActiveLessonId(id)}
            onCloseLesson={() => setActiveLessonId(null)}
            onSelectCharacter={handleOpenCharacter}
            onMarkCharSeen={handleMarkCharSeen}
            onWritingEvaluated={handleWritingEvaluated}
            onRecordQuizAnswer={handleRecordQuizAnswer}
            onCompleteLesson={handleCompleteLesson}
            onStartSmartQuiz={() => {
              setQuizScope('all');
              navigateToView('quiz');
            }}
          />
        )}

        {view === 'charts' && (
          <CharacterGridView
            progressMap={progressState.characters}
            onSelectCharacter={handleOpenCharacter}
          />
        )}

        {view === 'character-detail' && (
          <CharacterDetailView
            character={selectedChar}
            progress={progressState.characters[selectedChar.id]}
            hasPrev={selectedIndex > 0}
            hasNext={selectedIndex < ALL_CHARACTERS.length - 1}
            onBack={() => navigateToView('charts')}
            onPrev={() => {
              if (selectedIndex > 0) {
                handleOpenCharacter(ALL_CHARACTERS[selectedIndex - 1]);
              }
            }}
            onNext={() => {
              if (selectedIndex < ALL_CHARACTERS.length - 1) {
                handleOpenCharacter(ALL_CHARACTERS[selectedIndex + 1]);
              }
            }}
            onWritingEvaluated={handleWritingEvaluated}
            onStartQuickTest={handleStartQuickCharQuiz}
            onOpenWritingMode={handleOpenWritingForChar}
          />
        )}

        {view === 'writing' && (
          <WritingPracticeView
            initialCharacter={writingInitialChar}
            progressState={progressState}
            onWritingEvaluated={handleWritingEvaluated}
            onOpenDetail={handleOpenCharacter}
          />
        )}

        {view === 'quiz' && (
          <QuizView
            allChars={ALL_CHARACTERS}
            progressState={progressState}
            initialScope={quizScope}
            customQuestions={quickCharQuizQuestions}
            customTitle={
              quickCharQuizQuestions
                ? `اختبار سريع لحرف ${selectedChar.char}`
                : undefined
            }
            onRecordAnswer={handleRecordQuizAnswer}
            onSelectCharacter={handleOpenCharacter}
            onExit={() => navigateToView('lessons')}
          />
        )}

        {view === 'dashboard' && (
          <DashboardView
            allChars={ALL_CHARACTERS}
            progressState={progressState}
            onSelectCharacter={handleOpenCharacter}
            onPracticeWriting={handleOpenWritingForChar}
            onStartDifficultQuiz={() => {
              setQuizScope('difficult');
              navigateToView('quiz');
            }}
            onResetProgress={() => {
              setProgressState(clearProgress());
            }}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar (Natural Thumb Zone, <= 15% total sticky cap) */}
      <nav
        aria-label="التنقل السريع للجوال"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-14 bg-white/95 backdrop-blur-md border-t border-[#E4E1D8] grid grid-cols-5 items-center"
      >
        <button
          type="button"
          onClick={() => navigateToView('lessons')}
          className={`flex flex-col items-center justify-center h-full cursor-pointer ${
            view === 'lessons' ? 'text-[#C94A38]' : 'text-[#5E676E]'
          }`}
        >
          <Compass className="w-5 h-5" />
          <span className="text-[10px] font-semibold mt-0.5">المسار</span>
        </button>

        <button
          type="button"
          onClick={() => navigateToView('charts')}
          className={`flex flex-col items-center justify-center h-full cursor-pointer ${
            view === 'charts' || view === 'character-detail'
              ? 'text-[#C94A38]'
              : 'text-[#5E676E]'
          }`}
        >
          <Grid className="w-5 h-5" />
          <span className="text-[10px] font-semibold mt-0.5">الحروف</span>
        </button>

        <button
          type="button"
          onClick={() => navigateToView('writing')}
          className={`flex flex-col items-center justify-center h-full cursor-pointer ${
            view === 'writing' ? 'text-[#C94A38]' : 'text-[#5E676E]'
          }`}
        >
          <PenTool className="w-5 h-5" />
          <span className="text-[10px] font-semibold mt-0.5">الكتابة</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setQuizScope('all');
            navigateToView('quiz');
          }}
          className={`flex flex-col items-center justify-center h-full cursor-pointer ${
            view === 'quiz' ? 'text-[#C94A38]' : 'text-[#5E676E]'
          }`}
        >
          <Brain className="w-5 h-5" />
          <span className="text-[10px] font-semibold mt-0.5">اختبار</span>
        </button>

        <button
          type="button"
          onClick={() => navigateToView('dashboard')}
          className={`flex flex-col items-center justify-center h-full cursor-pointer ${
            view === 'dashboard' ? 'text-[#C94A38]' : 'text-[#5E676E]'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span className="text-[10px] font-semibold mt-0.5">التقدّم</span>
        </button>
      </nav>
    </div>
  );
}
