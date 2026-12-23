import { ReactNode } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Map as MapIcon,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CharacterMood, LevelDefinition } from '../types/game';
import { TOTAL_LEVELS } from '../utils/storage';
import { ExplorerSprite } from './CharacterAvatar';
import { StarRating } from './StarRating';

export interface LevelOutcome {
  status: 'success' | 'failure';
  score: number;
  stars: 0 | 1 | 2 | 3;
  title: string;
  message: string;
}

interface LevelShellProps {
  level: LevelDefinition;
  currentScore: number;
  mood: CharacterMood;
  guideText: string;
  outcome: LevelOutcome | null;
  soundEnabled: boolean;
  children: ReactNode;
  onBackToMap: () => void;
  onToggleSound: () => void;
  onRetry: () => void;
  onNextLevel: () => void;
}

export function LevelShell({
  level,
  currentScore,
  mood,
  guideText,
  outcome,
  soundEnabled,
  children,
  onBackToMap,
  onToggleSound,
  onRetry,
  onNextLevel,
}: LevelShellProps) {
  const isFinal = level.id === TOTAL_LEVELS;

  return (
    <div className="min-h-screen bg-[#090D1F] text-[#F4F2FF] flex flex-col">
      {/* Top Level HUD */}
      <header className="sticky top-0 z-30 bg-[#090D1F]/92 backdrop-blur-md border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToMap}
            className="min-h-[40px] px-3 rounded-xl bg-white/5 hover:bg-white/10 text-[#D6DCFA] inline-flex items-center gap-1.5 text-sm font-medium transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>რუკა</span>
          </button>

          <div className="text-center min-w-0">
            <p className="text-[11px] text-[#F5B841] font-mono tabular-nums">
              ლეველი {level.id} / {TOTAL_LEVELS}
            </p>
            <h1 className="text-sm sm:text-base font-bold text-[#F4F2FF] truncate">
              {level.title}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="px-3 py-1.5 rounded-xl bg-[#1A2247] text-[#F5B841] text-xs sm:text-sm font-bold tabular-nums whitespace-nowrap">
              {currentScore} ქ.
            </div>
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'ხმის გამორთვა' : 'ხმის ჩართვა'}
              className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-[#D6DCFA] flex items-center justify-center transition-colors cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-[#8D97BF]" />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-7 flex flex-col gap-5">
        {/* Nia Companion Guide & Mission Bar */}
        <section className="rounded-2xl bg-[#121833] border border-[#7C5CFF]/25 p-4 sm:p-5 flex items-center gap-4">
          <div className="shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-b from-[#231B54] to-[#0E142D] border border-[#7C5CFF]/30 flex items-center justify-center">
            <ExplorerSprite mood={mood} size={64} className="sm:w-[74px] sm:h-[74px]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#A78BFA] mb-1">
              მისია · {level.locationName}
            </p>
            <p className="text-sm sm:text-base text-[#F4F2FF] font-medium leading-snug">
              {guideText}
            </p>
          </div>
        </section>

        {/* Active Interactive Gameplay Stage */}
        <section className="flex-1">{children}</section>

        {/* Outcome Feedback Panel (Success or Failure) */}
        {outcome && (
          <section
            role="status"
            aria-live="polite"
            className={`rounded-3xl border p-6 sm:p-7 animate-pop-in shadow-2xl ${
              outcome.status === 'success'
                ? 'bg-[#10262A] border-[#22C55E]/50'
                : 'bg-[#2C1425] border-[#F43F5E]/50'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="flex items-start gap-4">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                    outcome.status === 'success'
                      ? 'bg-[#22C55E]/20 text-[#4ADE80]'
                      : 'bg-[#F43F5E]/20 text-[#FB7185]'
                  }`}
                >
                  {outcome.status === 'success' ? (
                    <CheckCircle2 className="w-7 h-7" />
                  ) : (
                    <AlertCircle className="w-7 h-7" />
                  )}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-xl sm:text-2xl font-bold text-[#F4F2FF]">
                      {outcome.title}
                    </h2>
                    {outcome.status === 'success' && <StarRating stars={outcome.stars} size="md" />}
                  </div>
                  <p className="mt-1.5 text-sm sm:text-base text-[#DCE4F8] leading-relaxed">
                    {outcome.message}
                  </p>
                  {outcome.status === 'success' && (
                    <p className="mt-3 text-sm text-[#B7EED1]">
                      <strong>მთავარი გაკვეთილი:</strong> {level.takeaway}
                    </p>
                  )}
                  <p className="mt-2 text-sm font-semibold text-[#F5B841] tabular-nums">
                    დაგროვილი ქულა: {outcome.score} / {level.maxScore}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0 min-w-[200px]">
                {outcome.status === 'success' && (
                  <button
                    type="button"
                    onClick={onNextLevel}
                    className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#F5B841] hover:bg-[#FFC759] text-[#11152B] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>{isFinal ? 'ფინალური შედეგი' : 'შემდეგი ლეველი'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={onRetry}
                  className={`min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                    outcome.status === 'failure'
                      ? 'bg-[#F5B841] hover:bg-[#FFC759] text-[#11152B]'
                      : 'bg-white/10 hover:bg-white/15 text-[#F4F2FF]'
                  }`}
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>ხელახლა ცდა</span>
                </button>

                <button
                  type="button"
                  onClick={onBackToMap}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-[#C7D0F0] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <MapIcon className="w-4 h-4" />
                  <span>რუკაზე დაბრუნება</span>
                </button>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
