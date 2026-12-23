import { useState } from 'react';
import { Heart, ShieldCheck, Zap } from 'lucide-react';
import { LEVELS } from '../../data/levels';
import { CharacterMood } from '../../types/game';
import { sfx } from '../../utils/sound';
import { calculateStars } from '../../utils/storage';
import { ExplorerSprite } from '../CharacterAvatar';
import { LevelOutcome, LevelShell } from '../LevelShell';

interface LevelProps {
  soundEnabled: boolean;
  onComplete: (levelId: number, score: number, stars: 1 | 2 | 3) => void;
  onBackToMap: () => void;
  onNextLevel: () => void;
  onToggleSound: () => void;
}

interface Obstacle {
  id: string;
  name: string;
  problem: string;
  correctToolId: string;
}

const TOOLS = [
  { id: 'quest', label: 'ინტერაქტიული ქვესტი', short: 'ქვესტი' },
  { id: 'visual', label: 'ვიზუალური სიმულაცია', short: 'სიმულაცია' },
  { id: 'timer', label: 'მოკლე გამოწვევა', short: 'გამოწვევა' },
  { id: 'checkpoint', label: 'ეტაპობრივი ჩექპოინტი', short: 'ჩექპოინტი' },
  { id: 'streak', label: 'ქულები და ყოველდღიური სტრიქი', short: 'XP და სტრიქი' },
];

const OBSTACLES: Obstacle[] = [
  {
    id: 'obs1',
    name: 'მოსაწყენი თეორია',
    problem: 'გრძელი ტექსტი მოსწავლეს ძილს ჰგვრის. რა ფუნქცია ჩავრთოთ?',
    correctToolId: 'quest',
  },
  {
    id: 'obs2',
    name: 'რთული ცნება',
    problem: 'აბსტრაქტული თემის გაგება ჭირს. რომელი ინსტრუმენტი დაეხმარება?',
    correctToolId: 'visual',
  },
  {
    id: 'obs3',
    name: 'ყურადღების გაფანტვა',
    problem: 'მოსწავლე ტელეფონში სქროლავს და კონცენტრაციას კარგავს.',
    correctToolId: 'timer',
  },
  {
    id: 'obs4',
    name: 'მასალის დავიწყება',
    problem: 'წინა კვირის ნასწავლი უკვე დავიწყებას ეძლევა.',
    correctToolId: 'checkpoint',
  },
  {
    id: 'obs5',
    name: 'მოტივაციის კლება',
    problem: 'ყოველდღე დაბრუნების მიზეზი აღარ ჩანს.',
    correctToolId: 'streak',
  },
];

