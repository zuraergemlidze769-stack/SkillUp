import { useState } from 'react';
import { Check, Compass, X } from 'lucide-react';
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

interface Competitor {
  id: string;
  name: string;
  summary: string;
  traits: {
    fun: boolean;
    practice: boolean;
    georgian: boolean;
    adaptive: boolean;
  };
  gap: string;
}

const COMPETITORS: Competitor[] = [
  {
    id: 'video',
    name: 'ვიდეო-კურსები',
    summary: 'დიდი რაოდენობის გაკვეთილები ჩანაწერების სახით.',
    traits: { fun: false, practice: false, georgian: true, adaptive: false },
    gap: 'მოსწავლე უყურებს, მაგრამ თვითონ არ მოქმედებს და მალე ბეზრდება.',
  },
  {
    id: 'quiz',
    name: 'ტესტების საიტები',
    summary: 'მხოლოდ სწრაფი კითხვები და სტატიკური ქულები.',
    traits: { fun: false, practice: true, georgian: true, adaptive: false },
    gap: 'აკლია თავგადასავალი, პერსონაჟი და მოტივაციის ყოველდღიური სისტემა.',
  },
  {
    id: 'books',
    name: 'ქაღალდის სახელმძღვანელო',
    summary: 'კლასიკური აკადემიური მასალა დეტალური ახსნებით.',
    traits: { fun: false, practice: false, georgian: true, adaptive: false },
    gap: 'არ იძლევა მყისიერ უკუკავშირს და არ არის მორგებული ციფრულ თაობაზე.',
  },
];

const ADVANTAGE_OPTIONS = [
  {
    id: 'game-story',
    label: '2D სათავგადასავლო თამაში და პერსონაჟი',
    correct: true,
  },
  {
    id: 'interactive-ka',
    label: 'სრულად ქართული, პრაქტიკული მისიები',
    correct: true,
  },
  {
    id: 'instant-feedback',
    label: 'მყისიერი უკუკავშირი და პროგრესის შენახვა',
    correct: true,
  },
  {
    id: 'more-ads',
    label: 'უფრო მეტი რეკლამა და გრძელი ტექსტი',
    correct: false,
  },
  {
    id: 'harder-exams',
    label: 'მხოლოდ რთული გამოცდები დახმარების გარეშე',
    correct: false,
  },
  {
    id: 'no-mobile',
    label: 'მუშაობა მხოლოდ სქელ ბეჭდურ წიგნად',
    correct: false,
  },
];

