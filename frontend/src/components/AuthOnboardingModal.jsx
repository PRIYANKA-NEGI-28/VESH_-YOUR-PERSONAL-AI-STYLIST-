import { useState, useEffect } from 'react';
import { X, Sparkles, Check, User, ArrowRight, LogOut } from 'lucide-react';
import { apiRegister, apiLogin, apiUpdateProfile } from '../api/client';

export const FASHION_CATEGORIES = [
  {
    id: "Women's",
    title: "Women's",
    subtitle: 'Kurtis, sarees, skirts, dresses, tailored separates & Indo-western looks',
  },
  {
    id: "Men's",
    title: "Men's",
    subtitle: 'Kurtas, Nehru jackets, overshirts, tailored trousers & contemporary wear',
  },
  {
    id: 'Unisex',
    title: 'Unisex',
    subtitle: 'Fluid silhouettes, relaxed linen, oversized layers & gender-neutral styling',
  },
  {
    id: 'All',
    title: 'All',
    subtitle: 'Explore styling across every silhouette, cut, and wardrobe category',
  },
];

export default function AuthOnboardingModal({
  isOpen,
  initialMode = 'signup', // 'signup' | 'login' | 'style-edit'
  currentUser,
  accounts,
  onClose,
  onRegisterAccount,
  onLoginAccount,
  onUpdateFashionCategory,
  onSignOut,
}) {
  const [step, setStep] = useState(initialMode); // 'signup' | 'login' | 'style-setup' | 'style-edit'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [pendingUser, setPendingUser] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(
    currentUser?.fashionCategory || 'All'
  );

  useEffect(() => {
    if (isOpen) {
      setStep(initialMode);
      setError('');
      setPendingUser(null);
      setSelectedCategory(currentUser?.fashionCategory || "Women's");
    }
  }, [isOpen, initialMode, currentUser?.fashionCategory]);

  if (!isOpen) return null;

  const handleSignUpSubmit = (e) => {
    e.preventDefault();
    setError('');
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    if (!cleanName) {
      setError('Please enter your name.');
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 4) {
      setError('Please choose a password of at least 4 characters.');
      return;
    }

    const exists = (accounts || []).some((acc) => acc.email === cleanEmail);
    if (exists) {
      setError('An account with this email already exists. Switch to Log In.');
      return;
    }

    setPendingUser({
      id: `user-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      password,
      createdAt: new Date().toISOString(),
    });
    setSelectedCategory("Women's");
    setStep('style-setup');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const cleanEmail = email.trim().toLowerCase();

    try {
      const serverUser = await apiLogin({ email: cleanEmail, password });
      const normalized = {
        id: serverUser.id,
        name: serverUser.name,
        email: serverUser.email,
        fashionCategory: serverUser.fashion_category,
        token: serverUser.token,
      };
      onLoginAccount(normalized);
      onClose();
      return;
    } catch (err) {
      if (err.status !== 0) {
        setError(err.message);
        setSubmitting(false);
        return;
      }
    } finally {
      setSubmitting(false);
    }

    // Offline fallback if backend is not reachable
    const match = (accounts || []).find(
      (acc) => acc.email === cleanEmail && acc.password === password
    );
    if (!match) {
      setError('Invalid email or password. If you are new here, switch to Sign Up.');
      return;
    }
    if (!match.fashionCategory) {
      setPendingUser(match);
      setSelectedCategory("Women's");
      setStep('style-setup');
      return;
    }
    onLoginAccount(match);
    onClose();
  };

  const handleCompleteStyleSetup = async () => {
    setError('');
    setSubmitting(true);
    try {
      if (step === 'style-edit' && currentUser) {
        if (currentUser.token) {
          try {
            await apiUpdateProfile(currentUser.token, selectedCategory);
          } catch (err) {
            if (err.status !== 0) {
              setError(err.message);
              return;
            }
          }
        }
        onUpdateFashionCategory(selectedCategory);
        onClose();
        return;
      }

      if (pendingUser) {
        try {
          const serverUser = await apiRegister({
            name: pendingUser.name,
            email: pendingUser.email,
            password: pendingUser.password,
            fashionCategory: selectedCategory,
          });
          onRegisterAccount({
            id: serverUser.id,
            name: serverUser.name,
            email: serverUser.email,
            fashionCategory: serverUser.fashion_category,
            token: serverUser.token,
          });
          onClose();
          return;
        } catch (err) {
          if (err.status !== 0) {
            setError(err.message);
            return;
          }
        }
        // Offline fallback
        onRegisterAccount({
          ...pendingUser,
          fashionCategory: selectedCategory,
        });
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const isStyleScreen = step === 'style-setup' || step === 'style-edit';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative w-full max-w-lg rounded-3xl border border-rose bg-surface shadow-xl overflow-hidden">
        {/* Top brand bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-burgundy text-ivory">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ivory text-burgundy font-editorial text-lg leading-none">
              V
            </span>
            <div>
              <p className="text-xs font-bold tracking-wider uppercase text-rose">
                {isStyleScreen ? 'Personal Style Setup' : 'Welcome to VESH'}
              </p>
              <h2 id="auth-modal-title" className="font-editorial text-2xl leading-none text-ivory">
                {step === 'signup'
                  ? 'Create Your Style Account'
                  : step === 'login'
                  ? 'Sign In to Your Closet'
                  : step === 'style-edit'
                  ? 'Update Style Preference'
                  : `Welcome, ${pendingUser?.name || 'Stylist'}`}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-ivory/80 hover:text-ivory hover:bg-white/10 transition-colors"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {!isStyleScreen ? (
            <>
              {/* Auth Mode Toggle */}
              <div className="grid grid-cols-2 rounded-xl border border-rose bg-ivory p-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep('signup');
                    setError('');
                  }}
                  className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                    step === 'signup'
                      ? 'bg-burgundy text-ivory'
                      : 'text-muted hover:text-burgundy'
                  }`}
                >
                  Sign Up
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('login');
                    setError('');
                  }}
                  className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                    step === 'login'
                      ? 'bg-burgundy text-ivory'
                      : 'text-muted hover:text-burgundy'
                  }`}
                >
                  Log In
                </button>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-wine/35 bg-wine-soft px-3.5 py-2.5 text-xs font-medium text-burgundy"
                >
                  {error}
                </div>
              )}

              <form
                onSubmit={step === 'signup' ? handleSignUpSubmit : handleLoginSubmit}
                className="space-y-4"
              >
                {step === 'signup' && (
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Priyanka"
                      className="w-full rounded-xl border border-rose bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-wine focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-rose bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-wine focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
                  >
                    Password
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 4 characters"
                    className="w-full rounded-xl border border-rose bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-wine focus:outline-none"
                  />
                </div>

                <button type="submit" className="btn-primary w-full py-3">
                  <span>
                    {step === 'signup' ? 'Continue to Style Setup' : 'Log In'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <div className="flex items-center justify-between pt-2 border-t border-border text-xs text-muted">
                <span>Synced securely to VESH database (with guest mode)</span>
                <button
                  type="button"
                  onClick={onClose}
                  className="font-semibold text-wine hover:underline"
                >
                  Continue as Guest
                </button>
              </div>
            </>
          ) : (
            /* Personal Style Setup Onboarding Screen */
            <div className="space-y-5">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-wine/35 bg-wine-soft px-3.5 py-2.5 text-xs font-medium text-burgundy"
                >
                  {error}
                </div>
              )}
              <div className="space-y-1.5">
                <p className="ai-pill text-[11px]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Quick 1-Step Personalization</span>
                </p>
                <h3 className="font-editorial text-3xl text-burgundy">
                  Which fashion category fits your style?
                </h3>
                <p className="text-xs text-muted leading-relaxed">
                  VESH uses this to personalize AI outfit recommendations, silhouette pairing,
                  Culture Mode notes, and travel capsules. You can change this anytime.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Preferred fashion category">
                {FASHION_CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`relative text-left rounded-2xl border p-4 transition-all ${
                        active
                          ? 'border-burgundy bg-rose-soft ring-2 ring-wine/25'
                          : 'border-rose bg-ivory/60 hover:border-wine/50 hover:bg-rose-soft/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-editorial text-2xl text-burgundy">
                          {cat.title}
                        </span>
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                            active
                              ? 'border-burgundy bg-burgundy text-ivory'
                              : 'border-rose bg-surface'
                          }`}
                        >
                          {active && <Check className="h-3 w-3" />}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11px] text-muted leading-relaxed">
                        {cat.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border">
                {step === 'style-edit' && currentUser ? (
                  <button
                    type="button"
                    onClick={() => {
                      onSignOut();
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-wine hover:underline"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out ({currentUser.name})</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                    <User className="h-3.5 w-3.5 text-sage-dark" />
                    <span>Selected: <strong className="text-ink">{selectedCategory}</strong></span>
                  </span>
                )}

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleCompleteStyleSetup}
                  className="btn-primary px-6 py-2.5"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>
                    {submitting
                      ? 'Saving…'
                      : step === 'style-edit'
                      ? 'Save Preference'
                      : 'Finish & Start Styling'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
