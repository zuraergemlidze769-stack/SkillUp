import { useMemo, useState } from 'react';
import { Award, Scale, Sparkles } from 'lucide-react';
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

interface BudgetCategory {
  key: 'product' | 'design' | 'marketing' | 'infra' | 'content';
  label: string;
  desc: string;
  color: string;
  idealMin: number;
  idealMax: number;
}

const TOTAL_GRANT = 50000;

const CATEGORIES: BudgetCategory[] = [
  {
    key: 'product',
    label: 'პროდუქტის განვითარება',
    desc: 'ინტერაქტიული ლეველები და თამაშის სისტემა',
    color: '#6D4AFF',
    idealMin: 15000,
    idealMax: 24000,
  },
  {
    key: 'design',
    label: 'დიზაინი და ანიმაცია',
    desc: 'პერსონაჟები, რუკები და ვიზუალური სამყარო',
    color: '#A78BFA',
    idealMin: 7000,
    idealMax: 13000,
  },
  {
    key: 'marketing',
    label: 'მარკეტინგი და სკოლები',
    desc: 'ახალგაზრდებისა და მასწავლებლების ჩართვა',
    color: '#F5B841',
    idealMin: 8000,
    idealMax: 15000,
  },
  {
    key: 'infra',
    label: 'სერვერები და უსაფრთხოება',
    desc: 'სწრაფი და სანდო მუშაობა ათასობით მომხმარებლისთვის',
    color: '#38BDF8',
    idealMin: 3000,
    idealMax: 8000,
  },
  {
    key: 'content',
    label: 'გუნდი და კონტენტი',
    desc: 'ქართული სასწავლო მასალა და მეთოდოლოგია',
    color: '#22C55E',
    idealMin: 4000,
    idealMax: 10000,
  },
];

type AllocationState = Record<BudgetCategory['key'], number>;

const DEFAULT_ALLOCATION: AllocationState = {
  product: 14000,
  design: 6000,
  marketing: 10000,
  infra: 4000,
  content: 6000,
};