export function Level4Market({
  soundEnabled,
  onComplete,
  onBackToMap,
  onNextLevel,
  onToggleSound,
}: LevelProps) {
  const level = LEVELS[3];
  const [inspected, setInspected] = useState<string[]>([]);
  const [selectedAdv, setSelectedAdv] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [mood, setMood] = useState<CharacterMood>('thinking');
  const [outcome, setOutcome] = useState<LevelOutcome | null>(null);

  const allInspected = inspected.length === COMPETITORS.length;

  const handleInspect = (comp: Competitor) => {
    if (outcome) return;
    if (!inspected.includes(comp.id)) {
      sfx.clue(soundEnabled);
      const next = [...inspected, comp.id];
      setInspected(next);
      setScore((prev) => prev + 30);
      if (next.length === COMPETITORS.length) setMood('happy');
    } else {
      sfx.click(soundEnabled);
    }
  };

  const toggleAdvantage = (id: string) => {
    if (outcome) return;
    sfx.click(soundEnabled);
    setSelectedAdv((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  };

  const handleVerify = () => {
    if (selectedAdv.length !== 3 || outcome) return;
    const correctCount = selectedAdv.filter(
      (id) => ADVANTAGE_OPTIONS.find((a) => a.id === id)?.correct
    ).length;

    if (correctCount === 3) {
      const finalScore = Math.min(level.maxScore, score + 210);
      const stars = calculateStars(finalScore, level.maxScore);
      setScore(finalScore);
      setMood('excited');
      sfx.levelComplete(soundEnabled);
      onComplete(level.id, finalScore, stars);
      setOutcome({
        status: 'success',
        score: finalScore,
        stars,
        title: 'უპირატესობა მკაფიოა!',
        message: 'ზუსტად შეარჩიე 3 მთავარი მიზეზი, რის გამოც ახალგაზრდები სწორედ SkillUp-ს აირჩევენ.',
      });
    } else {
      setMood('sad');
      sfx.wrong(soundEnabled);
      setOutcome({
        status: 'failure',
        score,
        stars: 0,
        title: 'სტრატეგია შესასწორებელია',
        message: `3-დან ${correctCount} ძლიერი უპირატესობა აირჩიე. დააკვირდი კონკურენტების სისუსტეებს და ხელახლა სცადე.`,
      });
    }
  };

  const handleRetry = () => {
    sfx.click(soundEnabled);
    setInspected([]);
    setSelectedAdv([]);
    setScore(0);
    setMood('thinking');
    setOutcome(null);
  };

  const guideText = outcome
    ? outcome.status === 'success'
      ? 'ბაზარზე ჩვენი ადგილი ვიპოვეთ! ახლა პირველი 100 მომხმარებელი მოვიზიდოთ!'
      : 'კონკურენტებს კიდევ ერთხელ გადავხედოთ და გამოვკვეთოთ, რით ვართ გამორჩეულები.'
    : !allInspected
    ? `დააჭირე სამივე კონკურენტს (${inspected.length}/3) და აღმოაჩინე, რა აკლიათ მათ.`
    : 'ახლა აირჩიე SkillUp-ის 3 მთავარი უპირატესობა კონკურენტებთან შედარებით!';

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
        {/* Competitor Exploration Matrix */}
        <section className="rounded-3xl bg-[#121833] border border-white/10 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-lg font-bold text-[#F4F2FF] inline-flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#F5B841]" />
              <span>კონკურენტების ანალიზი</span>
            </h2>
            <span className="text-sm text-[#A78BFA] font-semibold tabular-nums">
              შესწავლილია: {inspected.length} / {COMPETITORS.length}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {COMPETITORS.map((comp) => {
              const seen = inspected.includes(comp.id);
              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => handleInspect(comp)}
                  className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    seen
                      ? 'bg-[#161E45] border-[#8A6CFF]/60'
                      : 'bg-[#0C1126] hover:bg-[#182047] border-white/10 hover:border-[#F5B841]/60'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <h3 className="font-bold text-[#F4F2FF]">{comp.name}</h3>
                      {seen && <Check className="w-4 h-4 text-[#4ADE80]" />}
                    </div>
                    <p className="text-xs text-[#A9B2D6] leading-relaxed">{comp.summary}</p>
                  </div>

                  {seen ? (
                    <div className="mt-4 pt-3 border-t border-white/10 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[#B8C0E0]">თამაშის ელემენტი</span>
                        <span className="text-[#FB7185] inline-flex items-center gap-1">
                          <X className="w-3.5 h-3.5" /> არა
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#B8C0E0]">ქართული ენა</span>
                        <span className="text-[#4ADE80] inline-flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> კი
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#B8C0E0]">მორგებული პროგრესი</span>
                        <span className="text-[#FB7185] inline-flex items-center gap-1">
                          <X className="w-3.5 h-3.5" /> არა
                        </span>
                      </div>
                      <p className="pt-2 text-[#FDE68A] leading-relaxed">{comp.gap}</p>
                    </div>
                  ) : (
                    <p className="mt-4 text-xs font-semibold text-[#F5B841]">
                      დააჭირე სუსტი მხარეების სანახავად
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Advantage Picker */}
        {allInspected && (
          <section className="rounded-3xl bg-[#121833] border border-[#8A6CFF]/40 p-5 sm:p-6 animate-pop-in">
            <h2 className="text-lg font-bold text-[#F4F2FF] mb-1">
              აირჩიე SkillUp-ის 3 მთავარი უპირატესობა
            </h2>
            <p className="text-sm text-[#B8C0E0] mb-4 tabular-nums">
              არჩეულია: {selectedAdv.length} / 3
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
              {ADVANTAGE_OPTIONS.map((opt) => {
                const active = selectedAdv.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(outcome)}
                    onClick={() => toggleAdvantage(opt.id)}
                    className={`min-h-[54px] text-left px-4 py-3 rounded-2xl border text-sm font-medium transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      active
                        ? 'bg-[#6D4AFF] border-[#B4A0FF] text-white'
                        : 'bg-[#0C1126] hover:bg-[#192247] border-white/12 text-[#DCE2FA]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {active && <Check className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={selectedAdv.length !== 3 || Boolean(outcome)}
              onClick={handleVerify}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#F5B841] hover:bg-[#FFC759] disabled:bg-[#3A4369] disabled:text-[#8D97BF] text-[#11152B] font-bold text-sm transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              უპირატესობის დამტკიცება
            </button>
          </section>
        )}
      </div>
    </LevelShell>
  );
}
