import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  getAuth,
} from 'firebase/auth';
import {
  Timestamp,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { LevelProgress, PlayerProfile, PlayerRole } from '../types/game';
import {
  TOTAL_LEVELS,
  createEmptyLevelProgress,
  getCompletedCount,
  getTotalScore,
} from './storage';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export const VALID_ROLES: readonly PlayerRole[] = ['მოსწავლე', 'სტუდენტი', 'მკვლევარი'];
export const VALID_LEVEL1_CLUES: readonly string[] = ['books', 'student', 'window', 'notes'];

export function sanitizeName(raw: string, fallback = 'მოთამაშე'): string {
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  const safe = trimmed.length >= 2 ? trimmed : fallback;
  return safe.slice(0, 40);
}

export function sanitizeRole(raw: unknown): PlayerRole {
  if (raw === 'მოსწავლე' || raw === 'სტუდენტი' || raw === 'მკვლევარი') {
    return raw;
  }
  return 'მოსწავლე';
}

export function sanitizeLevelProgress(
  raw: Record<string, unknown> | Record<number, LevelProgress> | undefined
): Record<string, LevelProgress> {
  const normalized: Record<string, LevelProgress> = {};
  for (let i = 1; i <= TOTAL_LEVELS; i += 1) {
    const key = String(i);
    const entry = (raw as Record<string, Partial<LevelProgress>> | undefined)?.[key] ??
      (raw as Record<number, Partial<LevelProgress>> | undefined)?.[i];
    const bestScore =
      typeof entry?.bestScore === 'number' && Number.isFinite(entry.bestScore)
        ? Math.min(300, Math.max(0, Math.round(entry.bestScore)))
        : 0;
    const rawStars =
      typeof entry?.stars === 'number' && Number.isFinite(entry.stars)
        ? Math.round(entry.stars)
        : 0;
    const stars = (rawStars >= 0 && rawStars <= 3 ? rawStars : 0) as 0 | 1 | 2 | 3;
    const attempts =
      typeof entry?.attempts === 'number' && Number.isFinite(entry.attempts)
        ? Math.min(100000, Math.max(0, Math.round(entry.attempts)))
        : 0;
    normalized[key] = {
      completed: Boolean(entry?.completed),
      bestScore,
      stars,
      attempts,
    };
  }
  return normalized;
}

export function sanitizeLevel1Clues(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const allowed = new Set(VALID_LEVEL1_CLUES);
  const result: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && allowed.has(item) && !result.includes(item)) {
      result.push(item);
      if (result.length >= 4) break;
    }
  }
  return result;
}

function progressMapToNumeric(
  progressMap: Record<string, LevelProgress>
): Record<number, LevelProgress> {
  const numeric = createEmptyLevelProgress();
  for (let i = 1; i <= TOTAL_LEVELS; i += 1) {
    numeric[i] = progressMap[String(i)] ?? numeric[i];
  }
  return numeric;
}

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export interface CloudUserGameData {
  profile: PlayerProfile;
  unlockedLevel: number;
  lastPlayedLevel: number;
  soundEnabled: boolean;
  levelProgress: Record<number, LevelProgress>;
  level1FoundClues: string[];
}

