import { useState } from 'react';
import { Rocket, TrendingUp, Users } from 'lucide-react';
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

interface Channel {
  id: string;
  name: string;
  desc: string;
  cost: number;
  baseUsers: number;
  note: string;
}

const CHANNELS: Channel[] = [
  {
    id: 'clubs',
    name: 'სასკოლო კლუბები',
    desc: 'პრეზენტაციები და მინი-ტურნირები სკოლის მოსწავლეებთან.',
    cost: 10,
    baseUsers: 28,
    note: 'მაღალი ნდობა და სტაბილური დასაწყისი.',
  },
  {
    id: 'reels',
    name: 'მოკლე ვიდეო ჩელენჯი',
    desc: 'სახალისო 15-წამიანი გამოწვევები TikTok-სა და Reels-ზე.',
    cost: 10,
    baseUsers: 34,
    note: 'ძლიერი ვირუსული ეფექტი ახალგაზრდებში.',
  },
  {
    id: 'referral',
    name: 'მეგობრის მოწვევის ბონუსი',
    desc: 'ვინც მეგობარს მოიწვევს, იღებს დამატებით ქულებს და ავატარს.',
    cost: 10,
    baseUsers: 26,
    note: 'თუ უკვე 30+ მომხმარებელი გყავს, იძლევა +14 ბონუსს!',
  },
  {
    id: 'teachers',
    name: 'მასწავლებლებთან პარტნიორობა',
    desc: 'საკლასო აქტივობად SkillUp-ის მოკლე მისიების დამატება.',
    cost: 10,
    baseUsers: 25,
    note: 'კარგი რეგულარული ჩართულობა ყოველ კვირა.',
  },
  {
    id: 'flyers',
    name: 'ქაღალდის ფლაერები ქუჩაში',
    desc: 'ბეჭდური ბროშურების დარიგება შემთხვევით გამვლელებზე.',
    cost: 10,
    baseUsers: 8,
    note: 'დაბალი ინტერესი და არაეფექტური ხარჯი.',
  },
];

interface WeekLog {
  week: number;
  channelName: string;
  gained: number;
  note: string;
}

const TARGET_USERS = 100;
const MAX_WEEKS = 4;

