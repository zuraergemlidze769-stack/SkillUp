import { useEffect, useRef, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  sendEmailVerification,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { ConfirmResetModal } from './components/ConfirmResetModal';
import { LandingPage } from './components/LandingPage';
import { LevelMap } from './components/LevelMap';
import { ProfilePage } from './components/ProfilePage';
import { VictoryModal } from './components/VictoryModal';
import { Level1Problem } from './components/levels/Level1Problem';
import { Level2Idea } from './components/levels/Level2Idea';
import { Level3Product } from './components/levels/Level3Product';
import { Level4Market } from './components/levels/Level4Market';
import { Level5GTM } from './components/levels/Level5GTM';
import { Level6Business } from './components/levels/Level6Business';
import { Level7Grant } from './components/levels/Level7Grant';
import { AppView, PlayerRole, StoredGameState } from './types/game';
import {
  CloudUserGameData,
  VALID_LEVEL1_CLUES,
  auth,
  loadOrCreateUserRecord,
  sanitizeName,
  sanitizeRole,
  updateUserLastPlayedLevel,
  updateUserLevel1Clues,
  updateUserProfileInfo,
  updateUserProgress,
  updateUserSoundPreference,
} from './utils/firebase';
import { sfx } from './utils/sound';
import {
  TOTAL_LEVELS,
  clearLevel1FoundClues,
  createEmptyLevelProgress,
  getCompletedCount,
  getTotalScore,
  loadGameState,
  loadLevel1FoundClues,
  saveGameState,
  saveLevel1FoundClues,
} from './utils/storage';

export default function App() {
  // Guest progress (strictly localStorage-backed)
  const [guestState, setGuestState] = useState<StoredGameState>(() => loadGameState());
  const [guestLevel1Clues, setGuestLevel1Clues] = useState<string[]>(() =>
    loadLevel1FoundClues(VALID_LEVEL1_CLUES)
  );

  // Authenticated user progress (strictly Firestore-backed per UID)
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [cloudState, setCloudState] = useState<CloudUserGameData | null>(null);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [cloudError, setCloudError] = useState('');

  // Refs to prevent stale closure writes & race conditions during register/login/switch
  const activeUidRef = useRef<string | null>(null);
  const authFlowActiveRef = useRef<boolean>(false);
  const level1CluesRef = useRef<string[]>(guestLevel1Clues);
  const cloudStateRef = useRef<CloudUserGameData | null>(null);

  const [view, setView] = useState<AppView>('landing');
  const [selectedLevelId, setSelectedLevelId] = useState<number>(() => {
    const initial = loadGameState();
    return initial.lastPlayedLevel || initial.unlockedLevel || 1;
  });
  const [activeLevelId, setActiveLevelId] = useState<number>(1);
  const [authOpen, setAuthOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register'>('login');
  const [resetOpen, setResetOpen] = useState(false);
  const [victoryOpen, setVictoryOpen] = useState(false);

  // Keep refs synchronized
  useEffect(() => {
    cloudStateRef.current = cloudState;
  }, [cloudState]);

  // Persist guest state ONLY when in guest mode (never overwrite guest storage with cloud user data)
  useEffect(() => {
    saveGameState(guestState);
  }, [guestState]);

  // Subscribe to Firebase Auth state changes
  useEffect(() => {
    let cancelled = false;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        activeUidRef.current = user.uid;
        setFirebaseUser(user);
        setCloudError('');

        // Skip auto-create/double-read while AuthModal is explicitly handling register/login
        if (authFlowActiveRef.current) {
          if (!cancelled) setAuthReady(true);
          return;
        }

        setCloudLoading(true);
        try {
          const data = await loadOrCreateUserRecord(user);
          if (!cancelled && activeUidRef.current === user.uid) {
            setCloudState(data);
            cloudStateRef.current = data;
            level1CluesRef.current = data.level1FoundClues;
            setSelectedLevelId(data.lastPlayedLevel || data.unlockedLevel || 1);
          }
        } catch (err) {
          console.error('Failed to load user record from Firestore:', err);
          if (!cancelled) {
            setCloudError('მომხმარებლის პროგრესის ჩატვირთვა ვერ მოხერხდა. შეამოწმე ინტერნეტი და სცადე ხელახლა.');
          }
        } finally {
          if (!cancelled) {
            setCloudLoading(false);
            setAuthReady(true);
          }
        }
      } else {
        activeUidRef.current = null;
        setFirebaseUser(null);
        setCloudState(null);
        cloudStateRef.current = null;
        setCloudError('');
        const localClues = loadLevel1FoundClues(VALID_LEVEL1_CLUES);
        setGuestLevel1Clues(localClues);
        level1CluesRef.current = localClues;
        setCloudLoading(false);
        setAuthReady(true);
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  const isAuthenticated = Boolean(firebaseUser && cloudState);
  const activeOwnerKey = firebaseUser && cloudState ? firebaseUser.uid : 'guest';

  // Active derived state depending on whether user is signed in or guest
  const activeProfile = isAuthenticated && cloudState ? cloudState.profile : guestState.profile;
  const activeUnlockedLevel =
    isAuthenticated && cloudState ? cloudState.unlockedLevel : guestState.unlockedLevel;
  const activeLevelProgress =
    isAuthenticated && cloudState ? cloudState.levelProgress : guestState.levelProgress;
  const activeSoundEnabled =
    isAuthenticated && cloudState ? cloudState.soundEnabled : guestState.soundEnabled;
  const activeLevel1Clues =
    isAuthenticated && cloudState ? cloudState.level1FoundClues : guestLevel1Clues;

  const totalScore = getTotalScore(activeLevelProgress);
  const completedCount = getCompletedCount(activeLevelProgress);

  const openAuthModal = (mode: 'login' | 'register' = 'login') => {
    sfx.click(activeSoundEnabled);
    setAuthInitialMode(mode);
    setAuthOpen(true);
  };

  const openProfileView = () => {
    sfx.click(activeSoundEnabled);
    setView('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const ensureGuestProfileAndOpenMap = (asGuest?: boolean) => {
    sfx.click(activeSoundEnabled);
    if (!isAuthenticated) {
      if (asGuest || !guestState.profile) {
        setGuestState((prev) => ({
          ...prev,
          profile: {
            id: 'guest',
            name: prev.profile && prev.profile.isGuest ? prev.profile.name : 'სტუმარი',
            isGuest: true,
            role: prev.profile?.role ?? 'მოსწავლე',
            createdAt: prev.profile?.createdAt ?? new Date().toISOString(),
          },
        }));
      }
    }
    setSelectedLevelId(activeUnlockedLevel);
    setView('map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSuccess = (data: CloudUserGameData) => {
    sfx.correct(data.soundEnabled);
    activeUidRef.current = data.profile.id;
    cloudStateRef.current = data;
    level1CluesRef.current = data.level1FoundClues;
    setCloudState(data);
    setCloudError('');
    setSelectedLevelId(data.lastPlayedLevel || data.unlockedLevel || 1);
    setAuthOpen(false);
    setView('map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = async () => {
    sfx.click(activeSoundEnabled);
    try {
      activeUidRef.current = null;
      cloudStateRef.current = null;
      await signOut(auth);
      setCloudState(null);
      setCloudError('');
      const localClues = loadLevel1FoundClues(VALID_LEVEL1_CLUES);
      setGuestLevel1Clues(localClues);
      level1CluesRef.current = localClues;
      setSelectedLevelId(guestState.lastPlayedLevel || guestState.unlockedLevel || 1);
      setView('landing');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Sign out failed:', err);
    }
  };

  const handleUpdateProfile = async (name: string, role: PlayerRole) => {
    const safeName = sanitizeName(name);
    const safeRole = sanitizeRole(role);

    if (isAuthenticated && firebaseUser && cloudState) {
      await updateUserProfileInfo(firebaseUser.uid, safeName, safeRole);
      try {
        await updateProfile(firebaseUser, { displayName: safeName });
      } catch {
        // Non-fatal
      }
      setCloudState((prev) =>
        prev
          ? {
              ...prev,
              profile: { ...prev.profile, name: safeName, role: safeRole },
            }
          : prev
      );
      return;
    }

    setGuestState((prev) => ({
      ...prev,
      profile: {
        id: 'guest',
        name: safeName,
        isGuest: true,
        role: safeRole,
        createdAt: prev.profile?.createdAt ?? new Date().toISOString(),
      },
    }));
  };

  const handleSendVerificationEmail = async () => {
    if (!firebaseUser) return;
    await sendEmailVerification(firebaseUser);
  };

  const handleToggleSound = () => {
    const nextEnabled = !activeSoundEnabled;
    if (nextEnabled) sfx.click(true);

    if (isAuthenticated && firebaseUser && cloudState) {
      setCloudState((prev) => (prev ? { ...prev, soundEnabled: nextEnabled } : prev));
      void updateUserSoundPreference(firebaseUser.uid, nextEnabled).catch((err) => {
        console.error('Failed to sync sound preference:', err);
      });
      return;
    }

    setGuestState((prev) => ({ ...prev, soundEnabled: nextEnabled }));
  };

  const handlePlayLevel = (levelId: number) => {
    if (levelId > activeUnlockedLevel) return;
    sfx.hop(activeSoundEnabled);
    setActiveLevelId(levelId);
    setSelectedLevelId(levelId);

    if (isAuthenticated && firebaseUser && cloudState) {
      setCloudState((prev) => (prev ? { ...prev, lastPlayedLevel: levelId } : prev));
      void updateUserLastPlayedLevel(firebaseUser.uid, levelId).catch((err) => {
        console.error('Failed to sync last played level:', err);
      });
    } else {
      setGuestState((prev) => ({ ...prev, lastPlayedLevel: levelId }));
    }

    setView('level');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLevel1FoundCluesChange = (clues: string[]) => {
    const unique = Array.from(new Set(clues.filter((id) => VALID_LEVEL1_CLUES.includes(id))));
    level1CluesRef.current = unique;

    if (isAuthenticated && firebaseUser && cloudState) {
      setCloudState((prev) => (prev ? { ...prev, level1FoundClues: unique } : prev));
      void updateUserLevel1Clues(firebaseUser.uid, unique).catch((err) => {
        console.error('Failed to sync Level 1 clues:', err);
      });
      return;
    }

    saveLevel1FoundClues(unique);
    setGuestLevel1Clues(unique);
  };

  const handleLevelComplete = (levelId: number, score: number, stars: 1 | 2 | 3) => {
    const safeScore = Math.min(300, Math.max(0, Math.round(score)));

    if (isAuthenticated && firebaseUser && cloudStateRef.current) {
      const prev = cloudStateRef.current;
      const current = prev.levelProgress[levelId] ?? {
        completed: false,
        bestScore: 0,
        stars: 0,
        attempts: 0,
      };
      const nextUnlocked = Math.min(TOTAL_LEVELS, Math.max(prev.unlockedLevel, levelId + 1));
      const nextProgress = {
        ...prev.levelProgress,
        [levelId]: {
          completed: true,
          bestScore: Math.max(current.bestScore, safeScore),
          stars: Math.max(current.stars, stars) as 0 | 1 | 2 | 3,
          attempts: current.attempts + 1,
        },
      };
      const latestClues = level1CluesRef.current;
      const nextCloud: CloudUserGameData = {
        ...prev,
        unlockedLevel: nextUnlocked,
        lastPlayedLevel: nextUnlocked,
        levelProgress: nextProgress,
        level1FoundClues: latestClues,
      };
      cloudStateRef.current = nextCloud;
      setCloudState(nextCloud);

      void updateUserProgress(firebaseUser.uid, {
        unlockedLevel: nextUnlocked,
        lastPlayedLevel: nextUnlocked,
        levelProgress: nextProgress,
        level1FoundClues: latestClues,
      }).catch((err) => {
        console.error('Failed to save progress to Firestore:', err);
      });
      return;
    }

    setGuestState((prev) => {
      const current = prev.levelProgress[levelId] ?? {
        completed: false,
        bestScore: 0,
        stars: 0,
        attempts: 0,
      };
      const nextUnlocked = Math.min(TOTAL_LEVELS, Math.max(prev.unlockedLevel, levelId + 1));

      return {
        ...prev,
        unlockedLevel: nextUnlocked,
        lastPlayedLevel: nextUnlocked,
        levelProgress: {
          ...prev.levelProgress,
          [levelId]: {
            completed: true,
            bestScore: Math.max(current.bestScore, safeScore),
            stars: Math.max(current.stars, stars) as 0 | 1 | 2 | 3,
            attempts: current.attempts + 1,
          },
        },
      };
    });
  };

  const handleNextLevel = () => {
    sfx.click(activeSoundEnabled);
    if (activeLevelId < TOTAL_LEVELS) {
      const nextId = activeLevelId + 1;
      setActiveLevelId(nextId);
      setSelectedLevelId(nextId);
      setView('level');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setView('map');
      setVictoryOpen(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleConfirmReset = () => {
    sfx.click(activeSoundEnabled);
    const emptyProgress = createEmptyLevelProgress();
    level1CluesRef.current = [];

    if (isAuthenticated && firebaseUser && cloudState) {
      const resetCloud: CloudUserGameData = {
        ...cloudState,
        unlockedLevel: 1,
        lastPlayedLevel: 1,
        levelProgress: emptyProgress,
        level1FoundClues: [],
      };
      cloudStateRef.current = resetCloud;
      setCloudState(resetCloud);

      void updateUserProgress(firebaseUser.uid, {
        unlockedLevel: 1,
        lastPlayedLevel: 1,
        levelProgress: emptyProgress,
        level1FoundClues: [],
      }).catch((err) => {
        console.error('Failed to reset progress in Firestore:', err);
      });
    } else {
      clearLevel1FoundClues();
      setGuestLevel1Clues([]);
      setGuestState((prev) => ({
        ...prev,
        unlockedLevel: 1,
        lastPlayedLevel: 1,
        levelProgress: emptyProgress,
      }));
    }

    setSelectedLevelId(1);
    setActiveLevelId(1);
    setResetOpen(false);
    setVictoryOpen(false);
    setView('map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Initial auth loading gate so there is never a flash of wrong account state
  if (!authReady || cloudLoading) {
    return (
      <div className="min-h-screen bg-[#090D1F] text-[#F4F2FF] flex flex-col items-center justify-center gap-3 p-6">
        <Loader2 className="w-8 h-8 text-[#F5B841] animate-spin" />
        <p className="text-sm text-[#B8C0E0]">SkillUp იტვირთება...</p>
      </div>
    );
  }

  const levelProps = {
    soundEnabled: activeSoundEnabled,
    onComplete: handleLevelComplete,
    onBackToMap: () => {
      sfx.click(activeSoundEnabled);
      setSelectedLevelId(activeLevelId);
      setView('map');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    onNextLevel: handleNextLevel,
    onToggleSound: handleToggleSound,
  };

  return (
    <>
      {cloudError && (
        <div
          role="alert"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:max-w-md z-50 rounded-2xl bg-[#311626] border border-[#F43F5E]/45 text-[#FDA4AF] px-4 py-3 text-xs sm:text-sm shadow-2xl flex items-center justify-between gap-3"
        >
          <span>{cloudError}</span>
          <button
            type="button"
            onClick={() => setCloudError('')}
            className="text-white/80 hover:text-white font-semibold shrink-0 cursor-pointer"
          >
            დახურვა
          </button>
        </div>
      )}

      {view === 'landing' && (
        <LandingPage
          profile={activeProfile}
          totalScore={totalScore}
          completedCount={completedCount}
          onStartGame={() => ensureGuestProfileAndOpenMap(false)}
          onOpenAuth={() => openAuthModal('login')}
          onOpenProfile={openProfileView}
          onGuestMode={() => ensureGuestProfileAndOpenMap(true)}
          onOpenReset={() => {
            sfx.click(activeSoundEnabled);
            setResetOpen(true);
          }}
          onSpriteClick={() => sfx.hop(activeSoundEnabled)}
        />
      )}

      {view === 'map' && (
        <LevelMap
          profile={activeProfile}
          unlockedLevel={activeUnlockedLevel}
          levelProgress={activeLevelProgress}
          selectedLevelId={selectedLevelId}
          soundEnabled={activeSoundEnabled}
          onSelectLevel={(id) => {
            sfx.click(activeSoundEnabled);
            setSelectedLevelId(id);
          }}
          onPlayLevel={handlePlayLevel}
          onBackHome={() => {
            sfx.click(activeSoundEnabled);
            setView('landing');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenProfile={openProfileView}
          onToggleSound={handleToggleSound}
          onOpenReset={() => {
            sfx.click(activeSoundEnabled);
            setResetOpen(true);
          }}
          onOpenVictory={() => {
            sfx.levelComplete(activeSoundEnabled);
            setVictoryOpen(true);
          }}
        />
      )}

      {view === 'profile' && (
        <ProfilePage
          profile={activeProfile}
          unlockedLevel={activeUnlockedLevel}
          levelProgress={activeLevelProgress}
          soundEnabled={activeSoundEnabled}
          onBackToMap={() => {
            sfx.click(activeSoundEnabled);
            setView('map');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onBackHome={() => {
            sfx.click(activeSoundEnabled);
            setView('landing');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onPlayLevel={handlePlayLevel}
          onToggleSound={handleToggleSound}
          onOpenAuth={openAuthModal}
          onSignOut={() => {
            void handleSignOut();
          }}
          onOpenReset={() => {
            sfx.click(activeSoundEnabled);
            setResetOpen(true);
          }}
          onUpdateProfile={handleUpdateProfile}
          onSendVerificationEmail={handleSendVerificationEmail}
        />
      )}

      {view === 'level' && activeLevelId === 1 && (
        <Level1Problem
          key={activeOwnerKey}
          initialFoundClues={activeLevel1Clues}
          onFoundCluesChange={handleLevel1FoundCluesChange}
          {...levelProps}
        />
      )}
      {view === 'level' && activeLevelId === 2 && <Level2Idea key={`${activeOwnerKey}-2`} {...levelProps} />}
      {view === 'level' && activeLevelId === 3 && <Level3Product key={`${activeOwnerKey}-3`} {...levelProps} />}
      {view === 'level' && activeLevelId === 4 && <Level4Market key={`${activeOwnerKey}-4`} {...levelProps} />}
      {view === 'level' && activeLevelId === 5 && <Level5GTM key={`${activeOwnerKey}-5`} {...levelProps} />}
      {view === 'level' && activeLevelId === 6 && <Level6Business key={`${activeOwnerKey}-6`} {...levelProps} />}
      {view === 'level' && activeLevelId === 7 && <Level7Grant key={`${activeOwnerKey}-7`} {...levelProps} />}

      <AuthModal
        open={authOpen}
        initialMode={authInitialMode}
        onClose={() => setAuthOpen(false)}
        onAuthFlowStart={() => {
          authFlowActiveRef.current = true;
        }}
        onAuthFlowEnd={() => {
          authFlowActiveRef.current = false;
        }}
        onAuthSuccess={(data) => handleAuthSuccess(data)}
        onContinueAsGuest={() => {
          setAuthOpen(false);
          ensureGuestProfileAndOpenMap(true);
        }}
      />

      <ConfirmResetModal
        open={resetOpen}
        onCancel={() => setResetOpen(false)}
        onConfirm={handleConfirmReset}
      />

      <VictoryModal
        open={victoryOpen}
        profile={activeProfile}
        levelProgress={activeLevelProgress}
        onClose={() => setVictoryOpen(false)}
        onRestart={() => {
          setVictoryOpen(false);
          setResetOpen(true);
        }}
      />
    </>
  );
}
