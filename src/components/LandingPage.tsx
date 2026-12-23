import { useState } from 'react';
import { ArrowRight, BookOpen, Compass, LogIn, Play, RotateCcw, Trophy, User } from 'lucide-react';
import { ASSETS, LEVELS } from '../data/levels';
import { CharacterMood, PlayerProfile } from '../types/game';
import { BrandMark } from './BrandMark';
import { ExplorerSprite, MascotPortrait } from './CharacterAvatar';

interface LandingPageProps {
  profile: PlayerProfile | null;
  totalScore: number;
  completedCount: number;
  onStartGame: () => void;
  onOpenAuth: () => void;
  onOpenProfile: () => void;
  onGuestMode: () => void;
  onOpenReset: () => void;
  onSpriteClick: () => void;
}

const MOOD_LINES: Record<CharacterMood, string> = {
  idle: 'გამარჯობა! მე ნია ვარ. მზად ხარ 7-ლეველიანი თავგადასავლისთვის?',
  happy: 'ყოველი გავლილი მისია ახალ ცოდნასა და ქულებს გმატებს!',
  excited: 'შესანიშნავია! ერთად აღმოვაჩინოთ პრობლემიდან გრანტამდე გზა!',
  thinking: 'კარგი კითხვაა! სწავლის საუკეთესო გზა რეალური გამოცდილებაა.',
  sad: 'არ იდარდო — შეცდომებიც თამაშისა და განვითარების ნაწილია!',
};

const MOOD_CYCLE: CharacterMood[] = ['happy', 'excited', 'thinking', 'idle'];

