import { LevelProgress, StoredGameState } from '../types/game';

const STORAGE_KEY = 'skillup_game_state_v1';

export const TOTAL_LEVELS = 7;

export function createEmptyLevelProgress(): Record<number, LevelProgress> {
  const progress: Record<number, LevelProgress> = {};
  for (let i = 1; i <= TOTAL_LEVELS; i += 1) {
    progress[i] = {
      completed: false,
      bestScore: 0,
      stars: 0,
      attempts: 0,
    };
  }
  return progress;
}

export function createInitialGameState(): StoredGameState {
  return {
    profile: null,
    accounts: [],
    unlockedLevel: 1,
    levelProgress: createEmptyLevelProgress(),
    soundEnabled: true,
    lastPlayedLevel: 1,
  };
}

export function loadGameState(): StoredGameState {
  if (typeof window === 'undefined') {
    return createInitialGameState();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialGameState();

    const parsed = JSON.parse(raw) as Partial<StoredGameState>;
    const defaults = createInitialGameState();
    const mergedProgress = createEmptyLevelProgress();

    if (parsed.levelProgress && typeof parsed.levelProgress === 'object') {
      for (let i = 1; i <= TOTAL_LEVELS; i += 1) {
        const entry = parsed.levelProgress[i];
        if (entry && typeof entry === 'object') {
          mergedProgress[i] = {
            completed: Boolean(entry.completed),
            bestScore: typeof entry.bestScore === 'number' ? Math.max(0, entry.bestScore) : 0,
            stars:
              entry.stars === 1 || entry.stars === 2 || entry.stars === 3 ? entry.stars : 0,
            attempts: typeof entry.attempts === 'number' ? Math.max(0, entry.attempts) : 0,
          };
        }
      }
    }

    const unlocked =
      typeof parsed.unlockedLevel === 'number'
        ? Math.min(TOTAL_LEVELS, Math.max(1, Math.floor(parsed.unlockedLevel)))
        : 1;

    return {
      profile: parsed.profile ?? null,
      accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
      unlockedLevel: unlocked,
      levelProgress: mergedProgress,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      lastPlayedLevel:
        typeof parsed.lastPlayedLevel === 'number'
          ? Math.min(TOTAL_LEVELS, Math.max(1, Math.floor(parsed.lastPlayedLevel)))
          : defaults.lastPlayedLevel,
    };
  } catch {
    return createInitialGameState();
  }
}

export function saveGameState(state: StoredGameState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota full or unavailable — ignore silently
  }
}

export function getTotalScore(levelProgress: Record<number, LevelProgress>): number {
  let total = 0;
  for (let i = 1; i <= TOTAL_LEVELS; i += 1) {
    total += levelProgress[i]?.bestScore ?? 0;
  }
  return total;
}

export function getTotalStars(levelProgress: Record<number, LevelProgress>): number {
  let total = 0;
  for (let i = 1; i <= TOTAL_LEVELS; i += 1) {
    total += levelProgress[i]?.stars ?? 0;
  }
  return total;
}

export function getCompletedCount(levelProgress: Record<number, LevelProgress>): number {
  let count = 0;
  for (let i = 1; i <= TOTAL_LEVELS; i += 1) {
    if (levelProgress[i]?.completed) count += 1;
  }
  return count;
}

export function calculateStars(score: number, maxScore: number): 1 | 2 | 3 {
  const ratio = maxScore > 0 ? score / maxScore : 0;
  if (ratio >= 0.85) return 3;
  if (ratio >= 0.6) return 2;
  return 1;
}

export function getRankTitle(totalScore: number): string {
  if (totalScore >= 1850) return 'SkillUp-ის ლეგენდა';
  if (totalScore >= 1500) return 'განათლების არქიტექტორი';
  if (totalScore >= 1100) return 'გამბედავი სტარტაპერი';
  if (totalScore >= 600) return 'იდეების მკვლევარი';
  return 'ახალგაზრდა მოგზაური';
}

const LEVEL1_CLUES_KEY = 'skillup_level1_clues_v1';

export function loadLevel1FoundClues(validIds: readonly string[]): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LEVEL1_CLUES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const allowed = new Set(validIds);
    const unique: string[] = [];
    for (const item of parsed) {
      if (typeof item === 'string' && allowed.has(item) && !unique.includes(item)) {
        unique.push(item);
      }
    }
    return unique;
  } catch {
    return [];
  }
}

export function saveLevel1FoundClues(foundIds: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    const unique = Array.from(new Set(foundIds));
    window.localStorage.setItem(LEVEL1_CLUES_KEY, JSON.stringify(unique));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function clearLevel1FoundClues(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LEVEL1_CLUES_KEY);
  } catch {
    // Ignore storage errors
  }
}

