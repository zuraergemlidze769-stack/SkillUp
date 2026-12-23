import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Lock,
  Play,
  RotateCcw,
  Trophy,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ASSETS, LEVELS } from '../data/levels';
import { LevelProgress, PlayerProfile } from '../types/game';
import {
  getCompletedCount,
  getRankTitle,
  getTotalScore,
  getTotalStars,
} from '../utils/storage';
import { BrandMark } from './BrandMark';
import { ExplorerSprite } from './CharacterAvatar';
import { StarRating } from './StarRating';

interface LevelMapProps {
  profile: PlayerProfile | null;
  unlockedLevel: number;
  levelProgress: Record<number, LevelProgress>;
  selectedLevelId: number;
  soundEnabled: boolean;
  onSelectLevel: (id: number) => void;
  onPlayLevel: (id: number) => void;
  onBackHome: () => void;
  onOpenProfile: () => void;
  onToggleSound: () => void;
  onOpenReset: () => void;
  onOpenVictory: () => void;
}

export function LevelMap({
  profile,
  unlockedLevel,
  levelProgress,
  selectedLevelId,
  soundEnabled,
  onSelectLevel,
  onPlayLevel,
  onBackHome,
  onOpenProfile,
  onToggleSound,
  onOpenReset,
  onOpenVictory,
}: LevelMapProps) {
  const [mapImgFailed, setMapImgFailed] = useState(false);
  const [hopping, setHopping] = useState(false);

  const selectedLevel = LEVELS.find((l) => l.id === selectedLevelId) ?? LEVELS[0];
  const selectedProgress = levelProgress[selectedLevel.id];
  const isSelectedUnlocked = selectedLevel.id <= unlockedLevel;

  const totalScore = getTotalScore(levelProgress);
  const totalStars = getTotalStars(levelProgress);
  const completedCount = getCompletedCount(levelProgress);
  const allCompleted = completedCount === LEVELS.length;

  const handleSelect = (id: number) => {
    if (id !== selectedLevelId) {
      onSelectLevel(id);
      setHopping(true);
      window.setTimeout(() => setHopping(false), 450);
    }
  };

  // Build SVG path polyline connecting all 7 islands
  const pathPoints = LEVELS.map((lvl) => `${lvl.mapX},${lvl.mapY}`).join(' ');

  return (
    <div className="min-h-screen bg-[#090D1F] text-[#F4F2FF] flex flex-col">
      {/* Compact Game HUD Header */}
      <header className="sticky top-0 z-30 bg-[#090D1F]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackHome}
              aria-label="მთავარ გვერდზე დაბრუნება"
              className="min-h-[40px] px-3 rounded-xl bg-white/5 hover:bg-white/10 text-[#D6DCFA] inline-flex items-center gap-1.5 text-sm font-medium transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">მთავარი</span>
            </button>
            <div className="hidden md:block">
              <BrandMark size="sm" />
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5 text-xs sm:text-sm tabular-nums">
            <div className="flex items-center gap-1.5 text-[#F5B841] font-semibold">
              <Trophy className="w-4 h-4" />
              <span>{totalScore}</span>
              <span className="hidden sm:inline text-[#A9B2D6] font-normal">ქულა</span>
            </div>
            <span className="hidden sm:inline text-[#4E5782]" aria-hidden="true">·</span>
            <span className="hidden sm:inline text-[#D6DCFA]">
              {completedCount}/7 ლეველი
            </span>
            <span className="hidden lg:inline text-[#4E5782]" aria-hidden="true">·</span>
            <span className="hidden lg:inline text-[#F5B841]">
              {totalStars}/21 ★
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenProfile}
              aria-label="პროფილის გახსნა"
              title="პროფილი"
              className="min-h-[40px] px-3 rounded-xl bg-[#1A2247] hover:bg-[#242F61] text-[#E5E8FF] text-xs sm:text-sm font-medium transition-colors cursor-pointer max-w-[145px] inline-flex items-center gap-1.5"
            >
              <User className="w-3.5 h-3.5 text-[#A78BFA] shrink-0" />
              <span className="truncate">{profile ? profile.name : 'სტუმარი'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'ხმის გამორთვა' : 'ხმის ჩართვა'}
              className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-[#D6DCFA] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-[#8D97BF]" />}
            </button>
            <button
              type="button"
              onClick={onOpenReset}
              aria-label="თამაშის თავიდან დაწყება"
              title="თავიდან დაწყება"
              className="w-10 h-10 rounded-xl bg-white/5 hover:bg-[#DC4C64]/20 text-[#D6DCFA] hover:text-[#FDA4AF] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Map Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#F4F2FF]">
              ლეველების რუკა
            </h1>
            <p className="text-sm text-[#A9B2D6] mt-1">
              {getRankTitle(totalScore)} · აირჩიე კუნძული და გააგრძელე თავგადასავალი
            </p>
          </div>

          {allCompleted && (
            <button
              type="button"
              onClick={onOpenVictory}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#F5B841] hover:bg-[#FFC759] text-[#11152B] text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer self-start sm:self-auto"
            >
              <Trophy className="w-4 h-4" />
              <span>ფინალური შედეგი</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Illustrated Archipelago Map */}
          <div className="lg:col-span-8">
            <div className="relative w-full aspect-[16/9] rounded-3xl overflow-hidden border border-[#7C5CFF]/30 bg-[#0D1635] shadow-2xl shadow-black/50">
              {!mapImgFailed ? (
                <img
                  src={ASSETS.levelMapBg}
                  alt="SkillUp 7-კუნძულიანი სათავგადასავლო რუკა"
                  referrerPolicy="no-referrer"
                  onError={() => setMapImgFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#13204F] via-[#1B1745] to-[#0B122C]" />
              )}

              {/* Subtle twilight vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#090D1F]/55 via-transparent to-[#090D1F]/25 pointer-events-none" />

              {/* SVG dashed trail connecting islands */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                <polyline
                  points={pathPoints}
                  fill="none"
                  stroke="#090D1F"
                  strokeWidth="1.2"
                  strokeDasharray="2 2"
                  opacity="0.6"
                />
                <polyline
                  points={pathPoints}
                  fill="none"
                  stroke="#F5B841"
                  strokeWidth="0.55"
                  strokeDasharray="1.8 1.8"
                  opacity="0.85"
                />
              </svg>

              {/* Clickable Island Nodes */}
              {LEVELS.map((lvl) => {
                const prog = levelProgress[lvl.id];
                const isUnlocked = lvl.id <= unlockedLevel;
                const isCompleted = prog?.completed;
                const isSelected = lvl.id === selectedLevel.id;

                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => handleSelect(lvl.id)}
                    aria-label={`ლეველი ${lvl.id}: ${lvl.title}${!isUnlocked ? ' (ჩაკეტილია)' : isCompleted ? ' (დასრულებულია)' : ''}`}
                    style={{
                      left: `${lvl.mapX}%`,
                      top: `${lvl.mapY}%`,
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group focus-visible:outline-none cursor-pointer z-10"
                  >
                    {/* Active pulsing ring only on unlocked active/selected node */}
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-[#F5B841]/45 animate-active-ring pointer-events-none"
                      />
                    )}

                    <span
                      className={`relative w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-bold text-sm sm:text-base transition-transform duration-200 tabular-nums shadow-lg ${
                        isSelected
                          ? 'scale-115 bg-[#F5B841] text-[#11152B] ring-4 ring-white/80'
                          : isCompleted
                          ? 'bg-[#22C55E] text-[#081F12] ring-2 ring-[#86EFAC] group-hover:scale-110'
                          : isUnlocked
                          ? 'bg-[#6D4AFF] text-white ring-2 ring-[#C4B5FD] group-hover:scale-110'
                          : 'bg-[#192042]/95 text-[#7F8AB5] ring-2 ring-[#35406E] group-hover:scale-105'
                      }`}
                    >
                      {!isUnlocked ? (
                        <Lock className="w-4 h-4 sm:w-5 sm:h-5" />
                      ) : isCompleted && !isSelected ? (
                        <Check className="w-5 h-5 stroke-[2.8]" />
                      ) : (
                        lvl.id
                      )}
                    </span>

                    {/* Node Label */}
                    <span
                      className={`hidden sm:block mt-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold whitespace-nowrap shadow-md transition-colors ${
                        isSelected
                          ? 'bg-[#090D1F]/95 text-[#F5B841] border border-[#F5B841]/40'
                          : 'bg-[#090D1F]/85 text-[#F4F2FF] border border-white/15'
                      }`}
                    >
                      {lvl.shortTitle}
                    </span>
                  </button>
                );
              })}

              {/* Animated Explorer Character Standing Near Selected Node */}
              <div
                aria-hidden="true"
                style={{
                  left: `${selectedLevel.mapX}%`,
                  top: `${selectedLevel.mapY}%`,
                }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-[128%] z-20 transition-all duration-500 ease-out"
              >
                <ExplorerSprite
                  size={56}
                  hopping={hopping}
                  mood={selectedProgress?.completed ? 'excited' : isSelectedUnlocked ? 'happy' : 'thinking'}
                  className="sm:w-[68px] sm:h-[68px] drop-shadow-[0_6px_12px_rgba(0,0,0,0.6)]"
                />
              </div>
            </div>

            {/* Horizontal / Responsive Quick Level Selector Strip */}
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
              {LEVELS.map((lvl) => {
                const prog = levelProgress[lvl.id];
                const isUnlocked = lvl.id <= unlockedLevel;
                const isSelected = lvl.id === selectedLevel.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => handleSelect(lvl.id)}
                    className={`min-h-[52px] px-2.5 py-2 rounded-xl border text-left transition-colors cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-[#1F2552] border-[#F5B841] text-white'
                        : prog?.completed
                        ? 'bg-[#121833] border-[#22C55E]/40 text-[#E5E8FF] hover:bg-[#18224A]'
                        : isUnlocked
                        ? 'bg-[#121833] border-white/10 text-[#DCE2FA] hover:border-[#7C5CFF]/50'
                        : 'bg-[#0E1329] border-white/5 text-[#6D78A6]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] tabular-nums">
                      <span className={isSelected ? 'text-[#F5B841] font-bold' : 'text-[#8D97BF]'}>
                        {lvl.id}
                      </span>
                      {!isUnlocked ? (
                        <Lock className="w-3 h-3" />
                      ) : prog?.completed ? (
                        <Check className="w-3 h-3 text-[#22C55E]" />
                      ) : null}
                    </div>
                    <span className="text-xs font-semibold truncate mt-0.5">{lvl.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Level Mission Panel */}
          <aside className="lg:col-span-4 rounded-3xl bg-[#121833] border border-[#7C5CFF]/25 p-6 flex flex-col justify-between shadow-xl">
            <div>
              <div className="flex items-center justify-between text-xs text-[#9BA5CC] tabular-nums mb-3">
                <span className="font-mono text-[#F5B841]">ლეველი 0{selectedLevel.id}</span>
                <span>{selectedLevel.locationName}</span>
              </div>

              <h2 className="text-2xl font-bold text-[#F4F2FF]">{selectedLevel.title}</h2>

              <p className="mt-3 text-sm text-[#C8D1F2] leading-relaxed">
                {selectedLevel.storyIntro}
              </p>

              <div className="mt-5 pt-5 border-t border-white/10">
                <p className="text-xs font-semibold text-[#A78BFA] mb-1.5">შენი მისია</p>
                <p className="text-sm text-[#F4F2FF] leading-relaxed">{selectedLevel.mission}</p>
              </div>

              <div className="mt-5 pt-5 border-t border-white/10 flex items-center justify-between">
                <div>
                  <p className="text-xs text-[#9BA5CC]">საუკეთესო ქულა</p>
                  <p className="text-xl font-bold text-[#F4F2FF] tabular-nums mt-0.5">
                    {selectedProgress?.bestScore ?? 0}
                    <span className="text-sm font-normal text-[#8D97BF]"> / {selectedLevel.maxScore}</span>
                  </p>
                </div>
                <StarRating stars={selectedProgress?.stars ?? 0} size="md" />
              </div>
            </div>

            <div className="mt-6">
              {isSelectedUnlocked ? (
                <button
                  type="button"
                  onClick={() => onPlayLevel(selectedLevel.id)}
                  className="w-full min-h-[50px] px-5 py-3 rounded-xl bg-[#F5B841] hover:bg-[#FFC759] text-[#11152B] font-bold text-base inline-flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5 cursor-pointer shadow-lg shadow-[#F5B841]/20"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>{selectedProgress?.completed ? 'თავიდან თამაში' : 'მისიის დაწყება'}</span>
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="w-full min-h-[50px] px-4 py-3 rounded-xl bg-[#1A2247] border border-white/10 text-[#9BA5CC] text-sm font-medium inline-flex items-center justify-center gap-2">
                    <Lock className="w-4 h-4" />
                    <span>ჯერ დაასრულე ლეველი {selectedLevel.id - 1}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelect(unlockedLevel)}
                    className="w-full min-h-[44px] rounded-xl bg-[#6D4AFF]/20 hover:bg-[#6D4AFF]/30 text-[#C4B5FD] text-sm font-semibold transition-colors cursor-pointer"
                  >
                    გადასვლა ლეველ {unlockedLevel}-ზე
                  </button>
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