export function Level3Product({
  soundEnabled,
  onComplete,
  onBackToMap,
  onNextLevel,
  onToggleSound,
}: LevelProps) {
  const level = LEVELS[2];
  const [stepIndex, setStepIndex] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [score, setScore] = useState(0);
  const [hopping, setHopping] = useState(false);
  const [shakeCard, setShakeCard] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [mood, setMood] = useState<CharacterMood>('happy');
  const [outcome, setOutcome] = useState<LevelOutcome | null>(null);

  const currentObstacle = OBSTACLES[stepIndex];
  const progressPercent = (stepIndex / OBSTACLES.length) * 100;

  const handleUseTool = (toolId: string) => {
    if (outcome || !currentObstacle) return;

    if (toolId === currentObstacle.correctToolId) {
      sfx.hop(soundEnabled);
      const nextScore = score + 60;
      const nextStep = stepIndex + 1;
      setScore(nextScore);
      setStepIndex(nextStep);
      setHopping(true);
      setMood('excited');
      setFeedback(`გადალახულია: ${currentObstacle.name}! (+60 ქ.)`);
      window.setTimeout(() => setHopping(false), 450);

      if (nextStep >= OBSTACLES.length) {
        const finalScore = Math.min(level.maxScore, Math.max(120, nextScore - (3 - hearts) * 30));
        const stars = calculateStars(finalScore, level.maxScore);
        setScore(finalScore);
        sfx.levelComplete(soundEnabled);
        onComplete(level.id, finalScore, stars);
        setOutcome({
          status: 'success',
          score: finalScore,
          stars,
          title: 'ხიდი წარმატებით გადაკვეთილია!',
          message: 'SkillUp-ის 5-ვე ფუნქცია ზუსტად გამოიყენე და ნიამ ყველა დაბრკოლება დაძლია.',
        });
      }
    } else {
      const nextHearts = hearts - 1;
      setHearts(nextHearts);
      setScore((prev) => Math.max(0, prev - 20));
      setShakeCard(true);
      setMood('sad');
      sfx.wrong(soundEnabled);
      setFeedback('ეს ფუნქცია ამ დაბრკოლებას არ უხდება — სცადე სხვა! (-1 ენერგია)');
      window.setTimeout(() => setShakeCard(false), 380);

      if (nextHearts <= 0) {
        setOutcome({
          status: 'failure',
          score,
          stars: 0,
          title: 'ენერგია ამოიწურა',
          message: 'ნიას დაბრკოლების გადასალახად სწორი SkillUp ინსტრუმენტის არჩევა სჭირდება. სცადე თავიდან!',
        });
      }
    }
  };

  const handleRetry = () => {
    sfx.click(soundEnabled);
    setStepIndex(0);
    setHearts(3);
    setScore(0);
    setFeedback(null);
    setMood('happy');
    setOutcome(null);
  };

  const guideText = outcome
    ? outcome.status === 'success'
      ? 'ვაშა! SkillUp-მა მართლა იმუშავა და ყველა დაბრკოლება დავძლიეთ!'
      : 'შეისვენე ერთი წამით და ხელახლა ვცადოთ — ახლა უკვე ვიცით, რომელი ფუნქცია სად მუშაობს!'
    : `დაბრკოლება ${stepIndex + 1}/5: „${currentObstacle?.name}“. აირჩიე სწორი SkillUp ინსტრუმენტი!`;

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
      <div className="space-y-5">
        {/* 2D Animated Adventure Bridge Stage */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#161F49] via-[#121737] to-[#0B0F26] border border-[#7C5CFF]/30 p-5 sm:p-7">
          <div className="flex items-center justify-between mb-6 text-sm">
            <span className="font-semibold text-[#D8D0FF] tabular-nums">
              გავლილი დაბრკოლებები: {stepIndex} / {OBSTACLES.length}
            </span>
            <div className="flex items-center gap-1.5" aria-label={`ენერგია: ${hearts} 3-დან`}>
              {[0, 1, 2].map((idx) => (
                <Heart
                  key={idx}
                  className={`w-5 h-5 transition-transform ${
                    idx < hearts ? 'text-[#FB7185] fill-[#FB7185]' : 'text-[#39436D]'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Bridge Track */}
          <div className="relative h-36 sm:h-44 flex items-end">
            {/* Background stars */}
            <span className="absolute top-3 left-[12%] w-1.5 h-1.5 rounded-full bg-[#F5B841] animate-twinkle" />
            <span className="absolute top-6 right-[20%] w-1.5 h-1.5 rounded-full bg-[#C4B5FD] animate-twinkle" />

            {/* Bridge deck */}
            <div className="relative w-full h-5 rounded-full bg-[#242D5C] border border-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#6D4AFF] to-[#F5B841] transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Obstacle markers along the bridge */}
            {OBSTACLES.map((obs, idx) => {
              const cleared = idx < stepIndex;
              const isCurrent = idx === stepIndex;
              const leftPct = 18 + idx * 17;
              return (
                <div
                  key={obs.id}
                  style={{ left: `${leftPct}%` }}
                  className="absolute bottom-5 -translate-x-1/2 flex flex-col items-center"
                >
                  <div
                    className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center border transition-all duration-300 ${
                      cleared
                        ? 'bg-[#22C55E]/20 border-[#22C55E] text-[#4ADE80] scale-90'
                        : isCurrent
                        ? 'bg-[#F5B841]/25 border-[#F5B841] text-[#F5B841] scale-110'
                        : 'bg-[#1D244B] border-white/15 text-[#7F8AB5]'
                    }`}
                  >
                    {cleared ? <ShieldCheck className="w-5 h-5" /> : <Zap className="w-4 h-4" />}
                  </div>
                </div>
              );
            })}

            {/* Nia Explorer Sprite moving across the bridge */}
            <div
              style={{ left: `${Math.min(92, 6 + stepIndex * 17)}%` }}
              className="absolute bottom-6 -translate-x-1/2 transition-all duration-500 ease-out z-10"
            >
              <ExplorerSprite mood={mood} size={76} hopping={hopping} />
            </div>
          </div>
        </section>

        {/* Current Obstacle & SkillUp Tool Deck */}
        {!outcome && currentObstacle && (
          <section
            className={`rounded-3xl bg-[#121833] border border-white/10 p-5 sm:p-6 ${
              shakeCard ? 'animate-shake-soft border-[#F43F5E]' : ''
            }`}
          >
            <p className="text-xs font-semibold text-[#F5B841] mb-1">
              დაბრკოლება {stepIndex + 1} / {OBSTACLES.length}
            </p>
            <h2 className="text-xl font-bold text-[#F4F2FF]">{currentObstacle.name}</h2>
            <p className="text-sm sm:text-base text-[#C7D0F0] mt-1.5">{currentObstacle.problem}</p>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {TOOLS.map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => handleUseTool(tool.id)}
                  className="min-h-[54px] px-4 py-3 rounded-2xl bg-[#0D1229] hover:bg-[#1E2754] border border-white/12 hover:border-[#F5B841] text-sm font-semibold text-[#F4F2FF] transition-colors cursor-pointer text-left"
                >
                  {tool.label}
                </button>
              ))}
            </div>

            {feedback && (
              <p className="mt-4 text-sm text-[#E5E8FF] bg-[#1A2247] rounded-xl px-4 py-2.5">
                {feedback}
              </p>
            )}
          </section>
        )}
      </div>
    </LevelShell>
  );
}
