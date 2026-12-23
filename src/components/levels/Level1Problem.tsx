import { CSSProperties, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Map as MapIcon,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { ASSETS, LEVELS } from '../../data/levels';
import { CharacterMood } from '../../types/game';
import { sfx } from '../../utils/sound';
import {
  calculateStars,
  clearLevel1FoundClues,
  loadLevel1FoundClues,
  saveLevel1FoundClues,
} from '../../utils/storage';
import { ExplorerSprite } from '../CharacterAvatar';
import { LevelOutcome, LevelShell } from '../LevelShell';
import { StarRating } from '../StarRating';

interface LevelProps {
  soundEnabled: boolean;
  initialFoundClues?: string[];
  onFoundCluesChange?: (clues: string[]) => void;
  onComplete: (levelId: number, score: number, stars: 1 | 2 | 3) => void;
  onBackToMap: () => void;
  onNextLevel: () => void;
  onToggleSound: () => void;
}

interface Hotspot {
  id: string;
  x: number;
  y: number;
  label: string;
  badge: string;
  finding: string;
  explanation: string;
}

interface DiscoveryBurst {
  id: string;
  spotId: string;
  x: number;
  y: number;
  points: number;
}

const POINTS_PER_CLUE = 75;

const HOTSPOTS: Hotspot[] = [
  {
    id: 'books',
    x: 24,
    y: 48,
    label: 'სქელი წიგნები',
    badge: 'მასალის ფორმა',
    finding: 'მოსწავლეს უზარმაზარი ტექსტების წაკითხვა უწევს პრაქტიკისა და მაგალითების გარეშე.',
    explanation:
      'როცა სწავლა მხოლოდ გრძელი თეორიული ტექსტების კითხვას ეფუძნება, გონება მალე იღლება და მიღებული ინფორმაცია ადვილად ავიწყდება. ცოცხალი სავარჯიშოები და მცირე ნაბიჯები გაცილებით უკეთ მუშაობს.',
  },
  {
    id: 'student',
    x: 43,
    y: 50,
    label: 'მოსწავლის განწყობა',
    badge: 'მოტივაცია',
    finding: 'ის დაღლილია და ვერ ხედავს, როგორ დაეხმარება ეს ცოდნა რეალურ ცხოვრებაში.',
    explanation:
      'სახის გამომეტყველება გვაჩვენებს ინტერესის დაკარგვას. როცა მოსწავლეს არ აქვს მიზანი, ჯილდო ან თვალსაჩინო პროგრესი, სწავლა მოვალეობად იქცევა და მოტივაცია სწრაფად ეცემა.',
  },
  {
    id: 'window',
    x: 64,
    y: 26,
    label: 'გვიანი ღამე',
    badge: 'დრო და ენერგია',
    finding: 'მოსაწყენი მეთოდით სწავლას ზედმეტად დიდი დრო მიაქვს და ენერგიას ფიტავს.',
    explanation:
      'ფანჯრის მიღმა უკვე ღამეა, მაგრამ მოსწავლე ისევ მაგიდასთან ზის. არაეფექტური სწავლის პროცესი ართმევს მას დასვენებისა და ჰობის დროს, რაც საბოლოოდ გადაღლილობას იწვევს.',
  },
  {
    id: 'notes',
    x: 48,
    y: 66,
    label: 'გაბნეული ჩანაწერები',
    badge: 'სისტემა და უკუკავშირი',
    finding: 'არ არსებობს მკაფიო ნაბიჯები, პროგრესის აღრიცხვა და მყისიერი უკუკავშირი.',
    explanation:
      'არეული ფურცლები მიუთითებს იმაზე, რომ მოსწავლე ვერ აკონტროლებს, რა იცის კარგად და რა სჭირდება განმეორება. სისტემური გეგმა და სწრაფი შეფასება სწავლას ბევრად გასაგებს ხდის.',
  },
];

const VALID_HOTSPOT_IDS = HOTSPOTS.map((spot) => spot.id);

const SPARK_VECTORS: Array<{ x: string; y: string; color: string }> = [
  { x: '0px', y: '-48px', color: '#F5B841' },
  { x: '34px', y: '-34px', color: '#4ADE80' },
  { x: '48px', y: '0px', color: '#FFF3C4' },
  { x: '34px', y: '34px', color: '#A78BFA' },
  { x: '0px', y: '48px', color: '#F5B841' },
  { x: '-34px', y: '34px', color: '#4ADE80' },
  { x: '-48px', y: '0px', color: '#FFF3C4' },
  { x: '-34px', y: '-34px', color: '#A78BFA' },
];

export function Level1Problem({
  soundEnabled,
  initialFoundClues,
  onFoundCluesChange,
  onComplete,
  onBackToMap,
  onNextLevel,
  onToggleSound,
}: LevelProps) {
  const level = LEVELS[0];
  const totalClues = HOTSPOTS.length;
  const maxPossibleScore = totalClues * POINTS_PER_CLUE;

  const isManagedClues = Array.isArray(initialFoundClues) && Boolean(onFoundCluesChange);
  const initialFound = isManagedClues
    ? Array.from(new Set(initialFoundClues.filter((id) => VALID_HOTSPOT_IDS.includes(id))))
    : loadLevel1FoundClues(VALID_HOTSPOT_IDS);
  const initiallyComplete = initialFound.length === totalClues;

  const [foundIds, setFoundIds] = useState<string[]>(initialFound);
  const [activeNote, setActiveNote] = useState<Hotspot | null>(() => {
    if (initialFound.length === 0) return null;
    const lastId = initialFound[initialFound.length - 1];
    return HOTSPOTS.find((spot) => spot.id === lastId) ?? null;
  });
  const [bursts, setBursts] = useState<DiscoveryBurst[]>([]);
  const [celebratingCardId, setCelebratingCardId] = useState<string | null>(null);
  const [duplicateNoticeId, setDuplicateNoticeId] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [mood, setMood] = useState<CharacterMood>(initiallyComplete ? 'excited' : initialFound.length > 0 ? 'happy' : 'thinking');
  const [showVictoryModal, setShowVictoryModal] = useState(initiallyComplete);
  const [outcome, setOutcome] = useState<LevelOutcome | null>(() =>
    initiallyComplete
      ? {
          status: 'success',
          score: maxPossibleScore,
          stars: calculateStars(maxPossibleScore, level.maxScore),
          title: 'ყველა მინიშნება აღმოჩენილია!',
          message:
            'ტრადიციული სწავლა მოსაწყენია, აკლია პრაქტიკა, მოტივაცია და მყისიერი უკუკავშირი. ახლა მეორე ლეველი გახსნილია!',
        }
      : null
  );

  // Synchronous guards to guarantee zero duplicate scoring even on rapid taps
  const foundIdsRef = useRef<Set<string>>(new Set(initialFound));
  const completedRef = useRef<boolean>(initiallyComplete);
  const timersRef = useRef<number[]>([]);

  const scheduleTimer = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  // Ensure previously completed localStorage state keeps Level 2 unlocked without redundant cloud writes
  useEffect(() => {
    if (initiallyComplete && !isManagedClues) {
      const stars = calculateStars(maxPossibleScore, level.maxScore);
      onComplete(level.id, maxPossibleScore, stars);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const score = foundIds.length * POINTS_PER_CLUE;
  const progressPercent = Math.round((foundIds.length / totalClues) * 100);
  const allFound = foundIds.length === totalClues;

  const triggerVictory = (finalScore: number) => {
    if (completedRef.current) return;
    completedRef.current = true;

    const stars = calculateStars(finalScore, level.maxScore);
    setMood('excited');
    sfx.levelComplete(soundEnabled);

    // Immediately persist completion & unlock Level 2 in App state + localStorage
    onComplete(level.id, finalScore, stars);

    const victoryOutcome: LevelOutcome = {
      status: 'success',
      score: finalScore,
      stars,
      title: 'ყველა მინიშნება აღმოჩენილია!',
      message:
        'ტრადიციული სწავლა მოსაწყენია, აკლია პრაქტიკა, მოტივაცია და მყისიერი უკუკავშირი. ახლა მეორე ლეველი გახსნილია!',
    };

    scheduleTimer(() => {
      setOutcome(victoryOutcome);
      setShowVictoryModal(true);
    }, 700);
  };

  const handleSpotClick = (spot: Hotspot) => {
    setActiveNote(spot);

    // Already discovered: show explanation again, never award points twice
    if (foundIdsRef.current.has(spot.id)) {
      sfx.click(soundEnabled);
      setDuplicateNoticeId(spot.id);
      scheduleTimer(() => {
        setDuplicateNoticeId((curr) => (curr === spot.id ? null : curr));
      }, 1500);
      return;
    }

    // Record immediately in synchronous ref and persist to active store (Firestore or localStorage)
    foundIdsRef.current.add(spot.id);
    const nextIds = Array.from(foundIdsRef.current);
    if (isManagedClues && onFoundCluesChange) {
      onFoundCluesChange(nextIds);
    } else {
      saveLevel1FoundClues(nextIds);
    }
    setFoundIds(nextIds);
    setDuplicateNoticeId(null);

    // Launch discovery animation burst
    const burstKey = `${spot.id}-${Date.now()}`;
    setBursts((prev) => [
      ...prev,
      { id: burstKey, spotId: spot.id, x: spot.x, y: spot.y, points: POINTS_PER_CLUE },
    ]);
    setCelebratingCardId(spot.id);
    scheduleTimer(() => {
      setBursts((prev) => prev.filter((item) => item.id !== burstKey));
    }, 1250);
    scheduleTimer(() => {
      setCelebratingCardId((curr) => (curr === spot.id ? null : curr));
    }, 700);

    if (nextIds.length === totalClues) {
      triggerVictory(nextIds.length * POINTS_PER_CLUE);
    } else {
      sfx.clue(soundEnabled);
      setMood('happy');
    }
  };

  const handleRetry = () => {
    sfx.click(soundEnabled);
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    foundIdsRef.current.clear();
    completedRef.current = false;
    if (isManagedClues && onFoundCluesChange) {
      onFoundCluesChange([]);
    } else {
      clearLevel1FoundClues();
    }
    setFoundIds([]);
    setActiveNote(null);
    setBursts([]);
    setCelebratingCardId(null);
    setDuplicateNoticeId(null);
    setMood('thinking');
    setOutcome(null);
    setShowVictoryModal(false);
  };

  const guideText = allFound
    ? 'ყოჩაღ! ოთხივე მინიშნება იპოვე და 300 ქულა დააგროვე. მეორე ლეველი უკვე გახსნილია!'
    : foundIds.length === 0
    ? `დააჭირე ოთახში მანათობელ წერტილებს და იპოვე ${totalClues} მინიშნება. თითოეული +${POINTS_PER_CLUE} ქულას მოგიტანს!`
    : `შესანიშნავია! უკვე იპოვე ${foundIds.length} მინიშნება — დარჩენილია კიდევ ${totalClues - foundIds.length}.`;

  return (
    <LevelShell
      level={level}
      currentScore={score}
      mood={mood}
      guideText={guideText}
      outcome={outcome}
      soundEnabled={soundEnabled}
      onBackToMap={onBackToMap}
      onToggleSound={onToggleSound}
      onRetry={handleRetry}
      onNextLevel={onNextLevel}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Interactive Room Scene */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden border border-[#7C5CFF]/30 bg-[#121833] shadow-xl">
            {!imgFailed ? (
              <img
                src={ASSETS.studentProblem}
                alt="ინტერაქტიული სცენა — მოსწავლე ღამით წიგნებს შორის"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="absolute inset-0 w-full h-full object-cover select-none"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#1C2147] to-[#0D1126] flex items-center justify-center">
                <Search className="w-12 h-12 text-[#8A6CFF]" />
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-[#090D1F]/80 via-transparent to-[#090D1F]/15 pointer-events-none" />

            {/* Top floating mini progress bar inside scene */}
            <div className="absolute top-3 left-3 right-3 flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-[#090D1F]/80 backdrop-blur-sm border border-white/12 pointer-events-none z-10">
              <Sparkles className="w-4 h-4 text-[#F5B841] shrink-0" />
              <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#F5B841] to-[#22C55E] transition-all duration-500 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className="text-xs font-bold text-[#F4F2FF] tabular-nums whitespace-nowrap">
                {foundIds.length} / {totalClues}
              </span>
            </div>

            {/* Celebration Burst Animations */}
            {bursts.map((burst) => (
              <div
                key={burst.id}
                aria-hidden="true"
                style={{ left: `${burst.x}%`, top: `${burst.y}%` }}
                className="absolute pointer-events-none z-20"
              >
                {/* Expanding golden-emerald ripple */}
                <span className="absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full border-2 border-[#4ADE80] animate-burst-ring" />
                <span
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#F5B841]/40 animate-burst-ring"
                  style={{ animationDelay: '70ms' }}
                />

                {/* Radial sparkle particles */}
                {SPARK_VECTORS.map((vec, i) => (
                  <span
                    key={i}
                    className="absolute w-2.5 h-2.5 rounded-full animate-spark-fly shadow-md"
                    style={
                      {
                        backgroundColor: vec.color,
                        '--sx': vec.x,
                        '--sy': vec.y,
                      } as CSSProperties
                    }
                  />
                ))}

                {/* Floating +75 score badge */}
                <span className="absolute left-0 -top-2 px-2.5 py-1 rounded-full bg-[#22C55E] text-[#072112] font-bold text-xs sm:text-sm whitespace-nowrap shadow-lg shadow-[#22C55E]/40 animate-score-float tabular-nums">
                  +{burst.points} ქ.
                </span>
              </div>
            ))}

            {/* Interactive Hotspots */}
            {HOTSPOTS.map((spot, idx) => {
              const found = foundIds.includes(spot.id);
              const isSelected = activeNote?.id === spot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => handleSpotClick(spot)}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  aria-label={`მინიშნება ${idx + 1}: ${spot.label}${found ? ' (უკვე ნაპოვნია)' : ''}`}
                  className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#F5B841]/70 rounded-full z-10"
                >
                  {!found && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-[#F5B841]/60 animate-active-ring pointer-events-none"
                    />
                  )}
                  <span
                    className={`relative w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-200 hover:scale-110 active:scale-95 shadow-lg ${
                      found
                        ? `bg-[#22C55E] text-[#072112] ${isSelected ? 'ring-4 ring-white' : 'ring-2 ring-white/90'}`
                        : 'bg-[#F5B841] text-[#11152B] ring-3 ring-[#FFF3C4]/80'
                    }`}
                  >
                    {found ? (
                      <Check className="w-5 h-5 stroke-[2.8]" />
                    ) : (
                      <Search className="w-4 h-4" />
                    )}
                  </span>
                </button>
              );
            })}

            {/* Scene bottom explanation card */}
            <div className="absolute bottom-3 left-3 right-3 rounded-2xl bg-[#090D1F]/92 backdrop-blur-sm border border-white/15 px-4 py-3 z-10">
              {activeNote ? (
                <div key={activeNote.id} className="animate-pop-in">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#F5B841]">
                      {activeNote.label}
                      <span className="text-[#8D97BF] font-normal"> · {activeNote.badge}</span>
                    </p>
                    <span className="text-[11px] font-bold text-[#4ADE80] tabular-nums shrink-0">
                      {duplicateNoticeId === activeNote.id
                        ? 'უკვე ჩათვლილია'
                        : `+${POINTS_PER_CLUE} ქ.`}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#F4F2FF] mt-1 leading-snug">
                    {activeNote.finding}
                  </p>
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-[#D6DCFA]">
                  დააჭირე მანათობელ ლუპას სურათზე და აღმოაჩინე, რა უშლის ხელს მოსწავლეს სწავლაში.
                </p>
              )}
            </div>
          </div>

          {/* Progress summary row */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#B8C0E0] px-1 tabular-nums">
            <span>
              ნაპოვნი მინიშნებები:{' '}
              <strong className="text-[#F4F2FF]">
                {foundIds.length} / {totalClues}
              </strong>
            </span>
            <span>
              ქულა თითოეულზე: <strong className="text-[#F5B841]">+{POINTS_PER_CLUE} ქ.</strong>
            </span>
          </div>
        </div>

        {/* Discovery Cards & Unique Georgian Explanations */}
        <div className="lg:col-span-5 rounded-3xl bg-[#121833] border border-white/10 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#F4F2FF] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#A78BFA]" />
                <span>ნაპოვნი მინიშნებები</span>
              </h2>
              <span className="text-xs font-bold text-[#F5B841] bg-[#1A2247] px-2.5 py-1 rounded-lg tabular-nums">
                {score} / {maxPossibleScore} ქ.
              </span>
            </div>

            <p className="mt-1.5 text-xs text-[#9BA5CC] leading-relaxed">
              თითოეული მინიშნება უნიკალურ ახსნას გიჩვენებს და ქულებს მხოლოდ ერთხელ გმატებს.
            </p>

            <div className="mt-4 space-y-2.5">
              {HOTSPOTS.map((spot) => {
                const found = foundIds.includes(spot.id);
                const isActive = activeNote?.id === spot.id;
                const isCelebrating = celebratingCardId === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => handleSpotClick(spot)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      isCelebrating ? 'animate-card-celebrate' : ''
                    } ${
                      found
                        ? isActive
                          ? 'bg-[#133229] border-[#4ADE80] text-[#E6F9EE]'
                          : 'bg-[#172838] border-[#22C55E]/40 text-[#E6F9EE] hover:border-[#4ADE80]/70'
                        : 'bg-[#0D1229] border-white/8 text-[#9BA5CC] hover:border-[#F5B841]/60 hover:bg-[#141B3B]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                      <span className="flex items-center gap-2 min-w-0">
                        {found ? (
                          <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
                        ) : (
                          <Search className="w-3.5 h-3.5 text-[#F5B841] shrink-0" />
                        )}
                        <span className="truncate">{spot.label}</span>
                      </span>
                      <span
                        className={`tabular-nums shrink-0 ${
                          found ? 'text-[#4ADE80]' : 'text-[#8D97BF]'
                        }`}
                      >
                        {found ? `+${POINTS_PER_CLUE} ქ.` : 'იპოვე სცენაზე'}
                      </span>
                    </div>

                    {found && (
                      <p className="text-xs text-[#C8E9D7] mt-1.5 leading-relaxed">
                        {spot.explanation}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Persistent Next Level Action if completed */}
          {allFound ? (
            <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={onNextLevel}
                className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#F5B841] hover:bg-[#FFC759] text-[#11152B] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>შემდეგი ლეველი</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowVictoryModal(true)}
                className="min-h-[46px] px-4 rounded-xl bg-white/10 hover:bg-white/15 text-[#F4F2FF] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Trophy className="w-4 h-4 text-[#F5B841]" />
                <span>შედეგი</span>
              </button>
            </div>
          ) : (
            <div className="pt-3 border-t border-white/10">
              <div className="flex items-center justify-between text-xs text-[#9BA5CC] mb-1.5 tabular-nums">
                <span>პროგრესი</span>
                <span className="text-[#F4F2FF] font-semibold">{progressPercent}%</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#0D1229] overflow-hidden border border-white/5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#F5B841] to-[#22C55E] transition-all duration-500 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Victory Screen Modal after finding all 4 clues */}
      {showVictoryModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050814]/85 backdrop-blur-sm overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="level1-victory-title"
        >
          <div className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl bg-[#121833] border border-[#F5B841]/45 shadow-2xl p-6 sm:p-8 animate-pop-in my-auto">
            <button
              type="button"
              onClick={() => setShowVictoryModal(false)}
              aria-label="ფანჯრის დახურვა"
              className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 text-[#C7D0F0] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-[#F5B841]/25 blur-xl animate-lantern-glow"
                />
                <ExplorerSprite mood="excited" size={104} className="relative" />
              </div>

              <div className="mt-2">
                <StarRating stars={3} size="lg" />
              </div>

              <p className="mt-3 text-xs sm:text-sm font-semibold text-[#4ADE80]">
                ლეველი 1 დასრულებულია · ლეველი 2 გახსნილია!
              </p>

              <h2
                id="level1-victory-title"
                className="mt-1 text-2xl sm:text-3xl font-bold text-[#F4F2FF]"
              >
                გილოცავ! მისია შესრულებულია
              </h2>

              <p className="mt-2 text-sm text-[#C7D0F0] leading-relaxed">
                შენ აღმოაჩინე მოსწავლის მთავარი პრობლემა: ტრადიციული სწავლა მოსაწყენია, აკლია პრაქტიკა, მოტივაცია და მყისიერი უკუკავშირი.
              </p>

              {/* Earned Score Summary */}
              <div className="mt-5 grid grid-cols-2 gap-3 w-full">
                <div className="p-4 rounded-2xl bg-[#0C1126] border border-[#F5B841]/30">
                  <p className="text-xs text-[#9BA5CC]">მიღებული ქულები</p>
                  <p className="text-2xl sm:text-3xl font-bold text-[#F5B841] tabular-nums mt-0.5">
                    {score}
                    <span className="text-sm font-medium text-[#8D97BF]"> / {maxPossibleScore}</span>
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-[#0C1126] border border-[#22C55E]/30">
                  <p className="text-xs text-[#9BA5CC]">ნაპოვნი მინიშნება</p>
                  <p className="text-2xl sm:text-3xl font-bold text-[#4ADE80] tabular-nums mt-0.5">
                    {foundIds.length} / {totalClues}
                  </p>
                </div>
              </div>

              {/* Discovered Clues Checklist */}
              <div className="mt-5 w-full space-y-2 text-left">
                {HOTSPOTS.map((spot) => (
                  <div
                    key={spot.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#0D1229] border border-white/8 text-xs sm:text-sm"
                  >
                    <span className="flex items-center gap-2 text-[#E5E8FF] min-w-0">
                      <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
                      <span className="truncate font-medium">{spot.label}</span>
                    </span>
                    <span className="text-[#F5B841] font-bold tabular-nums shrink-0">
                      +{POINTS_PER_CLUE} ქ.
                    </span>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="mt-6 w-full flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={onNextLevel}
                  className="w-full min-h-[50px] px-5 rounded-xl bg-[#F5B841] hover:bg-[#FFC759] text-[#11152B] font-bold text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-lg shadow-[#F5B841]/20"
                >
                  <span>შემდეგი ლეველი</span>
                  <ArrowRight className="w-5 h-5" />
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="min-h-[46px] px-4 rounded-xl bg-[#1A2247] hover:bg-[#242F61] text-[#F4F2FF] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>ხელახლა თამაში</span>
                  </button>
                  <button
                    type="button"
                    onClick={onBackToMap}
                    className="min-h-[46px] px-4 rounded-xl bg-white/5 hover:bg-white/10 text-[#C7D0F0] font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <MapIcon className="w-4 h-4" />
                    <span>რუკაზე დაბრუნება</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </LevelShell>
  );
}
