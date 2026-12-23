import { FormEvent, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { Eye, EyeOff, Loader2, LogIn, Mail, ShieldCheck, UserPlus, X } from 'lucide-react';
import { PlayerRole } from '../types/game';
import {
  CloudUserGameData,
  auth,
  createUserRecord,
  getAuthErrorMessage,
  googleProvider,
  loadOrCreateUserRecord,
  sanitizeName,
} from '../utils/firebase';
import { MascotPortrait } from './CharacterAvatar';

type AuthMode = 'login' | 'register' | 'reset';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'register';
  onClose: () => void;
  onAuthFlowStart: () => void;
  onAuthFlowEnd: () => void;
  onAuthSuccess: (data: CloudUserGameData, isNewUser: boolean) => void;
  onContinueAsGuest: () => void;
}

const ROLES: PlayerRole[] = ['მოსწავლე', 'სტუდენტი', 'მკვლევარი'];

export function AuthModal({
  open,
  initialMode = 'login',
  onClose,
  onAuthFlowStart,
  onAuthFlowEnd,
  onAuthSuccess,
  onContinueAsGuest,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<PlayerRole>('მოსწავლე');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError('');
      setInfoMsg('');
      setPassword('');
      setConfirmPassword('');
      setShowPassword(false);
    }
  }, [open, initialMode]);

  if (!open) return null;

  const isBusy = submitting || googleLoading;

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError('');
    setInfoMsg('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isBusy) return;

    const cleanEmail = email.trim().toLowerCase();
    setError('');
    setInfoMsg('');

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail)) {
      setError('გთხოვ, შეიყვანე სწორი ელფოსტის მისამართი.');
      return;
    }

    if (mode === 'reset') {
      setSubmitting(true);
      try {
        await sendPasswordResetEmail(auth, cleanEmail);
        setInfoMsg('პაროლის აღდგენის ბმული გაიგზავნა შენს ელფოსტაზე.');
      } catch (err) {
        setError(getAuthErrorMessage(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (password.length < 6) {
      setError('პაროლი უნდა შეიცავდეს მინიმუმ 6 სიმბოლოს.');
      return;
    }

    if (mode === 'register') {
      const trimmedName = name.trim();
      if (trimmedName.length < 2) {
        setError('გთხოვ, შეიყვანე მინიმუმ 2 სიმბოლო სახელისთვის.');
        return;
      }
      if (trimmedName.length > 40) {
        setError('სახელი მაქსიმუმ 40 სიმბოლო უნდა იყოს.');
        return;
      }
      if (password !== confirmPassword) {
        setError('პაროლები ერთმანეთს არ ემთხვევა.');
        return;
      }

      setSubmitting(true);
      onAuthFlowStart();
      try {
        const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        const safeName = sanitizeName(trimmedName);
        try {
          await updateProfile(credential.user, { displayName: safeName });
        } catch {
          // Non-fatal: Firestore profile stores canonical name
        }
        const createdData = await createUserRecord(credential.user, safeName, role);
        setPassword('');
        setConfirmPassword('');
        onAuthSuccess(createdData, true);
      } catch (err) {
        setError(getAuthErrorMessage(err));
      } finally {
        onAuthFlowEnd();
        setSubmitting(false);
      }
      return;
    }

    // Login flow
    setSubmitting(true);
    onAuthFlowStart();
    try {
      const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
      const userData = await loadOrCreateUserRecord(credential.user);
      setPassword('');
      setConfirmPassword('');
      onAuthSuccess(userData, false);
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      onAuthFlowEnd();
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (isBusy) return;
    setError('');
    setInfoMsg('');
    setGoogleLoading(true);
    onAuthFlowStart();
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const userData = await loadOrCreateUserRecord(credential.user);
      setPassword('');
      setConfirmPassword('');
      onAuthSuccess(userData, false);
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      onAuthFlowEnd();
      setGoogleLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050814]/82 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl bg-[#121833] border border-[#7C5CFF]/35 shadow-2xl p-6 sm:p-7 animate-pop-in my-auto">
        <button
          type="button"
          onClick={onClose}
          disabled={isBusy}
          aria-label="დახურვა"
          className="absolute top-4 right-4 w-9 h-9 rounded-lg flex items-center justify-center text-[#A9B2D6] hover:text-white hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-4 mb-5 pr-8">
          <MascotPortrait size="sm" className="rounded-xl border border-[#7C5CFF]/40 shrink-0" />
          <div>
            <h2 id="auth-modal-title" className="text-xl font-bold text-[#F4F2FF]">
              {mode === 'register'
                ? 'ანგარიშის შექმნა'
                : mode === 'reset'
                ? 'პაროლის აღდგენა'
                : 'შესვლა SkillUp-ში'}
            </h2>
            <p className="text-xs sm:text-sm text-[#A9B2D6] mt-0.5 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#4ADE80] shrink-0" />
              <span>პროგრესი უსაფრთხოდ ინახება ანგარიშზე</span>
            </p>
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        {mode !== 'reset' && (
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#0B1024] border border-white/8 mb-5">
            <button
              type="button"
              onClick={() => switchMode('login')}
              disabled={isBusy}
              className={`min-h-[40px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#6D4AFF] text-white shadow-sm'
                  : 'text-[#A9B2D6] hover:text-white'
              }`}
            >
              შესვლა
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              disabled={isBusy}
              className={`min-h-[40px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-[#6D4AFF] text-white shadow-sm'
                  : 'text-[#A9B2D6] hover:text-white'
              }`}
            >
              რეგისტრაცია
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label htmlFor="auth-name" className="block text-sm font-medium text-[#D6DCFA] mb-1.5">
                შენი სახელი
              </label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="მაგ: გიორგი, ნინო, ანა..."
                maxLength={40}
                autoComplete="name"
                disabled={isBusy}
                className="w-full px-4 py-3 rounded-xl bg-[#0B1024] border border-[#2C3768] text-[#F4F2FF] placeholder:text-[#6D78A6] focus:outline-none focus:border-[#8A6CFF] focus:ring-2 focus:ring-[#8A6CFF]/30 transition-colors text-sm"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-sm font-medium text-[#D6DCFA] mb-1.5">
              ელფოსტა
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              placeholder="name@example.com"
              maxLength={254}
              autoComplete="email"
              disabled={isBusy}
              className="w-full px-4 py-3 rounded-xl bg-[#0B1024] border border-[#2C3768] text-[#F4F2FF] placeholder:text-[#6D78A6] focus:outline-none focus:border-[#8A6CFF] focus:ring-2 focus:ring-[#8A6CFF]/30 transition-colors text-sm"
            />
          </div>

          {mode !== 'reset' && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="auth-password" className="text-sm font-medium text-[#D6DCFA]">
                  პაროლი
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => switchMode('reset')}
                    className="text-xs text-[#A78BFA] hover:text-[#C4B5FD] cursor-pointer"
                  >
                    დაგავიწყდა პაროლი?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={mode === 'register' ? 'მინიმუმ 6 სიმბოლო' : 'შეიყვანე პაროლი'}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  disabled={isBusy}
                  className="w-full pl-4 pr-11 py-3 rounded-xl bg-[#0B1024] border border-[#2C3768] text-[#F4F2FF] placeholder:text-[#6D78A6] focus:outline-none focus:border-[#8A6CFF] focus:ring-2 focus:ring-[#8A6CFF]/30 transition-colors text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'პაროლის დამალვა' : 'პაროლის ჩვენება'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-[#9BA5CC] hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {mode === 'register' && (
            <>
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="block text-sm font-medium text-[#D6DCFA] mb-1.5"
                >
                  გაიმეორე პაროლი
                </label>
                <input
                  id="auth-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="გაიმეორე პაროლი"
                  autoComplete="new-password"
                  disabled={isBusy}
                  className="w-full px-4 py-3 rounded-xl bg-[#0B1024] border border-[#2C3768] text-[#F4F2FF] placeholder:text-[#6D78A6] focus:outline-none focus:border-[#8A6CFF] focus:ring-2 focus:ring-[#8A6CFF]/30 transition-colors text-sm"
                />
              </div>

              <div>
                <span className="block text-sm font-medium text-[#D6DCFA] mb-2">ვინ ხარ?</span>
                <div className="grid grid-cols-3 gap-2">
                  {ROLES.map((item) => {
                    const active = role === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        disabled={isBusy}
                        onClick={() => setRole(item)}
                        className={`min-h-[42px] px-2 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#6D4AFF] text-white border border-[#9E84FF]'
                            : 'bg-[#0B1024] text-[#B9C2E3] border border-[#2C3768] hover:border-[#6D4AFF]/60'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {error && (
            <p className="text-xs sm:text-sm text-[#FDA4AF] bg-[#311626] border border-[#F43F5E]/35 rounded-xl px-3.5 py-2.5 leading-relaxed">
              {error}
            </p>
          )}

          {infoMsg && (
            <p className="text-xs sm:text-sm text-[#86EFAC] bg-[#123326] border border-[#22C55E]/35 rounded-xl px-3.5 py-2.5 leading-relaxed">
              {infoMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={isBusy}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#6D4AFF] hover:bg-[#7D5CFF] text-white font-semibold transition-colors cursor-pointer shadow-lg shadow-[#6D4AFF]/25 disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : mode === 'register' ? (
              <UserPlus className="w-4 h-4" />
            ) : mode === 'reset' ? (
              <Mail className="w-4 h-4" />
            ) : (
              <LogIn className="w-4 h-4" />
            )}
            <span>
              {mode === 'register'
                ? 'რეგისტრაცია და დაწყება'
                : mode === 'reset'
                ? 'ბმულის გაგზავნა'
                : 'შესვლა'}
            </span>
          </button>

          {mode === 'reset' && (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="w-full text-sm text-[#B8C0E0] hover:text-white transition-colors cursor-pointer"
            >
              შესვლაზე დაბრუნება
            </button>
          )}
        </form>

        {mode !== 'reset' && (
          <>
            <div className="my-4 flex items-center gap-3 text-xs text-[#7E89B4]">
              <span className="h-px flex-1 bg-white/10" />
              <span>ან</span>
              <span className="h-px flex-1 bg-white/10" />
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isBusy}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#1A2247] hover:bg-[#242F61] border border-white/15 text-[#F4F2FF] font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {googleLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.9h5.4c-.2 1.2-1.4 3.6-5.4 3.6-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.2 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.6 0 9.4-4 9.4-9.5 0-.6-.1-1.1-.2-1.6H12z"
                  />
                </svg>
              )}
              <span>Google ანგარიშით შესვლა</span>
            </button>
          </>
        )}

        <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
          <span className="text-xs text-[#9BA5CC]">რეგისტრაციის გარეშე (localStorage)</span>
          <button
            type="button"
            disabled={isBusy}
            onClick={onContinueAsGuest}
            className="text-sm font-semibold text-[#F5B841] hover:text-[#FFD166] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            სტუმრის რეჟიმი
          </button>
        </div>
      </div>
    </div>
  );
}
