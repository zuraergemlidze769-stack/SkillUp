export type AppView = 'landing' | 'map' | 'level' | 'profile';

export type CharacterMood = 'idle' | 'happy' | 'thinking' | 'excited' | 'sad';

export type PlayerRole = 'მოსწავლე' | 'სტუდენტი' | 'მკვლევარი';

export interface PlayerProfile {
  id: string;
  name: string;
  email?: string;
  emailVerified?: boolean;
  isGuest: boolean;
  role: PlayerRole;
  createdAt: string;
}

export interface LevelProgress {
  completed: boolean;
  bestScore: number;
  stars: 0 | 1 | 2 | 3;
  attempts: number;
}

export interface StoredGameState {
  profile: PlayerProfile | null;
  accounts: PlayerProfile[];
  unlockedLevel: number; // 1..7
  levelProgress: Record<number, LevelProgress>;
  soundEnabled: boolean;
  lastPlayedLevel: number;
}

export interface LevelDefinition {
  id: number;
  slug: string;
  title: string;
  shortTitle: string;
  locationName: string;
  mission: string;
  storyIntro: string;
  takeaway: string;
  maxScore: number;
  mapX: number; // percentage across level_map_bg
  mapY: number; // percentage down level_map_bg
}
