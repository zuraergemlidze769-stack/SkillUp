import { Map as MapIcon, RotateCcw, Trophy } from 'lucide-react';
import { LEVELS } from '../data/levels';
import { LevelProgress, PlayerProfile } from '../types/game';
import { getRankTitle, getTotalScore, getTotalStars } from '../utils/storage';
import { ExplorerSprite } from './CharacterAvatar';
import { StarRating } from './StarRating';

interface VictoryModalProps {
  open: boolean;
  profile: PlayerProfile | null;
  levelProgress: Record<number, LevelProgress>;
  onClose: () => void;
  onRestart: () => void;
}

export function VictoryModal({
  open,
  profile,
  levelProgress,
  onClose,
  onRestart,
}: VictoryModalProps) {
  if (!open) return null;

  const totalScore = getTotalScore(levelProgress);
  const totalStars = getTotalStars(levelProgress);
  const rank = getRankTitle(totalScore);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050814]/85 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-title"
    >
      <div className="w-full max-w-xl rounded-3xl bg-[#121833] border border-[#F5B841]/45 shadow-2xl p-6 sm:p-8 animate-pop-in my-auto">
        <div className="flex flex-col items-center text-center">
          <ExplorerSprite mood="excited" size={110} />
          <p className="mt-3 text-sm font-semibold text-[#F5B841]">
            ყველა 7 ლეველი დასრულებულია
          </p>
          <h2 id="victory-title" className="mt-1 text-2xl sm:text-3xl font-bold text-[#F4F2FF]">
            გილოცავ, {profile ? profile.name : 'გმირო'}!
          </h2>
          <p className="mt-2 text-sm text-[#B8C0E0]">
            შენი წოდება: <strong className="text-[#F4F2FF]">{rank}</strong>
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 w-full max-w-sm">
            <div className="p-4 rounded-2xl bg-[#0C1126] border border-white/10">
              <p className="text-xs text-[#9BA5CC]">სულ ქულა</p>
              <p className="text-2xl font-bold text-[#F5B841] tabular-nums mt-0.5">{totalScore}</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#0C1126] border border-white/10">
              <p className="text-xs text-[#9BA5CC]">ვარსკვლავები</p>
              <p className="text-2xl font-bold text-[#A78BFA] tabular-nums mt-0.5">
                {totalStars} / 21
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-2 max-h-56 overflow-y-auto pr-1">
          {LEVELS.map((lvl) => {
            const p = levelProgress[lvl.id];
            return (
              <div
                key={lvl.id}
                className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#0D1229] border border-white/8 text-sm"
              >
                <span className="text-[#E5E8FF] font-medium truncate">
                  {lvl.id}. {lvl.title}
                </span>
                <div className="flex items-center gap-3 shrink-0 tabular-nums">
                  <StarRating stars={p?.stars ?? 0} size="sm" />
                  <span className="text-[#F5B841] font-semibold w-12 text-right">
                    {p?.bestScore ?? 0}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[48px] rounded-xl bg-[#6D4AFF] hover:bg-[#7E5EFF] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <MapIcon className="w-4 h-4" />
            <span>რუკაზე დაბრუნება</span>
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="flex-1 min-h-[48px] rounded-xl bg-[#1A2247] hover:bg-[#242F61] text-[#F4F2FF] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>თავიდან დაწყება</span>
          </button>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[#8D97BF]">
          <Trophy className="w-3.5 h-3.5 text-[#F5B841]" />
          <span>SkillUp · ისწავლე თამაშით, განვითარდი ყოველდღე</span>
        </div>
      </div>
    </div>
  );
}