export function LandingPage({
  profile,
  totalScore,
  completedCount,
  onStartGame,
  onOpenAuth,
  onOpenProfile,
  onGuestMode,
  onOpenReset,
  onSpriteClick,
}: LandingPageProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [problemImgFailed, setProblemImgFailed] = useState(false);
  const [moodIdx, setMoodIdx] = useState(0);
  const [hopping, setHopping] = useState(false);

  const currentMood = MOOD_CYCLE[moodIdx];
  const hasProgress = completedCount > 0 || totalScore > 0;

  const handleCharacterTap = () => {
    onSpriteClick();
    setMoodIdx((prev) => (prev + 1) % MOOD_CYCLE.length);
    setHopping(true);
    window.setTimeout(() => setHopping(false), 460);
  };

  return (
    <div className="min-h-screen bg-[#090D1F] text-[#F4F2FF] flex flex-col">
      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[#090D1F]/85 backdrop-blur-md border-b border-white/8">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a href="#top" className="focus-visible:outline-2 focus-visible:outline-[#8A6CFF] rounded-lg">
            <BrandMark size="md" />
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#B8C0E0]">
            <a href="#problem-solution" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              პრობლემა
            </a>
            <a href="#solution" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              გადაწყვეტა
            </a>
            <a href="#levels" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              ლეველები
            </a>
            <a href="#character" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              გმირი
            </a>
          </nav>

          <button
            type="button"
            onClick={onStartGame}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#6D4AFF] hover:bg-[#7E5EFF] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {hasProgress ? 'გაგრძელება' : 'თამაშის დაწყება'}
          </button>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Full-bleed Hero Section */}
        <section className="relative overflow-hidden border-b border-white/8">
          {!heroImgFailed ? (
            <img
              src={ASSETS.heroWorld}
              alt="SkillUp სათავგადასავლო სამყარო — მფრინავი კუნძულები და ფარნებიანი ხიდები"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#17123B] via-[#0E1636] to-[#090D1F]" />
          )}

          {/* Measured dark indigo scrim for crisp contrast */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#090D1F]/95 via-[#0B1026]/82 to-[#140E33]/65" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090D1F] via-transparent to-[#090D1F]/50" />

          {/* Subtle ambient stars */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <span className="absolute top-[16%] left-[14%] w-1.5 h-1.5 rounded-full bg-[#F5B841] animate-twinkle" />
            <span className="absolute top-[28%] left-[48%] w-1 h-1 rounded-full bg-[#DDD6FE] animate-twinkle" style={{ animationDelay: '0.8s' }} />
            <span className="absolute top-[12%] right-[18%] w-1.5 h-1.5 rounded-full bg-[#F4F2FF] animate-twinkle" style={{ animationDelay: '1.4s' }} />
          </div>

          <div className="relative max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Copy & CTAs */}
              <div className="lg:col-span-7">
                <div className="mb-5">
                  <BrandMark size="lg" />
                </div>

                <h1 className="text-[clamp(2rem,4.5vw,3.4rem)] font-bold leading-[1.15] text-[#F4F2FF] tracking-tight max-w-xl" style={{ textWrap: 'balance' }}>
                  ისწავლე თამაშით, განვითარდი ყოველდღე
                </h1>

                <p className="mt-5 text-base sm:text-lg text-[#C7D0F0] leading-relaxed max-w-xl">
                  სათავგადასავლო საგანმანათლებლო თამაში ახალგაზრდებისთვის: გაიარე 7 ინტერაქტიული ლეველი მოსწავლის პრობლემიდან რეალურ გრანტამდე და დააგროვე ქულები ყოველდღე.
                </p>

                {profile && (
                  <button
                    type="button"
                    onClick={onOpenProfile}
                    className="mt-4 inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#D8D0FF] hover:text-white tabular-nums transition-colors cursor-pointer"
                  >
                    <span>
                      მოთამაშე: <strong className="text-white underline decoration-[#8A6CFF]/60 underline-offset-4">{profile.name}</strong>
                    </span>
                    <span className="text-[#6D78A6]">·</span>
                    <span>{profile.isGuest ? 'სტუმარი' : profile.role}</span>
                    {hasProgress && (
                      <>
                        <span className="text-[#6D78A6]">·</span>
                        <span>{totalScore} ქულა</span>
                        <span className="text-[#6D78A6]">·</span>
                        <span>{completedCount}/7 ლეველი</span>
                      </>
                    )}
                  </button>
                )}

                <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5">
                  <button
                    type="button"
                    onClick={onStartGame}
                    className="min-h-[52px] px-7 py-3 rounded-xl bg-[#F5B841] hover:bg-[#FFC759] text-[#11152B] font-bold text-base inline-flex items-center justify-center gap-2.5 transition-all hover:-translate-y-0.5 shadow-lg shadow-[#F5B841]/20 cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    <span>{hasProgress ? 'თამაშის გაგრძელება' : 'თამაშის დაწყება'}</span>
                  </button>

                  {profile && !profile.isGuest ? (
                    <button
                      type="button"
                      onClick={onOpenProfile}
                      className="min-h-[52px] px-6 py-3 rounded-xl bg-[#1A2247]/90 hover:bg-[#242F61] border border-[#7C5CFF]/40 text-[#F4F2FF] font-semibold text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <User className="w-4 h-4 text-[#A78BFA]" />
                      <span>ჩემი პროფილი</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={onOpenAuth}
                        className="min-h-[52px] px-6 py-3 rounded-xl bg-[#1A2247]/90 hover:bg-[#242F61] border border-[#7C5CFF]/40 text-[#F4F2FF] font-semibold text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <LogIn className="w-4 h-4 text-[#A78BFA]" />
                        <span>შესვლა</span>
                      </button>

                      <button
                        type="button"
                        onClick={onGuestMode}
                        className="min-h-[52px] px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-[#DCE2FA] font-medium text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <User className="w-4 h-4 text-[#B8C0E0]" />
                        <span>სტუმრის რეჟიმი</span>
                      </button>
                    </>
                  )}
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#A9B2D6]">
                  <span>7 ინტერაქტიული ლეველი</span>
                  <span aria-hidden="true" className="text-[#56608D]">·</span>
                  <span>{profile && !profile.isGuest ? 'უსაფრთხო ანგარიში' : 'სტუმრის პროგრესი localStorage-ში'}</span>
                  <span aria-hidden="true" className="text-[#56608D]">·</span>
                  <span>სრულად ქართულ ენაზე</span>
                </div>
              </div>

              {/* Right Mascot Focal Visual */}
              <div className="lg:col-span-5 flex flex-col items-center lg:items-end">
                <div className="relative w-full max-w-[360px] animate-float-slow">
                  <div className="relative overflow-hidden rounded-3xl border border-[#8A6CFF]/35 bg-[#121833] shadow-2xl shadow-[#050814]/70">
                    <MascotPortrait size="lg" className="w-full" />
                    <div className="p-4 bg-gradient-to-t from-[#0E132B] via-[#0E132B]/95 to-transparent">
                      <p className="text-sm font-semibold text-[#F4F2FF]">ნია · SkillUp-ის მთავარი გმირი</p>
                      <p className="text-xs text-[#B6BFE3] mt-0.5">
                        შენი მეგზური 7 კუნძულზე იდეიდან გრანტამდე
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Problem & Solution Section */}
        <section id="problem-solution" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 flex">
              <div className="w-full overflow-hidden rounded-3xl border border-white/10 bg-[#121833] flex flex-col">
                {!problemImgFailed ? (
                  <img
                    src={ASSETS.studentProblem}
                    alt="დაღლილი მოსწავლე სქელ წიგნებს შორის ღამით"
                    referrerPolicy="no-referrer"
                    onError={() => setProblemImgFailed(true)}
                    className="w-full h-72 sm:h-80 lg:h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-72 sm:h-80 lg:h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1C2147] to-[#0D1126] p-8 text-center">
                    <BookOpen className="w-12 h-12 text-[#8A6CFF] mb-3" />
                    <p className="text-sm text-[#B8C0E0]">მოსაწყენი დაზეპირება მოტივაციას კლავს</p>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-semibold text-[#F5B841] mb-2">პრობლემა</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#F4F2FF] leading-snug" style={{ textWrap: 'balance' }}>
                რატომ აღარ იწვევს ტრადიციული სწავლა ინტერესს?
              </h2>
              <p className="mt-4 text-base text-[#B8C0E0] leading-relaxed">
                ბევრი მოსწავლე და სტუდენტი დიდ დროს ხარჯავს გრძელი, მოსაწყენი ტექსტების დაზეპირებაზე. პრაქტიკის, მყისიერი უკუკავშირისა და მიზნის გარეშე ცოდნა მალე ივიწყება და მოტივაციაც ქრება.
              </p>

              <div id="solution" className="mt-8 pt-8 border-t border-white/10">
                <p className="text-sm font-semibold text-[#A78BFA] mb-2">SkillUp-ის გადაწყვეტა</p>
                <h3 className="text-xl sm:text-2xl font-bold text-[#F4F2FF] leading-snug">
                  ცოდნა მოქმედებით, მისიებითა და თამაშით
                </h3>
                <p className="mt-3 text-base text-[#B8C0E0] leading-relaxed">
                  SkillUp სწავლას 2D სათავგადასავლო მოგზაურობად აქცევს. თითოეულ ეტაპზე მოთამაშე იღებს კონკრეტულ მისიას, აგროვებს მინიშნებებს, იღებს რეალურ გადაწყვეტილებებს და ხედავს საკუთარ პროგრესს ქულებისა და ვარსკვლავების სახით.
                </p>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="p-4 rounded-2xl bg-[#121833] border border-white/8">
                    <p className="font-semibold text-[#F4F2FF]">პრაქტიკული დავალებები</p>
                    <p className="text-[#9BA5CC] mt-1 leading-relaxed">
                      თეორიის ნაცვლად — 7 განსხვავებული ინტერაქტიული მექანიკა.
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#121833] border border-white/8">
                    <p className="font-semibold text-[#F4F2FF]">მუდმივი პროგრესი</p>
                    <p className="text-[#9BA5CC] mt-1 leading-relaxed">
                      ქულები, ვარსკვლავები და გახსნილი ლეველები ავტომატურად ინახება.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7 Levels Editorial Roadmap Preview */}
        <section id="levels" className="border-y border-white/8 bg-[#0D1229]">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-sm font-semibold text-[#A78BFA] mb-2">თავგადასავლის რუკა</p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#F4F2FF]">
                  7 ლეველი პრობლემიდან გრანტამდე
                </h2>
              </div>
              <button
                type="button"
                onClick={onStartGame}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#F5B841] hover:text-[#FFD166] transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
              >
                <span>რუკის გახსნა</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={onStartGame}
                  className="text-left p-5 rounded-2xl bg-[#121833] hover:bg-[#192247] border border-white/8 hover:border-[#7C5CFF]/45 transition-all cursor-pointer group flex flex-col"
                >
                  <div className="flex items-center justify-between text-xs text-[#9BA5CC] mb-3 tabular-nums">
                    <span className="font-mono text-[#F5B841]">0{lvl.id}</span>
                    <span>{lvl.locationName}</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#F4F2FF] group-hover:text-white">
                    {lvl.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#A9B2D6] leading-relaxed flex-1">
                    {lvl.mission}
                  </p>
                </button>
              ))}

              {/* Summary 8th card completing the 4x2 grid symmetrically */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-[#2A1D59] to-[#161B40] border border-[#8A6CFF]/35 flex flex-col justify-between">
                <div>
                  <Trophy className="w-7 h-7 text-[#F5B841] mb-3" />
                  <h3 className="text-lg font-bold text-[#F4F2FF]">მზად ხარ მოგზაურობისთვის?</h3>
                  <p className="mt-2 text-sm text-[#C8C3ED] leading-relaxed">
                    დააგროვე 2,100 ქულამდე და 21 ვარსკვლავი სრულ 7-ლეველიან თავგადასავალში.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onStartGame}
                  className="mt-5 min-h-[44px] w-full rounded-xl bg-[#F5B841] hover:bg-[#FFC759] text-[#11152B] font-bold text-sm transition-colors cursor-pointer"
                >
                  დაწყება ახლავე
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Original 2D Character Section */}
        <section id="character" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="rounded-3xl bg-[#121833] border border-white/10 p-6 sm:p-10 flex flex-col md:flex-row items-center gap-8 md:gap-12">
            <button
              type="button"
              onClick={handleCharacterTap}
              aria-label="დააჭირე ნიას რეაქციის სანახავად"
              className="shrink-0 w-40 h-40 rounded-3xl bg-gradient-to-b from-[#231B54] to-[#101630] border border-[#7C5CFF]/35 flex items-center justify-center hover:border-[#F5B841]/60 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5B841]"
            >
              <ExplorerSprite mood={currentMood} size={132} hopping={hopping} />
            </button>

            <div className="flex-1 text-center md:text-left">
              <p className="text-sm font-semibold text-[#F5B841]">ორიგინალური 2D პერსონაჟი</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#F4F2FF]">
                გაიცანი ნია
              </h2>
              <p className="mt-3 text-base text-[#D3DAFA] leading-relaxed min-h-[3.2rem]">
                „{MOOD_LINES[currentMood]}“
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center md:justify-start gap-4">
                <button
                  type="button"
                  onClick={handleCharacterTap}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1F2854] hover:bg-[#2A356B] text-[#F4F2FF] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Compass className="w-4 h-4 text-[#F5B841]" />
                  <span>მიესალმე ნიას</span>
                </button>
                <button
                  type="button"
                  onClick={onStartGame}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#6D4AFF] hover:bg-[#7E5EFF] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <span>თამაშის დაწყება</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Quiet Footer */}
      <footer className="border-t border-white/8 bg-[#070A18]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BrandMark size="sm" />
            <span className="text-xs text-[#8D97BF]">ისწავლე თამაშით, განვითარდი ყოველდღე</span>
          </div>

          <div className="flex items-center gap-5 text-sm">
            {hasProgress && (
              <button
                type="button"
                onClick={onOpenReset}
                className="inline-flex items-center gap-1.5 text-[#A9B2D6] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>თავიდან დაწყება</span>
              </button>
            )}
            <button
              type="button"
              onClick={onStartGame}
              className="text-[#F5B841] hover:text-[#FFD166] font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              რუკაზე გადასვლა
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