export function Level7Grant({
  soundEnabled,
  onComplete,
  onBackToMap,
  onNextLevel,
  onToggleSound,
}: LevelProps) {
  const level = LEVELS[6];
  const [alloc, setAlloc] = useState<AllocationState>(DEFAULT_ALLOCATION);
  const [mood, setMood] = useState<CharacterMood>('happy');
  const [outcome, setOutcome] = useState<LevelOutcome | null>(null);

  const totalUsed = useMemo(
    () => Object.values(alloc).reduce((sum, val) => sum + val, 0),
    [alloc]
  );
  const remaining = TOTAL_GRANT - totalUsed;

  const updateCategory = (key: BudgetCategory['key'], value: number) => {
    if (outcome) return;
    setAlloc((prev) => ({ ...prev, [key]: value }));
  };

  const evaluateGrant = () => {
    if (outcome || remaining !== 0) return;

    let juryScore = 0;
    const weaknesses: string[] = [];

    for (const cat of CATEGORIES) {
      const val = alloc[cat.key];
      if (val >= cat.idealMin && val <= cat.idealMax) {
        juryScore += 60;
      } else if (val > 0 && Math.abs(val - (cat.idealMin + cat.idealMax) / 2) <= 7000) {
        juryScore += 42;
      } else {
        juryScore += 18;
        weaknesses.push(cat.label);
      }
    }

    const projectedUsers = Math.round(
      alloc.marketing * 0.14 + alloc.product * 0.06 + alloc.design * 0.04
    );

    const passed = juryScore >= 210 && alloc.product >= 10000 && alloc.infra >= 2000;

    if (passed) {
      const finalScore = Math.min(level.maxScore, juryScore);
      const stars = calculateStars(finalScore, level.maxScore);
      setMood('excited');
      sfx.levelComplete(soundEnabled);
      onComplete(level.id, finalScore, stars);
      setOutcome({
        status: 'success',
        score: finalScore,
        stars,
        title: 'გრანტი დამტკიცებულია!',
        message: `ჟიურიმ პროექტი მაღალი შეფასებით მოიწონა! მოსალოდნელია ~${projectedUsers.toLocaleString('en-US')} აქტიური ახალგაზრდა პირველ წელს.`,
      });
    } else {
      setMood('sad');
      sfx.wrong(soundEnabled);
      setOutcome({
        status: 'failure',
        score: juryScore,
        stars: 0,
        title: 'ბიუჯეტი დაუბალანსებელია',
        message:
          weaknesses.length > 0
            ? `ყურადღება მიაქციე ამ მიმართულებებს: ${weaknesses.slice(0, 2).join(', ')}. სტრატეგიულად გადაანაწილე 50,000 ₾ და თავიდან სცადე!`
            : 'ყველა კატეგორია საჭიროებს გონივრულ ბალანსს, განსაკუთრებით პროდუქტი და სერვერები.',
      });
    }
  };

  const handleRetry = () => {
    sfx.click(soundEnabled);
    setAlloc(DEFAULT_ALLOCATION);
    setMood('happy');
    setOutcome(null);
  };

  const guideText = outcome
    ? outcome.status === 'success'
      ? 'გილოცავ! ყველა 7 ლეველი დავამარცხეთ და SkillUp-მა გრანტი მოიპოვა!'
      : 'ჟიურის შენიშვნები გასაგებია! გადავანაწილოთ თანხა უფრო თანაბრად და ვცადოთ თავიდან.'
    : remaining === 0
    ? 'ყველა 50,000 ₾ განაწილებულია! დააჭირე „გრანტის დამტკიცება“.'
    : remaining > 0
    ? `კიდევ გასანაწილებელია ${remaining.toLocaleString('en-US')} ₾.`
    : `ბიუჯეტს გადააჭარბე ${Math.abs(remaining).toLocaleString('en-US')} ₾-ით — შეამცირე რომელიმე სლაიდერი.`;

  return (
    <LevelShell
      level={level}
      currentScore={outcome ? outcome.score : 0}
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
        {/* Stacked Grant Overview Bar */}
        <section className="rounded-3xl bg-[#121833] border border-[#7C5CFF]/30 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-bold text-[#F4F2FF] inline-flex items-center gap-2">
              <Award className="w-5 h-5 text-[#F5B841]" />
              <span>გრანტის ბიუჯეტი: 50,000 ₾</span>
            </h2>
            <span
              className={`text-sm font-bold font-mono tabular-nums ${
                remaining === 0
                  ? 'text-[#4ADE80]'
                  : remaining > 0
                  ? 'text-[#F5B841]'
                  : 'text-[#FB7185]'
              }`}
            >
              {remaining === 0
                ? 'ზუსტად 50,000 ₾'
                : remaining > 0
                ? `დარჩა: ${remaining.toLocaleString('en-US')} ₾`
                : `ზედმეტი: +${Math.abs(remaining).toLocaleString('en-US')} ₾`}
            </span>
          </div>

          <div className="h-5 w-full rounded-full bg-[#0B1024] overflow-hidden flex border border-white/10">
            {CATEGORIES.map((cat) => {
              const widthPct = (alloc[cat.key] / TOTAL_GRANT) * 100;
              return (
                <div
                  key={cat.key}
                  style={{ width: `${widthPct}%`, backgroundColor: cat.color }}
                  title={`${cat.label}: ${alloc[cat.key].toLocaleString('en-US')} ₾`}
                  className="h-full transition-all duration-200"
                />
              );
            })}
          </div>
        </section>

        {/* 5 Sliders */}
        <section className="rounded-3xl bg-[#121833] border border-white/10 p-5 sm:p-6 space-y-5">
          {CATEGORIES.map((cat) => {
            const val = alloc[cat.key];
            return (
              <div key={cat.key}>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor={`slider-${cat.key}`}
                    className="text-sm font-bold text-[#F4F2FF] inline-flex items-center gap-2"
                  >
                    <span
                      aria-hidden="true"
                      className="w-3 h-3 rounded-sm shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span>{cat.label}</span>
                  </label>
                  <span className="text-sm font-mono font-bold text-[#F4F2FF] tabular-nums">
                    {val.toLocaleString('en-US')} ₾
                    <span className="text-xs font-normal text-[#8D97BF] ml-1.5">
                      ({Math.round((val / TOTAL_GRANT) * 100)}%)
                    </span>
                  </span>
                </div>
                <p className="text-xs text-[#9BA5CC] mb-2">{cat.desc}</p>
                <input
                  id={`slider-${cat.key}`}
                  type="range"
                  min={0}
                  max={30000}
                  step={1000}
                  disabled={Boolean(outcome)}
                  value={val}
                  onChange={(e) => updateCategory(cat.key, Number(e.target.value))}
                  className="skillup-slider"
                />
              </div>
            );
          })}

          <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-[#9BA5CC] inline-flex items-center gap-2">
              <Scale className="w-4 h-4 text-[#A78BFA]" />
              <span>რჩევა: ძლიერი პროდუქტი და სკოლების ჩართულობა მთავარი პრიორიტეტია.</span>
            </div>

            <button
              type="button"
              disabled={remaining !== 0 || Boolean(outcome)}
              onClick={evaluateGrant}
              className="min-h-[50px] px-7 py-3 rounded-xl bg-[#F5B841] hover:bg-[#FFC759] disabled:bg-[#3A4369] disabled:text-[#8D97BF] text-[#11152B] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>გრანტის დამტკიცება</span>
            </button>
          </div>
        </section>
      </div>
    </LevelShell>
  );
}
