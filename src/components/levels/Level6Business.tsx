import { useMemo, useState } from 'react';
import { BarChart3, CheckCircle2, Wallet } from 'lucide-react';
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

type PlanId = 'free' | 'freemium' | 'expensive';

const PLANS: {
  id: PlanId;
  title: string;
  desc: string;
  revenue: number;
  satisfactionDelta: number;
}[] = [
  {
    id: 'free',
    title: 'სრულად უფასო',
    desc: 'ყველა ფუნქცია უფასოა — შემოსავალი მხოლოდ მცირე რეკლამებით.',
    revenue: 1800,
    satisfactionDelta: 10,
  },
  {
    id: 'freemium',
    title: 'Freemium + სკოლის პაკეტი',
    desc: 'ძირითადი თამაში უფასოა, დამატებითი მისიები და სკოლებისთვის ლიცენზია ფასიანია.',
    revenue: 6400,
    satisfactionDelta: 8,
  },
  {
    id: 'expensive',
    title: 'ძვირი გამოწერა (49 ₾/თვე)',
    desc: 'ყველა მოსწავლემ თავიდანვე მაღალი საფასური უნდა გადაიხადოს.',
    revenue: 4200,
    satisfactionDelta: -32,
  },
];

export function Level6Business({
  soundEnabled,
  onComplete,
  onBackToMap,
  onNextLevel,
  onToggleSound,
}: LevelProps) {
  const level = LEVELS[5];
  const [planId, setPlanId] = useState<PlanId>('free');
  const [marketing, setMarketing] = useState(1800);
  const [useCloudAuto, setUseCloudAuto] = useState(true);
  const [addSchoolWorkshop, setAddSchoolWorkshop] = useState(false);
  const [mood, setMood] = useState<CharacterMood>('thinking');
  const [outcome, setOutcome] = useState<LevelOutcome | null>(null);

  const metrics = useMemo(() => {
    const plan = PLANS.find((p) => p.id === planId) ?? PLANS[0];
    const workshopRev = addSchoolWorkshop ? 2100 : 0;
    const marketingLift = Math.round(marketing * 0.45);
    const totalRevenue = plan.revenue + workshopRev + marketingLift;

    const serverCost = useCloudAuto ? 1100 : 2500;
    const teamCost = 2200;
    const totalExpenses = serverCost + teamCost + marketing + (addSchoolWorkshop ? 600 : 0);

    const netProfit = totalRevenue - totalExpenses;
    const satisfaction = Math.min(
      100,
      Math.max(25, 76 + plan.satisfactionDelta + (useCloudAuto ? 4 : -6) + (addSchoolWorkshop ? 6 : 0))
    );

    const maxBar = Math.max(totalRevenue, totalExpenses, 6000);
    return {
      totalRevenue,
      totalExpenses,
      netProfit,
      satisfaction,
      maxBar,
      serverCost,
    };
  }, [planId, marketing, useCloudAuto, addSchoolWorkshop]);

  const handleCheck = () => {
    if (outcome) return;
    const profitable = metrics.netProfit >= 1500;
    const happy = metrics.satisfaction >= 75;

    if (profitable && happy) {
      const score = Math.min(
        level.maxScore,
        Math.round(190 + Math.min(70, (metrics.netProfit - 1500) / 40) + (metrics.satisfaction - 75) * 2)
      );
      const stars = calculateStars(score, level.maxScore);
      setMood('excited');
      sfx.levelComplete(soundEnabled);
      onComplete(level.id, score, stars);
      setOutcome({
        status: 'success',
        score,
        stars,
        title: 'ბიზნესი მდგრადია!',
        message: `ყოველთვიური მოგება +${metrics.netProfit.toLocaleString('en-US')} ₾ და მომხმარებლის კმაყოფილება ${metrics.satisfaction}% — შესანიშნავი ბალანსია!`,
      });
    } else {
      setMood('sad');
      sfx.wrong(soundEnabled);
      const reason = !profitable && !happy
        ? 'მოგებაც დაბალია და მომხმარებლის კმაყოფილებაც. სცადე Freemium მოდელი და დააბალანსე ხარჯები.'
        : !profitable
        ? `ყოველთვიური მოგება (${metrics.netProfit.toLocaleString('en-US')} ₾) ჯერ ვერ აღწევს +1,500 ₾ მიზანს. გაზარდე შემოსავლის წყარო ან შეამცირე ხარჯი.`
        : `კმაყოფილება (${metrics.satisfaction}%) 75%-ზე დაბალია. მაღალმა ფასმა ახალგაზრდები დააფრთხო!`;

      setOutcome({
        status: 'failure',
        score: Math.max(40, Math.round(metrics.satisfaction)),
        stars: 0,
        title: 'ბალანსი დასახვეწია',
        message: reason,
      });
    }
  };

  const handleRetry = () => {
    sfx.click(soundEnabled);
    setPlanId('free');
    setMarketing(1800);
    setUseCloudAuto(true);
    setAddSchoolWorkshop(false);
    setMood('thinking');
    setOutcome(null);
  };

  const guideText = outcome
    ? outcome.status === 'success'
      ? 'ბრავო! ახლა SkillUp-ს ფინანსური სიმყარე აქვს და შეგვიძლია გრანტისთვის წავიდეთ!'
      : 'ფინანსების დაბალანსება ცდას მოითხოვს. შეცვალე ტარიფი და ხარჯები!'
    : 'მიზანი: ყოველთვიური მოგება მინიმუმ +1,500 ₾ და კმაყოფილება მინიმუმ 75%.';

  return (
    <LevelShell
      level={level}
      currentScore={outcome ? outcome.score : metrics.netProfit >= 1500 && metrics.satisfaction >= 75 ? 240 : 120}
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
        {/* Controls */}
        <section className="lg:col-span-7 rounded-3xl bg-[#121833] border border-white/10 p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#F4F2FF] inline-flex items-center gap-2 mb-3">
              <Wallet className="w-5 h-5 text-[#F5B841]" />
              <span>1. აირჩიე შემოსავლის მოდელი</span>
            </h2>
            <div className="space-y-2.5">
              {PLANS.map((plan) => {
                const active = planId === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    disabled={Boolean(outcome)}
                    onClick={() => {
                      sfx.click(soundEnabled);
                      setPlanId(plan.id);
                    }}
                    className={`w-full text-left p-4 rounded-2xl border transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                      active
                        ? 'bg-[#221F52] border-[#8A6CFF] text-white'
                        : 'bg-[#0C1126] border-white/10 text-[#DCE2FA] hover:border-white/25'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-sm">{plan.title}</p>
                      <p className="text-xs text-[#A9B2D6] mt-1 leading-relaxed">{plan.desc}</p>
                    </div>
                    {active && <CheckCircle2 className="w-5 h-5 text-[#F5B841] shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-white/10">
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="marketing-slider" className="font-semibold text-[#F4F2FF]">
                2. მარკეტინგის თვიური ხარჯი
              </label>
              <span className="font-mono text-[#F5B841] tabular-nums">
                {marketing.toLocaleString('en-US')} ₾
              </span>
            </div>
            <input
              id="marketing-slider"
              type="range"
              min={400}
              max={4000}
              step={200}
              disabled={Boolean(outcome)}
              value={marketing}
              onChange={(e) => setMarketing(Number(e.target.value))}
              className="skillup-slider"
            />
          </div>

          <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={Boolean(outcome)}
              onClick={() => {
                sfx.click(soundEnabled);
                setUseCloudAuto((prev) => !prev);
              }}
              className={`min-h-[60px] p-3.5 rounded-2xl border text-left transition-colors cursor-pointer ${
                useCloudAuto
                  ? 'bg-[#123027] border-[#22C55E]/50 text-[#E6F9EE]'
                  : 'bg-[#0C1126] border-white/12 text-[#B8C0E0]'
              }`}
            >
              <p className="text-xs font-bold">ოპტიმიზებული სერვერი</p>
              <p className="text-[11px] opacity-80 mt-0.5">
                {useCloudAuto ? 'ჩართულია · -1,400 ₾ ხარჯი' : 'გამორთულია · ძვირი სერვერი'}
              </p>
            </button>

            <button
              type="button"
              disabled={Boolean(outcome)}
              onClick={() => {
                sfx.click(soundEnabled);
                setAddSchoolWorkshop((prev) => !prev);
              }}
              className={`min-h-[60px] p-3.5 rounded-2xl border text-left transition-colors cursor-pointer ${
                addSchoolWorkshop
                  ? 'bg-[#221F52] border-[#8A6CFF] text-white'
                  : 'bg-[#0C1126] border-white/12 text-[#B8C0E0]'
              }`}
            >
              <p className="text-xs font-bold">სასკოლო ვორკშოპები</p>
              <p className="text-[11px] opacity-80 mt-0.5">
                {addSchoolWorkshop ? 'ჩართულია · +2,100 ₾ შემოსავალი' : 'გამორთულია · დამატებითი წყარო'}
              </p>
            </button>
          </div>
        </section>

        {/* Live P&L Chart & Verification */}
        <section className="lg:col-span-5 rounded-3xl bg-[#121833] border border-[#7C5CFF]/30 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#F4F2FF] inline-flex items-center gap-2 mb-5">
              <BarChart3 className="w-5 h-5 text-[#A78BFA]" />
              <span>თვიური ფინანსური სურათი</span>
            </h2>

            {/* Live Bars */}
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1.5 tabular-nums">
                  <span className="text-[#C7D0F0]">შემოსავალი</span>
                  <span className="font-bold text-[#4ADE80]">
                    +{metrics.totalRevenue.toLocaleString('en-US')} ₾
                  </span>
                </div>
                <div className="h-4 rounded-full bg-[#0B1024] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#22C55E] transition-all duration-300"
                    style={{ width: `${Math.round((metrics.totalRevenue / metrics.maxBar) * 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1.5 tabular-nums">
                  <span className="text-[#C7D0F0]">ხარჯები</span>
                  <span className="font-bold text-[#FB7185]">
                    -{metrics.totalExpenses.toLocaleString('en-US')} ₾
                  </span>
                </div>
                <div className="h-4 rounded-full bg-[#0B1024] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#F43F5E] transition-all duration-300"
                    style={{ width: `${Math.round((metrics.totalExpenses / metrics.maxBar) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-white/10 grid grid-cols-2 gap-3 tabular-nums">
              <div className="p-3.5 rounded-2xl bg-[#0C1126] border border-white/8">
                <p className="text-xs text-[#9BA5CC]">წმინდა მოგება</p>
                <p
                  className={`text-xl font-bold mt-0.5 ${
                    metrics.netProfit >= 1500 ? 'text-[#4ADE80]' : 'text-[#FB7185]'
                  }`}
                >
                  {metrics.netProfit >= 0 ? '+' : ''}
                  {metrics.netProfit.toLocaleString('en-US')} ₾
                </p>
                <p className="text-[11px] text-[#8D97BF] mt-0.5">მიზანი: +1,500 ₾</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#0C1126] border border-white/8">
                <p className="text-xs text-[#9BA5CC]">კმაყოფილება</p>
                <p
                  className={`text-xl font-bold mt-0.5 ${
                    metrics.satisfaction >= 75 ? 'text-[#F5B841]' : 'text-[#FB7185]'
                  }`}
                >
                  {metrics.satisfaction}%
                </p>
                <p className="text-[11px] text-[#8D97BF] mt-0.5">მიზანი: 75%+</p>
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={Boolean(outcome)}
            onClick={handleCheck}
            className="mt-6 w-full min-h-[50px] px-5 py-3 rounded-xl bg-[#F5B841] hover:bg-[#FFC759] disabled:bg-[#3A4369] disabled:text-[#8D97BF] text-[#11152B] font-bold text-sm transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            ბიზნეს მოდელის შემოწმება
          </button>
        </section>
      </div>
    </LevelShell>
  );
}
