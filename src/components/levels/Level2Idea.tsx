import { useState } from 'react';
import { Check, Lightbulb, Sparkles, X } from 'lucide-react';
import { LEVELS } from '../../data/levels';
import { CharacterMood } from '../../types/game';
import { sfx } from '../../utils/sound';
import { calculateStars } from '../../utils/storage';
import { LevelOutcome, LevelShell } from '../LevelShell';

interface LevelProps {
  soundEnabled: boolean;
  onComplete: (levelId: number, score: number, stars: 1 | 2 | 3) => void;
  onBackToMap: () => void;
  onNextLevel: () => void;
  onToggleSound: () => void;
}

interface ClueTile {
  id: string;
  title: string;
  desc: string;
  isUseful: boolean;
}

const CLUE_TILES: ClueTile[] = [
  {
    id: 'quests',
    title: 'მოკლე მისიები',
    desc: 'დიდი თემის ნაცვლად — 5-წუთიანი საინტერესო ნაბიჯები.',
    isUseful: true,
  },
  {
    id: 'long-lecture',
    title: '3-საათიანი ლექცია',
    desc: 'უწყვეტი მონოლოგი კითხვებისა და ინტერაქციის გარეშე.',
    isUseful: false,
  },
  {
    id: 'gamify',
    title: 'ქულები და ვარსკვლავები',
    desc: 'ყოველი სწორი მოქმედება მყისიერ ჯილდოსა და პროგრესს იძლევა.',
    isUseful: true,
  },
  {
    id: 'character',
    title: 'მეგზური პერსონაჟი',
    desc: 'მეგობრული გმირი მოსწავლეს გზაზე რჩევებსა და მხარდაჭერას აძლევს.',
    isUseful: true,
  },
  {
    id: 'memorize',
    title: 'ტექსტის დაზეპირება',
    desc: 'სიტყვასიტყვით გამეორება პრაქტიკული აზრის გარეშე.',
    isUseful: false,
  },
  {
    id: 'feedback',
    title: 'მყისიერი უკუკავშირი',
    desc: 'შეცდომისას მოთამაშე მაშინვე იგებს, რა გააუმჯობესოს.',
    isUseful: true,
  },
];

const FORMULA_CHOICES = [
  { id: 'play', label: 'თამაშის მექანიკა', correct: true },
  { id: 'practice', label: 'პრაქტიკული მისიები', correct: true },
  { id: 'feedback', label: 'მყისიერი უკუკავშირი', correct: true },
  { id: 'boredom', label: 'მონოტონური კითხვა', correct: false },
  { id: 'silence', label: 'შედეგის დამალვა', correct: false },
];