export function Level5GTM({
  soundEnabled,
  onComplete,
  onBackToMap,
  onNextLevel,
  onToggleSound,
}: LevelProps) {
  const level = LEVELS[4];
  const [week, setWeek] = useState(1);
  const [users, setUsers] = useState(0);
  const [budget, setBudget] = useState(40);
  const [usedChannels, setUsedChannels] = useState<string[]>([]);
  const [history, setHistory] = useState<WeekLog[]>([]);
  const [mood, setMood] = useState<CharacterMood>('happy');
  const [outcome, setOutcome] = useState<LevelOutcome | null>(null);

  const uniqueChannels = new Set(usedChannels).size;
  const pct = Math.min(100, Math.round((users / TARGET_USERS) * 100));
  const currentScore = Math.min(level.maxScore, Math.round(users * 2.2));

  const launchCampaign = (channel: Channel) => {
    if (outcome || budget < channel.cost || week > MAX_WEEKS) return;

    let gained = channel.baseUsers;
    let extraNote = channel.note;

    // Smart referral synergy after having an initial base
    if (channel.id === 'referral' && users >= 30) {
      gained += 14;
      extraNote = 'ბრავო! უკვე არსებულმა მოთამაშეებმა მეგობრებიც მოიწვიეს (+14 ბონუსი).';
    } else if (channel.id === 'referral' && users < 30) {
      extraNote = 'რეკომენდაცია უკეთ მუშაობს, როცა ჯერ საწყისი აუდიტორია გყავს.';
    }

    // Small diminishing returns if spamming the exact same channel twice in a row
    const prevSame = history[history.length - 1]?.channelName === channel.name;
    if (prevSame && channel.id !== 'flyers') {
      gained = Math.max(12, gained - 6);
      extraNote = 'იგივე არხის გამეორებამ ცოტა ნაკლები ახალი მომხმარებელი მოიტანა.';
    }

    const nextUsers = users + gained;
    const nextBudget = budget - channel.cost;
    const nextHistory = [
      ...history,
      { week, channelName: channel.name, gained, note: extraNote },
    ];
    const nextUsed = [...usedChannels, channel.id];

    setUsers(nextUsers);
    setBudget(nextBudget);
    setHistory(nextHistory);
    setUsedChannels(nextUsed);
    setWeek((prev) => prev + 1);

    if (channel.id === 'flyers') {
      sfx.wrong(soundEnabled);
      setMood('sad');
    } else {
      sfx.clue(soundEnabled);
      setMood('excited');
    }

    const isDone = week >= MAX_WEEKS || nextBudget <= 0;
    if (isDone) {
      if (nextUsers >= TARGET_USERS) {
        const diversityBonus = new Set(nextUsed).size >= 3 ? 40 : 0;
        const finalScore = Math.min(level.maxScore, Math.round(nextUsers * 2.1 + diversityBonus));
        const stars = calculateStars(finalScore, level.maxScore);
        sfx.levelComplete(soundEnabled);
        setMood('excited');
        onComplete(level.id, finalScore, stars);
        setOutcome({
          status: 'success',
          score: finalScore,
          stars,
          title: `მიზანი შესრულდა: ${nextUsers} მომხმარებელი!`,
          message:
            new Set(nextUsed).size >= 3
              ? 'მრავალფეროვანი არხები გამოიყენე და პირველი 100 მომხმარებელი მარტივად გადალახე!'
              : 'პირველი 100 მომხმარებელი მოიზიდე! სცადე 3+ განსხვავებული არხი მეტი ბონუსისთვის.',
        });
      } else {
        sfx.wrong(soundEnabled);
        setMood('sad');
        setOutcome({
          status: 'failure',
          score: Math.round(nextUsers * 1.6),
          stars: 0,
          title: `შეგროვდა ${nextUsers} / 100 მომხმარებელი`,
          message:
            'მიზნამდე ცოტა დააკლდა! მოერიდე არაეფექტურ ფლაერებს და გამოიყენე ვიდეო ჩელენჯისა და მეგობრის მოწვევის სინერგია.',
        });
      }
    }
  };

  const handleRetry = () => {
    sfx.click(soundEnabled);
    setWeek(1);
    setUsers(0);
    setBudget(40);
    setUsedChannels([]);
    setHistory([]);
    setMood('happy');
    setOutcome(null);
  };

  const guideText = outcome
    ? outcome.status === 'success'
      ? `შესანიშნავია! SkillUp-ს უკვე ${users} აქტიური მომხმარებელი ჰყავს!`
      : 'კამპანიის გეგმა გადავაწყოთ — ვიცით, რომელი არხები მუშაობს საუკეთესოდ!'
    : `კვირა ${Math.min(week, MAX_WEEKS)}/${MAX_WEEKS} · დარჩენილი ბიუჯეტი: ${budget} ტოკენი. მოიზიდე მინიმუმ 100 მომხმარებელი!`;

  return (
    <LevelShell
      level={level}
      currentScore={outcome ? outcome.score : currentScore}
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
        {/* Live 100-User Growth Meter */}
        <section className="rounded-3xl bg-[#121833] border border-[#7C5CFF]/30 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#6D4AFF]/25 text-[#F5B841] flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-[#A9B2D6]">მიმდინარე მომხმარებლები</p>
                <p className="text-2xl sm:text-3xl font-bold text-[#F4F2FF] tabular-nums">
                  {users} <span className="text-base font-normal text-[#8D97BF]">/ {TARGET_USERS}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5 text-sm tabular-nums">
              <div>
                <p className="text-xs text-[#9BA5CC]">კვირა</p>
                <p className="font-bold text-[#F4F2FF]">{Math.min(week, MAX_WEEKS)} / {MAX_WEEKS}</p>
              </div>
              <div>
                <p className="text-xs text-[#9BA5CC]">ბიუჯეტი</p>
                <p className="font-bold text-[#F5B841]">{budget} ტ.</p>
              </div>
              <div>
                <p className="text-xs text-[#9BA5CC]">არხები</p>
                <p className="font-bold text-[#A78BFA]">{uniqueChannels}</p>
              </div>
            </div>
          </div>

          <div className="h-4 w-full rounded-full bg-[#0B1024] border border-white/10 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ease-out rounded-full ${
                users >= TARGET_USERS
                  ? 'bg-gradient-to-r from-[#22C55E] to-[#86EFAC]'
                  : 'bg-gradient-to-r from-[#6D4AFF] to-[#F5B841]'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-[#9BA5CC] tabular-nums">{pct}% შესრულებულია</p>
        </section>

        {/* Channel Picker */}
        {!outcome && (
          <section className="rounded-3xl bg-[#121833] border border-white/10 p-5 sm:p-6">
            <h2 className="text-lg font-bold text-[#F4F2FF] inline-flex items-center gap-2 mb-4">
              <Rocket className="w-5 h-5 text-[#F5B841]" />
              <span>აირჩიე კვირა {week}-ის კამპანია (ღირებულება: 10 ტოკენი)</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {CHANNELS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => launchCampaign(ch)}
                  className="text-left p-4 rounded-2xl bg-[#0C1126] hover:bg-[#192247] border border-white/12 hover:border-[#F5B841] transition-colors cursor-pointer flex flex-col justify-between min-h-[124px]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-bold text-sm text-[#F4F2FF]">{ch.name}</h3>
                      <span className="text-xs font-mono text-[#F5B841] shrink-0">{ch.cost} ტ.</span>
                    </div>
                    <p className="text-xs text-[#A9B2D6] mt-1.5 leading-relaxed">{ch.desc}</p>
                  </div>
                  <p className="text-xs font-semibold text-[#A78BFA] mt-3">
                    {ch.id === 'referral' && users >= 30
                      ? 'ბონუსი აქტიურია (+40 სავარაუდო)'
                      : 'არხის გაშვება →'}
                  </p>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Campaign History */}
        {history.length > 0 && (
          <section className="rounded-3xl bg-[#121833] border border-white/10 p-5 sm:p-6">
            <h3 className="text-base font-bold text-[#F4F2FF] inline-flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-[#4ADE80]" />
              <span>კამპანიის შედეგები</span>
            </h3>
            <div className="space-y-2.5">
              {history.map((item) => (
                <div
                  key={item.week}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 rounded-2xl bg-[#0C1126] border border-white/8 text-sm"
                >
                  <div>
                    <span className="text-xs font-mono text-[#A78BFA] mr-2">კვირა {item.week}</span>
                    <span className="font-semibold text-[#F4F2FF]">{item.channelName}</span>
                    <p className="text-xs text-[#9BA5CC] mt-0.5">{item.note}</p>
                  </div>
                  <span className="font-bold text-[#4ADE80] tabular-nums shrink-0">
                    +{item.gained} მომხმარებელი
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </LevelShell>
  );
}