export async function createUserRecord(
  user: User,
  displayName?: string,
  role: PlayerRole = 'მოსწავლე'
): Promise<CloudUserGameData> {
  const uid = user.uid;
  const fallbackFromEmail = user.email ? user.email.split('@')[0] : 'მოთამაშე';
  const safeName = sanitizeName(displayName || user.displayName || fallbackFromEmail);
  const safeRole = sanitizeRole(role);
  const safeEmail = (user.email ?? '').trim().toLowerCase().slice(0, 254);

  const emptyProgress = sanitizeLevelProgress(createEmptyLevelProgress());
  const userPath = `users/${uid}`;
  const privatePath = `users/${uid}/private/account`;

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', uid), {
      uid,
      name: safeName,
      role: safeRole,
      unlockedLevel: 1,
      lastPlayedLevel: 1,
      totalScore: 0,
      completedCount: 0,
      soundEnabled: true,
      levelProgress: emptyProgress,
      level1FoundClues: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (safeEmail && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(safeEmail)) {
      batch.set(doc(db, 'users', uid, 'private', 'account'), {
        uid,
        email: safeEmail,
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${userPath} & ${privatePath}`);
  }

  return {
    profile: {
      id: uid,
      name: safeName,
      email: safeEmail || undefined,
      emailVerified: user.emailVerified,
      isGuest: false,
      role: safeRole,
      createdAt: new Date().toISOString(),
    },
    unlockedLevel: 1,
    lastPlayedLevel: 1,
    soundEnabled: true,
    levelProgress: progressMapToNumeric(emptyProgress),
    level1FoundClues: [],
  };
}

export async function loadOrCreateUserRecord(user: User): Promise<CloudUserGameData> {
  const uid = user.uid;
  const userRef = doc(db, 'users', uid);
  const privateRef = doc(db, 'users', uid, 'private', 'account');

  let userSnap;
  try {
    userSnap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
  }

  if (!userSnap.exists()) {
    return createUserRecord(user);
  }

  const data = userSnap.data();
  let email = user.email ?? undefined;

  try {
    const privateSnap = await getDoc(privateRef);
    if (privateSnap.exists()) {
      const pData = privateSnap.data();
      if (typeof pData.email === 'string' && pData.email.trim()) {
        email = pData.email.trim();
      }
    }
  } catch {
    // Email fallback from Firebase Auth user object if private record absent
  }

  const sanitizedMap = sanitizeLevelProgress(data.levelProgress as Record<string, unknown>);
  const createdAtDate =
    data.createdAt instanceof Timestamp
      ? data.createdAt.toDate().toISOString()
      : new Date().toISOString();

  return {
    profile: {
      id: uid,
      name: sanitizeName(typeof data.name === 'string' ? data.name : user.displayName || 'მოთამაშე'),
      email,
      emailVerified: user.emailVerified,
      isGuest: false,
      role: sanitizeRole(data.role),
      createdAt: createdAtDate,
    },
    unlockedLevel: clampInt(Number(data.unlockedLevel ?? 1), 1, TOTAL_LEVELS),
    lastPlayedLevel: clampInt(Number(data.lastPlayedLevel ?? 1), 1, TOTAL_LEVELS),
    soundEnabled: typeof data.soundEnabled === 'boolean' ? data.soundEnabled : true,
    levelProgress: progressMapToNumeric(sanitizedMap),
    level1FoundClues: sanitizeLevel1Clues(data.level1FoundClues),
  };
}

export async function updateUserProfileInfo(
  uid: string,
  name: string,
  role: PlayerRole
): Promise<void> {
  const safeName = sanitizeName(name);
  const safeRole = sanitizeRole(role);
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      name: safeName,
      role: safeRole,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserSoundPreference(
  uid: string,
  soundEnabled: boolean
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      soundEnabled: Boolean(soundEnabled),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserLastPlayedLevel(
  uid: string,
  levelId: number
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      lastPlayedLevel: clampInt(levelId, 1, TOTAL_LEVELS),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserLevel1Clues(
  uid: string,
  clues: string[]
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      level1FoundClues: sanitizeLevel1Clues(clues),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserProgress(
  uid: string,
  payload: {
    unlockedLevel: number;
    lastPlayedLevel: number;
    levelProgress: Record<number, LevelProgress>;
    level1FoundClues: string[];
  }
): Promise<void> {
  const sanitizedMap = sanitizeLevelProgress(payload.levelProgress);
  const numeric = progressMapToNumeric(sanitizedMap);
  const totalScore = clampInt(getTotalScore(numeric), 0, TOTAL_LEVELS * 300);
  const completedCount = clampInt(getCompletedCount(numeric), 0, TOTAL_LEVELS);
  const path = `users/${uid}`;

  try {
    await updateDoc(doc(db, 'users', uid), {
      unlockedLevel: clampInt(payload.unlockedLevel, 1, TOTAL_LEVELS),
      lastPlayedLevel: clampInt(payload.lastPlayedLevel, 1, TOTAL_LEVELS),
      totalScore,
      completedCount,
      levelProgress: sanitizedMap,
      level1FoundClues: sanitizeLevel1Clues(payload.level1FoundClues),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function getAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: string }).code)
      : '';

  switch (code) {
    case 'auth/invalid-email':
      return 'ელფოსტის ფორმატი არასწორია.';
    case 'auth/missing-password':
      return 'გთხოვ, შეიყვანე პაროლი.';
    case 'auth/user-disabled':
      return 'ეს ანგარიში დროებით დაბლოკილია.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'ელფოსტა ან პაროლი არასწორია.';
    case 'auth/email-already-in-use':
      return 'ეს ელფოსტა უკვე რეგისტრირებულია. სცადე შესვლა.';
    case 'auth/account-exists-with-different-credential':
      return 'ეს ელფოსტა უკვე დაკავშირებულია სხვა შესვლის მეთოდთან.';
    case 'auth/weak-password':
      return 'პაროლი უნდა შეიცავდეს მინიმუმ 6 სიმბოლოს.';
    case 'auth/too-many-requests':
      return 'ზედმეტად ბევრი მცდელობაა. გთხოვ, ცოტა ხნით მოიცადე.';
    case 'auth/network-request-failed':
      return 'ინტერნეტთან კავშირი ვერ მოხერხდა. შეამოწმე ქსელი.';
    case 'auth/popup-closed-by-user':
      return 'შესვლის ფანჯარა დაიხურა.';
    case 'auth/popup-blocked':
      return 'ბრაუზერმა დაბლოკა შესვლის ფანჯარა. დაუშვი pop-up ფანჯრები ამ საიტისთვის.';
    case 'auth/cancelled-popup-request':
      return 'შესვლის მოთხოვნა გაუქმდა.';
    case 'auth/unauthorized-domain':
      return 'ეს დომენი ჯერ არ არის დამატებული Firebase Authentication → Settings → Authorized domains სიაში.';
    case 'auth/operation-not-allowed':
      return 'ელფოსტითა და პაროლით შესვლა Firebase კონსოლში ჯერ ჩასართავია (Authentication → Sign-in method → Email/Password). მანამდე შეგიძლია შეხვიდე Google-ით ან სტუმრის რეჟიმით.';
    default: {
      if (error instanceof Error && error.message.includes('"operationType"')) {
        return 'მონაცემთა ბაზასთან დაკავშირება ვერ მოხერხდა. შეამოწმე ინტერნეტი და სცადე ხელახლა.';
      }
      return 'შესვლა ვერ მოხერხდა. გთხოვ, სცადე ხელახლა.';
    }
  }
}
