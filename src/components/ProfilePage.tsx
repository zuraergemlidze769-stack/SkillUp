import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Edit3,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Map as MapIcon,
  Play,
  RotateCcw,
  ShieldCheck,
  Star,
  Trophy,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LEVELS } from '../data/levels';
import { LevelProgress, PlayerProfile, PlayerRole } from '../types/game';
import {
  getCompletedCount,
  getRankTitle,
  getTotalScore,
  getTotalStars,
} from '../utils/storage';
import { ExplorerSprite } from './CharacterAvatar';
import { StarRating } from './StarRating';

interface ProfilePageProps {
  profile: PlayerProfile | null;
  unlockedLevel: number;
  levelProgress: Record<number, LevelProgress>;
  soundEnabled: boolean;
  onBackToMap: () => void;
  onBackHome: () => void;
  onPlayLevel: (levelId: number) => void;
  onToggleSound: () => void;
  onOpenAuth: (mode?: 'login' | 'register') => void;
  onSignOut: () => void;
  onOpenReset: () => void;
  onUpdateProfile: (name: string, role: PlayerRole) => Promise<void>;
  onSendVerificationEmail: () => Promise<void>;
}

const ROLES: PlayerRole[] = ['მოსწავლე', 'სტუდენტი', 'მკვლევარი'];