export function Level2Idea({
  soundEnabled,
  onComplete,
  onBackToMap,
  onNextLevel,
  onToggleSound,
}: LevelProps) {
  const level = LEVELS[1];
  const [collected, setCollected] = useState<string[]>([]);
  const [trapsHit, setTrapsHit] = useState<string[]>([]);
  const [selectedFormula, setSelectedFormula] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [mood, setMood] = useState<CharacterMood>('thinking');
  const [notice, setNotice] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<LevelOutcome | null>(null);

  const usefulIds = CLUE_TILES.filter((c) => c.isUseful).map((c) => c.id);
  const readyForFormula = collected.length === usefulIds.length;

  const handleTileClick = (tile: ClueTile) => {
    if (outcome || collected.includes(tile.id) || trapsHit.includes(tile.id)) return;

    if (tile.isUseful) {
      sfx.clue(soundEnabled);
      const next = [...collected, tile.id];
      setCollected(next);
      setScore((prev) => prev + 40);
      setNotice(`შეგროვდა: ${tile.title} (+40 ქ.)`);
      setMood(next.length === usefulIds.length ? 'happy' : 'thinking');
    } else {
      sfx.wrong(soundEnabled);
      setTrapsHit((prev) => [...prev, tile.id]);
      setScore((prev) => Math.max(0, prev - 20));
      setNotice(`ეს მინიშნება პრობლემას ვერ გადაჭრის — სცადე სხვა! (-20 ქ.)`);
      setMood('sad');
    }
  };

  const toggleFormula = (id: string) => {
    if (outcome) return;
    sfx.click(soundEnabled);
    setSelectedFormula((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  };

  const checkFormula = () => {
    if (selectedFormula.length !== 3 || outcome) return;
    const correctCount = selectedFormula.filter(
      (id) => FORMULA_CHOICES.find((c) => c.id === id)?.correct
    ).length;

    if (correctCount === 3) {
      const finalScore = Math.min(level.maxScore, Math.max(170, score + 140));
      const stars = calculateStars(finalScore, level.maxScore);
      setScore(finalScore);
      setMood('excited');
      sfx.levelComplete(soundEnabled);
      onComplete(level.id, finalScore, stars);
      setOutcome({
        status: 'success',
        score: finalScore,
        stars,
        title: 'SkillUp-ის იდეა დაიბადა!',
        message: 'სამივე სწორი ელემენტი გააერთიანე: თამაში, პრაქტიკა და მყისიერი უკუკავშირი სწავლას სათავგადასავლო გამოცდილებად აქცევს.',
      });
    } else {
      setMood('sad');
      sfx.wrong(soundEnabled);
      setOutcome({
        status: 'failure',
        score,
        stars: 0,
        title: 'ფორმულა არასრულია',
        message: `3-დან ${correctCount} სწორი ელემენტი აირჩიე. დატოვე მხოლოდ ის ნაწილები, რომლებიც მოთამაშეს რეალურ მოტივაციას აძლევს.`,
      });
    }
  };

  const handleRetry = () => {
    sfx.click(soundEnabled);
    setCollected([]);
    setTrapsHit([]);
    setSelectedFormula([]);
    setScore(0);
    setNotice(null);
    setMood('thinking');
    setOutcome(null);
  };

  const guideText = outcome
    ? outcome.status === 'success'
      ? 'ბრავო! ახლა უკვე ზუსტი იდეა გვაქვს და დროა პროდუქტის შექმნაზე გადავიდეთ.'
      : 'კარგი მცდელობა იყო! თავიდან გადავხედოთ ინსაითებს და ავაწყოთ ძლიერი ფორმულა.'
    : !readyForFormula
    ? `იპოვე 4 სასარგებლო მინიშნება მოედანზე (${collected.length}/4). მოერიდე ხაფანგებს!`
    : 'შესანიშნავია! ახლა აირჩიე 3 მთავარი ელემენტი და შექმენი SkillUp-ის ფორმულა.';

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
        {/* Step 1: Collect 4 clue tiles */}
        <section className="rounded-3xl bg-[#121833] border border-white/10 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-lg font-bold text-[#F4F2FF] inline-flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-[#F5B841]" />
              <span>ნაბიჯი 1 · შეაგროვე 4 მინიშნება</span>
            </h2>
            <span className="text-sm text-[#A78BFA] font-semibold tabular-nums">
              {collected.length} / {usefulIds.length} ნაპოვნია
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {CLUE_TILES.map((tile) => {
              const isCollected = collected.includes(tile.id);
              const isTrap = trapsHit.includes(tile.id);
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => handleTileClick(tile)}
                  disabled={Boolean(outcome) || isCollected || isTrap}
                  className={`min-h-[116px] text-left p-4 rounded-2xl border transition-all cursor-pointer disabled:cursor-default ${
                    isCollected
                      ? 'bg-[#123027] border-[#22C55E]/60 text-[#E6F9EE]'
                      : isTrap
                      ? 'bg-[#2E1524] border-[#F43F5E]/50 text-[#FDA4AF] animate-shake-soft'
                      : 'bg-[#0C1126] hover:bg-[#192247] border-white/12 hover:border-[#F5B841]/60 text-[#F4F2FF]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-bold text-sm">{tile.title}</span>
                    {isCollected && <Check className="w-4 h-4 text-[#4ADE80] shrink-0" />}
                    {isTrap && <X className="w-4 h-4 text-[#FB7185] shrink-0" />}
                  </div>
                  <p className="text-xs leading-relaxed text-[#B8C0E0]">{tile.desc}</p>
                </button>
              );
            })}
          </div>

          {notice && (
            <p className="mt-4 text-sm text-[#E5E8FF] bg-[#1A2247] rounded-xl px-4 py-2.5">
              {notice}
            </p>
          )}
        </section>

        {/* Step 2: Formula Builder */}
        {readyForFormula && (
          <section className="rounded-3xl bg-[#121833] border border-[#8A6CFF]/40 p-5 sm:p-6 animate-pop-in">
            <h2 className="text-lg font-bold text-[#F4F2FF] inline-flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-[#F5B841]" />
              <span>ნაბიჯი 2 · ააწყვე SkillUp-ის ფორმულა</span>
            </h2>
            <p className="text-sm text-[#B8C0E0] mb-4">
              აირჩიე ზუსტად 3 ელემენტი ({selectedFormula.length}/3):
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
              {[0, 1, 2].map((slotIdx) => {
                const chosenId = selectedFormula[slotIdx];
                const chosen = FORMULA_CHOICES.find((c) => c.id === chosenId);
                return (
                  <div
                    key={slotIdx}
                    className={`min-h-[54px] rounded-2xl border flex items-center justify-center px-3 text-sm font-semibold ${
                      chosen
                        ? 'bg-[#2A1E5A] border-[#8A6CFF] text-white'
                        : 'bg-[#0B1024] border-dashed border-[#445083] text-[#7884B0]'
                    }`}
                  >
                    {chosen ? chosen.label : `ელემენტი ${slotIdx + 1}`}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2.5 mb-5">
              {FORMULA_CHOICES.map((choice) => {
                const active = selectedFormula.includes(choice.id);
                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={Boolean(outcome)}
                    onClick={() => toggleFormula(choice.id)}
                    className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#6D4AFF] border-[#A78BFA] text-white'
                        : 'bg-[#0D1229] border-white/15 text-[#DCE2FA] hover:border-[#8A6CFF]'
                    }`}
                  >
                    {choice.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={selectedFormula.length !== 3 || Boolean(outcome)}
              onClick={checkFormula}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#F5B841] hover:bg-[#FFC759] disabled:bg-[#3A4369] disabled:text-[#8D97BF] text-[#11152B] font-bold text-sm transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              ფორმულის შემოწმება
            </button>
          </section>
        )}
      </div>
    </LevelShell>
  );
}
