import { useEffect, useState } from 'react';
import { ArrowLeft, Check, KeyRound, Loader2, Mail, X } from 'lucide-react';
import {
  GoogleAuthProvider,
  browserPopupRedirectResolver,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../firebaseConfig';
import { Language, UserProfile } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { firebaseSim } from '../services/mockFirebaseService';
import { isEmailIdentifier, normalizeUsername, validateUsername } from '../utils/appLogic';

type AuthView = 'main' | 'forgot' | 'set-username';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  reason?: 'default' | 'chat';
  initialUserNeedsUsername?: boolean;
  onSuccess: (user: UserProfile) => void;
  onNotify: (
    title: string,
    tone: 'info' | 'success' | 'warning' | 'error',
    options?: { description?: string; copyValue?: string }
  ) => void;
}

function getFirebaseErrorMessage(
  err: unknown,
  t: (typeof TRANSLATIONS)['en']
): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';
  const message =
    typeof err === 'object' && err !== null && 'message' in err
      ? String((err as { message?: unknown }).message || '').toLowerCase()
      : '';

  if (code === 'auth/missing-initial-state' || message.includes('missing initial state')) {
    return t.errors.missingInitialState;
  }

  switch (code) {
    case 'auth/invalid-email':
      return t.errors.invalidEmail;
    case 'auth/email-already-in-use':
      return t.errors.userExists;
    case 'auth/weak-password':
      return t.errors.shortPassword;
    case 'auth/user-not-found':
      return t.errors.userNotFound;
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return t.errors.wrongPassword;
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return t.errors.popupClosed;
    case 'auth/popup-blocked':
      return t.errors.popupBlocked;
    case 'auth/unauthorized-domain':
      return t.errors.unauthorizedDomain;
    case 'auth/operation-not-allowed':
      return t.errors.providerDisabled;
    case 'auth/too-many-requests':
      return t.errors.tooManyRequests;
    case 'auth/network-request-failed':
      return t.errors.networkError;
    default:
      return t.errors.authGeneric;
  }
}