export function ProfilePage({
  profile,
  unlockedLevel,
  levelProgress,
  soundEnabled,
  onBackToMap,
  onBackHome,
  onPlayLevel,
  onToggleSound,
  onOpenAuth,
  onSignOut,
  onOpenReset,
  onUpdateProfile,
  onSendVerificationEmail,
}: ProfilePageProps) {
  const isAuthenticated = Boolean(profile && !profile.isGuest);
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(profile?.name ?? 'სტუმარი');
  const [draftRole, setDraftRole] = useState<PlayerRole>(profile?.role ?? 'მოსწავლე');
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState('');
  const [editError, setEditError] = useState('');
  const [verifySent, setVerifySent] = useState(false);

  const totalScore = getTotalScore(levelProgress);
  const totalStars = getTotalStars(levelProgress);
  const completedCount = getCompletedCount(levelProgress);
  const rank = getRankTitle(totalScore);
  const overallPercent = Math.round((completedCount / LEVELS.length) * 100);
  const maxTotalScore = LEVELS.reduce((acc, lvl) => acc + lvl.maxScore, 0);

  const handleOpenEdit = () => {
    setDraftName(profile?.name ?? 'სტუმარი');
    setDraftRole(profile?.role ?? 'მოსწავლე');
    setEditError('');
    setSaveFeedback('');
    setEditing(true);
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = draftName.trim();
    if (trimmed.length < 2) {
      setEditError('სახელი მინიმუმ 2 სიმბოლო უნდა იყოს.');
      return;
    }
    setSaving(true);
    setEditError('');
    try {
      await onUpdateProfile(trimmed, draftRole);
      setEditing(false);
      setSaveFeedback('პროფილი წარმატებით განახლდა!');
      window.setTimeout(() => setSaveFeedback(''), 2500);
    } catch {
      setEditError('განახლება ვერ მოხერხდა. სცადე ხელახლა.');
    } finally {
      setSaving(false);
    }
  };

  const handleSendVerify = async () => {
    try {
      await onSendVerificationEmail();
      setVerifySent(true);
    } catch {
      setVerifySent(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090D1F] text-[#F4F2FF] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#090D1F]/92 backdrop-blur-md border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBackToMap}
              className="min-h-[40px] px-3 rounded-xl bg-white/5 hover:bg-white/10 text-[#D6DCFA] inline-flex items-center gap-1.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>რუკა</span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="hidden sm:inline-flex min-h-[40px] px-3 rounded-xl bg-white/5 hover:bg-white/10 text-[#B8C0E0] text-sm font-medium items-center transition-colors cursor-pointer whitespace-nowrap"
            >
              მთავარი
            </button>
          </div>

          <h1 className="text-sm sm:text-base font-bold text-[#F4F2FF] truncate">
            მოთამაშის პროფილი
          </h1>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'ხმის გამორთვა' : 'ხმის ჩართვა'}
              className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-[#D6DCFA] flex items-center justify-center transition-colors cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-[#8D97BF]" />}
            </button>

            {isAuthenticated ? (
              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[40px] px-3 rounded-xl bg-[#311626] hover:bg-[#461E34] border border-[#F43F5E]/35 text-[#FDA4AF] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">გასვლა</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#6D4AFF] hover:bg-[#7E5EFF] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-4 h-4" />
                <span>შესვლა</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Profile Overview Card */}
        <section className="rounded-3xl bg-[#121833] border border-[#7C5CFF]/30 p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className="shrink-0 w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-b from-[#231B54] to-[#0E142D] border border-[#7C5CFF]/40 flex items-center justify-center mx-auto md:mx-0">
              <ExplorerSprite
                mood={completedCount === LEVELS.length ? 'excited' : completedCount > 0 ? 'happy' : 'idle'}
                size={88}
              />
            </div>

            <div className="flex-1 text-center md:text-left min-w-0">
              {!editing ? (
                <>
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-2">
                    {isAuthenticated ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#123326] border border-[#22C55E]/35 text-[#86EFAC] text-xs font-semibold">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>დაცული ანგარიში</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1A2247] border border-white/15 text-[#F5B841] text-xs font-semibold">
                        <User className="w-3.5 h-3.5" />
                        <span>სტუმრის რეჟიმი · localStorage</span>
                      </span>
                    )}
                    <span className="text-xs text-[#A78BFA] font-semibold">
                      {profile?.role ?? 'მოსწავლე'}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-bold text-[#F4F2FF] truncate">
                    {profile?.name ?? 'სტუმარი'}
                  </h2>

                  {isAuthenticated && profile?.email && (
                    <p className="mt-1 text-sm text-[#A9B2D6] flex items-center justify-center md:justify-start gap-1.5 truncate">
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{profile.email}</span>
                    </p>
                  )}

                  <p className="mt-2 text-sm text-[#D6DCFA]">
                    წოდება: <strong className="text-[#F5B841]">{rank}</strong>
                  </p>

                  {saveFeedback && (
                    <p className="mt-2 text-xs font-semibold text-[#4ADE80]">{saveFeedback}</p>
                  )}

                  {isAuthenticated && profile?.email && !profile.emailVerified && (
                    <div className="mt-3 flex flex-wrap items-center justify-center md:justify-start gap-2 text-xs">
                      <span className="text-[#FDE68A]">
                        {verifySent
                          ? 'დადასტურების წერილი გაიგზავნა ელფოსტაზე!'
                          : 'ელფოსტა ჯერ არ არის დადასტურებული.'}
                      </span>
                      {!verifySent && (
                        <button
                          type="button"
                          onClick={handleSendVerify}
                          className="text-[#A78BFA] hover:text-[#C4B5FD] underline cursor-pointer"
                        >
                          წერილის გაგზავნა
                        </button>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <form onSubmit={handleSaveEdit} className="space-y-3 text-left max-w-md mx-auto md:mx-0">
                  <div>
                    <label htmlFor="profile-name" className="block text-xs font-medium text-[#D6DCFA] mb-1">
                      სახელი
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      maxLength={40}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1024] border border-[#2C3768] text-[#F4F2FF] text-sm focus:outline-none focus:border-[#8A6CFF]"
                    />
                  </div>
                  <div>
                    <span className="block text-xs font-medium text-[#D6DCFA] mb-1.5">როლი</span>
                    <div className="grid grid-cols-3 gap-2">
                      {ROLES.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setDraftRole(item)}
                          className={`min-h-[38px] rounded-xl text-xs font-semibold cursor-pointer ${
                            draftRole === item
                              ? 'bg-[#6D4AFF] text-white'
                              : 'bg-[#0B1024] border border-[#2C3768] text-[#B9C2E3]'
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                  {editError && <p className="text-xs text-[#FDA4AF]">{editError}</p>}
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="min-h-[40px] px-4 rounded-xl bg-[#22C55E] hover:bg-[#34D399] text-[#072112] font-bold text-xs cursor-pointer"
                    >
                      {saving ? 'ინახება...' : 'შენახვა'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="min-h-[40px] px-4 rounded-xl bg-white/10 hover:bg-white/15 text-[#F4F2FF] text-xs font-semibold cursor-pointer"
                    >
                      გაუქმება
                    </button>
                  </div>
                </form>
              )}
            </div>

            {!editing && (
              <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleOpenEdit}
                  className="min-h-[44px] px-4 rounded-xl bg-[#1A2247] hover:bg-[#242F61] border border-white/12 text-[#F4F2FF] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Edit3 className="w-4 h-4 text-[#A78BFA]" />
                  <span>პროფილის რედაქტირება</span>
                </button>

                {!isAuthenticated ? (
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register')}
                    className="min-h-[44px] px-4 rounded-xl bg-[#F5B841] hover:bg-[#FFC759] text-[#11152B] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>რეგისტრაცია / შესვლა</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onBackToMap}
                    className="min-h-[44px] px-4 rounded-xl bg-[#F5B841] hover:bg-[#FFC759] text-[#11152B] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <MapIcon className="w-4 h-4" />
                    <span>თამაშის გაგრძელება</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Stats Summary Grid */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-2xl bg-[#121833] border border-white/10 p-5">
            <p className="text-xs text-[#9BA5CC] flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-[#F5B841]" />
              <span>სულ ქულა</span>
            </p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#F5B841] tabular-nums">
              {totalScore}
              <span className="text-xs sm:text-sm font-normal text-[#8D97BF]"> / {maxTotalScore}</span>
            </p>
          </div>

          <div className="rounded-2xl bg-[#121833] border border-white/10 p-5">
            <p className="text-xs text-[#9BA5CC] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#4ADE80]" />
              <span>გავლილი ლეველი</span>
            </p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#4ADE80] tabular-nums">
              {completedCount}
              <span className="text-xs sm:text-sm font-normal text-[#8D97BF]"> / {LEVELS.length}</span>
            </p>
          </div>

          <div className="rounded-2xl bg-[#121833] border border-white/10 p-5">
            <p className="text-xs text-[#9BA5CC] flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-[#F5B841]" />
              <span>ვარსკვლავები</span>
            </p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#F4F2FF] tabular-nums">
              {totalStars}
              <span className="text-xs sm:text-sm font-normal text-[#8D97BF]"> / 21</span>
            </p>
          </div>

          <div className="rounded-2xl bg-[#121833] border border-white/10 p-5">
            <p className="text-xs text-[#9BA5CC]">საერთო პროგრესი</p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#A78BFA] tabular-nums">
              {overallPercent}%
            </p>
            <div className="mt-2 h-2 rounded-full bg-[#0B1024] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#F5B841] to-[#22C55E] transition-all duration-500"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
          </div>
        </section>

        {/* 7-Level Progress Breakdown */}
        <section className="rounded-3xl bg-[#121833] border border-white/10 p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-[#F4F2FF]">
                გავლილი ლეველები და ქულები
              </h3>
              <p className="text-xs sm:text-sm text-[#9BA5CC] mt-0.5">
                {isAuthenticated
                  ? 'შენი პროგრესი უსაფრთხოდ ინახება შენს ანგარიშზე და ხელმისაწვდომია ნებისმიერი მოწყობილობიდან.'
                  : 'სტუმრის პროგრესი ინახება ამ ბრაუზერში (localStorage).'}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenReset}
              className="min-h-[40px] px-3.5 rounded-xl bg-white/5 hover:bg-[#DC4C64]/20 text-[#D6DCFA] hover:text-[#FDA4AF] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>თავიდან დაწყება</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {LEVELS.map((lvl) => {
              const prog = levelProgress[lvl.id];
              const isUnlocked = lvl.id <= unlockedLevel;
              const isCompleted = Boolean(prog?.completed);

              return (
                <div
                  key={lvl.id}
                  className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isCompleted
                      ? 'bg-[#10262A] border-[#22C55E]/35'
                      : isUnlocked
                      ? 'bg-[#0D1229] border-[#7C5CFF]/30'
                      : 'bg-[#0B1022] border-white/6 opacity-75'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 tabular-nums ${
                        isCompleted
                          ? 'bg-[#22C55E] text-[#072112]'
                          : isUnlocked
                          ? 'bg-[#6D4AFF] text-white'
                          : 'bg-[#192042] text-[#7F8AB5]'
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="w-5 h-5 stroke-[2.8]" />
                      ) : !isUnlocked ? (
                        <Lock className="w-4 h-4" />
                      ) : (
                        lvl.id
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm sm:text-base font-bold text-[#F4F2FF] truncate">
                        {lvl.id}. {lvl.title}
                      </p>
                      <p className="text-xs text-[#9BA5CC] truncate">
                        {lvl.locationName}
                        <span className="mx-1.5">·</span>
                        {isCompleted
                          ? 'დასრულებულია'
                          : isUnlocked
                          ? 'გახსნილია'
                          : 'ჩაკეტილია'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                    <div className="flex items-center gap-3 tabular-nums">
                      <StarRating stars={prog?.stars ?? 0} size="sm" />
                      <span className="text-sm font-bold text-[#F5B841] min-w-[66px] text-right">
                        {prog?.bestScore ?? 0} / {lvl.maxScore}
                      </span>
                    </div>

                    {isUnlocked ? (
                      <button
                        type="button"
                        onClick={() => onPlayLevel(lvl.id)}
                        className="min-h-[38px] px-3.5 rounded-xl bg-[#F5B841] hover:bg-[#FFC759] text-[#11152B] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{isCompleted ? 'თამაში' : 'დაწყება'}</span>
                      </button>
                    ) : (
                      <span className="min-h-[38px] px-3.5 rounded-xl bg-white/5 text-[#7F8AB5] text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap">
                        <Lock className="w-3.5 h-3.5" />
                        <span>ჩაკეტილია</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