export function AuthModal({
  open,
  onClose,
  lang,
  reason = 'default',
  initialUserNeedsUsername = false,
  onSuccess,
  onNotify,
}: AuthModalProps) {
  const t = TRANSLATIONS[lang];

  const [view, setView] = useState<AuthView>('main');
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [usernameInput, setUsernameInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setErrorMsg('');
      setResetSent(false);
      setSubmitting(false);
      setView(initialUserNeedsUsername ? 'set-username' : 'main');
    }
  }, [open, initialUserNeedsUsername]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && view !== 'set-username' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, view, submitting, onClose]);

  if (!open) return null;

  const suggestUsernameFromIdentity = (raw: string) =>
    normalizeUsername(raw.split('@')[0].replace(/[^a-z0-9_]+/gi, '_')).slice(0, 18);

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const credential = await signInWithPopup(auth, provider, browserPopupRedirectResolver);
      const { user, needsUsername } = firebaseSim.syncAuthenticatedFirebaseUser(
        credential.user,
        undefined,
        lang
      );
      if (needsUsername) {
        setUsernameInput(
          suggestUsernameFromIdentity(credential.user.email || credential.user.displayName || '')
        );
        setView('set-username');
      } else {
        onSuccess(user);
        onClose();
      }
    } catch (err) {
      setErrorMsg(getFirebaseErrorMessage(err, t));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedEmail = email.trim().toLowerCase();
    if (!isEmailIdentifier(trimmedEmail)) {
      setErrorMsg(t.errors.invalidEmail);
      return;
    }

    if (authTab === 'signup') {
      if (!fullName.trim()) {
        setErrorMsg(t.errors.requiredName);
        return;
      }
      if (password.length < 6) {
        setErrorMsg(t.errors.shortPassword);
        return;
      }
    } else if (!password) {
      setErrorMsg(t.errors.wrongPassword);
      return;
    }

    setSubmitting(true);
    try {
      if (authTab === 'login') {
        const credential = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        const { user, needsUsername } = firebaseSim.syncAuthenticatedFirebaseUser(
          credential.user,
          undefined,
          lang
        );
        if (needsUsername) {
          setUsernameInput(
            suggestUsernameFromIdentity(
              credential.user.displayName || credential.user.email || ''
            )
          );
          setView('set-username');
        } else {
          onSuccess(user);
          onClose();
        }
      } else {
        const credential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        const cleanName = fullName.trim();
        await updateProfile(credential.user, { displayName: cleanName });
        firebaseSim.syncAuthenticatedFirebaseUser(credential.user, cleanName, lang);
        setUsernameInput(suggestUsernameFromIdentity(cleanName || trimmedEmail));
        setView('set-username');
      }
    } catch (err) {
      setErrorMsg(getFirebaseErrorMessage(err, t));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setResetSent(false);

    const trimmedEmail = email.trim().toLowerCase();
    if (!isEmailIdentifier(trimmedEmail)) {
      setErrorMsg(t.errors.invalidEmail);
      return;
    }

    setSubmitting(true);
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setResetSent(true);
      onNotify(t.auth.resetEmailSentTitle, 'success', {
        description: t.auth.resetEmailSentDesc(trimmedEmail),
      });
    } catch (err) {
      setErrorMsg(getFirebaseErrorMessage(err, t));
    } finally {
      setSubmitting(false);
    }
  };

  const liveUsernameCheck = usernameInput.trim()
    ? validateUsername(
        usernameInput,
        firebaseSim.getAllUsernames(),
        firebaseSim.getCurrentUser()?.username
      )
    : null;

  const handleClaimUsername = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const res = firebaseSim.claimUniqueUsername(usernameInput, lang);
    if (!res.ok || !res.user) {
      setErrorMsg(t.errors[res.errorKey || 'usernameInvalid']);
      return;
    }
    onSuccess(res.user);
    onClose();
  };

  const headerTitle =
    view === 'forgot'
      ? t.auth.forgotTitle
      : view === 'set-username'
        ? t.auth.usernameTitle
        : authTab === 'signup'
          ? t.auth.signupTitle
          : t.auth.loginTitle;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && view !== 'set-username' && !submitting) onClose();
      }}
    >
      <div className="bg-white w-full sm:max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl shadow-2xl p-6 animate-modal-in">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            {view === 'forgot' && (
              <button
                type="button"
                onClick={() => {
                  setErrorMsg('');
                  setResetSent(false);
                  setView('main');
                }}
                aria-label={t.auth.backBtn}
                disabled={submitting}
                className="w-8 h-8 rounded-lg hover:bg-[#F6F7F9] flex items-center justify-center text-[#525866] cursor-pointer disabled:opacity-50"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <h2 id="auth-modal-title" className="text-xl font-bold text-[#111827]">
              {headerTitle}
            </h2>
          </div>

          {view !== 'set-username' && (
            <button
              type="button"
              onClick={onClose}
              aria-label={t.orders.close}
              disabled={submitting}
              className="w-8 h-8 rounded-lg hover:bg-[#F6F7F9] text-[#525866] flex items-center justify-center cursor-pointer disabled:opacity-50"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {reason === 'chat' && view === 'main' && (
          <p className="mt-3 rounded-xl bg-[#0F5C4D]/8 text-[#0F5C4D] px-3.5 py-2.5 text-xs font-medium leading-relaxed">
            {t.auth.chatGateNotice}
          </p>
        )}

        {/* Main Real Firebase Auth View */}
        {view === 'main' && (
          <div className="mt-4 space-y-4">
            <p className="text-xs text-[#525866] leading-relaxed">{t.auth.subtitle}</p>

            {/* Real Firebase signInWithPopup(auth, new GoogleAuthProvider()) */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={submitting}
              className="w-full min-h-[46px] px-4 rounded-xl border border-[#D0D5DD] hover:border-[#111827]/40 bg-white hover:bg-[#F9FAFB] disabled:opacity-60 text-sm font-semibold text-[#111827] flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#0F5C4D]" aria-hidden="true" />
              ) : (
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              )}
              <span>{t.auth.continueGoogle}</span>
            </button>

            <div className="relative flex items-center py-1">
              <div className="flex-1 border-t border-[#E4E7EC]" />
              <span className="px-3 text-xs text-[#6B7280]">{t.auth.orDivider}</span>
              <div className="flex-1 border-t border-[#E4E7EC]" />
            </div>

            {/* Login / Sign-Up Segmented Tabs */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#F6F7F9] rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  setErrorMsg('');
                }}
                disabled={submitting}
                aria-pressed={authTab === 'login'}
                className={`min-h-[38px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  authTab === 'login'
                    ? 'bg-white text-[#111827] shadow-sm'
                    : 'text-[#525866] hover:text-[#111827]'
                }`}
              >
                {t.auth.tabLogin}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('signup');
                  setErrorMsg('');
                }}
                disabled={submitting}
                aria-pressed={authTab === 'signup'}
                className={`min-h-[38px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  authTab === 'signup'
                    ? 'bg-white text-[#111827] shadow-sm'
                    : 'text-[#525866] hover:text-[#111827]'
                }`}
              >
                {t.auth.tabSignup}
              </button>
            </div>

            <form onSubmit={handleEmailPasswordSubmit} className="space-y-3.5" noValidate>
              {authTab === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-fullname"
                    className="block text-xs font-medium text-[#525866] mb-1"
                  >
                    {t.auth.fullNameLabel}
                  </label>
                  <input
                    id="auth-fullname"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t.auth.fullNamePlaceholder}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#D0D5DD] focus:border-[#0F5C4D] text-sm outline-none"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-medium text-[#525866] mb-1"
                >
                  {t.auth.emailLabel}
                </label>
                <div className="relative">
                  <Mail
                    className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.auth.emailPlaceholder}
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#D0D5DD] focus:border-[#0F5C4D] text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="auth-password" className="text-xs font-medium text-[#525866]">
                    {t.auth.passwordLabel}
                  </label>
                  {authTab === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg('');
                        setResetSent(false);
                        setView('forgot');
                      }}
                      className="text-xs font-medium text-[#0F5C4D] hover:underline cursor-pointer"
                    >
                      {t.auth.forgotLink}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <KeyRound
                    className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-password"
                    type="password"
                    autoComplete={authTab === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.auth.passwordPlaceholder}
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#D0D5DD] focus:border-[#0F5C4D] text-sm outline-none"
                  />
                </div>
              </div>

              {errorMsg && (
                <p role="alert" className="text-xs font-medium text-[#B91C1C] leading-relaxed">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[46px] rounded-xl bg-[#0F5C4D] hover:bg-[#0A463A] disabled:opacity-60 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>
                  {submitting
                    ? t.auth.submittingBtn
                    : authTab === 'signup'
                      ? t.auth.signupBtn
                      : t.auth.loginBtn}
                </span>
              </button>
            </form>
          </div>
        )}

        {/* Real Firebase Forgot Password Email Reset */}
        {view === 'forgot' && (
          <form onSubmit={handleForgotPassword} className="mt-4 space-y-4" noValidate>
            <p className="text-xs text-[#525866] leading-relaxed">{t.auth.forgotDesc}</p>

            <div>
              <label
                htmlFor="forgot-email"
                className="block text-xs font-medium text-[#525866] mb-1"
              >
                {t.auth.emailLabel}
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="forgot-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.auth.emailPlaceholder}
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#D0D5DD] focus:border-[#0F5C4D] text-sm outline-none"
                />
              </div>
            </div>

            {resetSent && (
              <div className="rounded-xl bg-[#0F5C4D]/10 text-[#0F5C4D] px-3.5 py-3 text-xs leading-relaxed">
                <p className="font-semibold flex items-center gap-1.5">
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {t.auth.resetEmailSentTitle}
                </p>
                <p className="mt-1">{t.auth.resetEmailSentDesc(email.trim().toLowerCase())}</p>
              </div>
            )}

            {errorMsg && (
              <p role="alert" className="text-xs font-medium text-[#B91C1C] leading-relaxed">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[46px] rounded-xl bg-[#0F5C4D] hover:bg-[#0A463A] disabled:opacity-60 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>{submitting ? t.auth.submittingBtn : t.auth.sendResetEmailBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setErrorMsg('');
                setResetSent(false);
                setView('main');
              }}
              className="w-full text-xs font-semibold text-[#0F5C4D] hover:underline cursor-pointer"
            >
              {t.auth.backToLoginBtn}
            </button>
          </form>
        )}

        {/* Required Unique @username Setup */}
        {view === 'set-username' && (
          <form onSubmit={handleClaimUsername} className="mt-4 space-y-4">
            <p className="text-xs text-[#525866] leading-relaxed">{t.auth.usernameHint}</p>
            <div>
              <label
                htmlFor="claim-username-input"
                className="block text-xs font-medium text-[#525866] mb-1"
              >
                {t.auth.usernameLabel}
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#0F5C4D]">
                  @
                </span>
                <input
                  id="claim-username-input"
                  type="text"
                  value={usernameInput}
                  onChange={(e) => {
                    setUsernameInput(e.target.value.replace(/^@+/, '').toLowerCase());
                    setErrorMsg('');
                  }}
                  placeholder={t.auth.usernamePlaceholder}
                  autoFocus
                  className="w-full h-11 pl-8 pr-3.5 rounded-xl border border-[#D0D5DD] focus:border-[#0F5C4D] text-sm font-medium outline-none"
                />
              </div>

              {liveUsernameCheck && !errorMsg && (
                <p
                  className={`mt-1.5 text-xs font-medium flex items-center gap-1 ${
                    liveUsernameCheck.valid ? 'text-[#0F5C4D]' : 'text-[#B91C1C]'
                  }`}
                >
                  {liveUsernameCheck.valid ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      {t.auth.usernameAvailable} (@{liveUsernameCheck.normalized})
                    </>
                  ) : (
                    t.errors[liveUsernameCheck.errorKey || 'usernameInvalid']
                  )}
                </p>
              )}
              {errorMsg && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                  {errorMsg}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[#0F5C4D] hover:bg-[#0A463A] text-white font-semibold text-sm cursor-pointer"
            >
              {t.auth.claimUsernameBtn}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
