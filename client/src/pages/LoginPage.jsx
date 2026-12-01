import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import {
  Mail,
  Lock,
  LogIn,
  Eye,
  EyeOff,
  Sparkles,
  TrendingUp,
  AlertCircle,
  ArrowRight,
  ChevronDown,
  ShieldCheck,
  KeyRound,
  RefreshCw,
  CheckCircle2,
  Wallet,
  PiggyBank,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import AuthVisualShowcase from '../components/auth/AuthVisualShowcase';
import AuthFeatureShowcaseScroll from '../components/auth/AuthFeatureShowcaseScroll';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

const LoginPage = () => {
  const { login, requestOtp, loginWithOtp } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState('');

  // Auth mode: 'password' | 'otp'
  const [authMode, setAuthMode] = useState('password');
  const [otpEmail, setOtpEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpLoading, setOtpLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const otpInputsRef = useRef([]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  // Countdown timer for OTP resend
  useEffect(() => {
    if (resendTimer <= 0) return;
    const interval = setInterval(() => {
      setResendTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendTimer]);

  const onSubmit = async (data) => {
    try {
      setApiError('');
      await login(data.email, data.password);
      toast.success('Welcome back to ExpenseFlow!');
      navigate('/');
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Login failed';
      setApiError(message);
      toast.error(message);
    }
  };

  const handleRequestOtp = async (e) => {
    if (e) e.preventDefault();
    if (!otpEmail.trim()) {
      setApiError('Please enter your registered email address');
      return;
    }
    try {
      setApiError('');
      setOtpLoading(true);
      await requestOtp(otpEmail.trim());
      setOtpSent(true);
      setResendTimer(30);
      setOtpDigits(['', '', '', '', '', '']);
      toast.success('6-digit OTP sent to your email!', { icon: '📩' });
      setTimeout(() => {
        otpInputsRef.current[0]?.focus();
      }, 150);
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not send OTP';
      setApiError(msg);
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length !== 6) {
      setApiError('Please enter all 6 digits of your OTP code');
      return;
    }
    try {
      setApiError('');
      setOtpLoading(true);
      await loginWithOtp(otpEmail.trim(), code);
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.message || 'OTP verification failed';
      setApiError(msg);
    } finally {
      setOtpLoading(false);
    }
  };

  const handleOtpDigitChange = (index, val) => {
    const clean = val.replace(/\D/g, '');
    if (!clean) {
      const updated = [...otpDigits];
      updated[index] = '';
      setOtpDigits(updated);
      return;
    }
    if (clean.length === 6) {
      // Handle full 6-digit paste or autofill
      const arr = clean.split('').slice(0, 6);
      setOtpDigits(arr);
      otpInputsRef.current[5]?.focus();
      return;
    }
    const updated = [...otpDigits];
    updated[index] = clean.slice(-1);
    setOtpDigits(updated);
    if (index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (pasted.length > 0) {
      const next = ['', '', '', '', '', ''];
      pasted.split('').forEach((char, i) => {
        next[i] = char;
      });
      setOtpDigits(next);
      const focusIdx = Math.min(pasted.length - 1, 5);
      otpInputsRef.current[focusIdx]?.focus();
    }
  };

  const scrollToFeatures = () => {
    const el = document.getElementById('feature-tour');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToHero = () => {
    const el = document.getElementById('auth-hero');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="w-full min-h-screen flex flex-col bg-cream-100 dark:bg-navy-900 transition-colors duration-300 overflow-x-hidden">
      {/* Hero Section: Split Screen Showcase + Form */}
      <div id="auth-hero" className="min-h-screen w-full flex flex-col lg:flex-row relative">
        {/* Left Column: 3D Aesthetic Visual Showcase */}
        <AuthVisualShowcase
          title={
            <>
              You weren't born to <br />
              <span className="text-gradient-orange">do manual expenses.</span>
            </>
          }
          subtitle="Step into autonomous finance. Conversational FlowAI Voice Copilot, 3D Category Analytics, dynamic budget guardrails, and real-time ledger intelligence in one unified workspace."
        />

        {/* Right Column: Clean, Polished Authentication Form */}
        <div className="w-full lg:w-1/2 flex flex-col justify-between p-6 sm:p-12 lg:p-16 relative overflow-hidden">
          {/* Subtle Ambient Glow & Minimal Money-Management Aesthetics */}
          <div className="absolute top-1/4 right-0 w-80 h-80 bg-brand-500/8 dark:bg-brand-500/15 rounded-full blur-[90px] pointer-events-none" />
          <div className="absolute bottom-12 left-4 w-64 h-64 bg-amber-400/8 dark:bg-brand-orange/10 rounded-full blur-[90px] pointer-events-none" />

          {/* Subtle Floating Money-Management Accents */}
          <motion.div
            animate={{ y: [-6, 6, -6] }}
            transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
            className="hidden sm:flex absolute top-10 right-10 z-0 w-10 h-10 rounded-2xl bg-white/70 dark:bg-navy-800/60 backdrop-blur-md border border-brand-500/15 shadow-sm items-center justify-center text-brand-500/70 pointer-events-none"
          >
            <Wallet className="w-4 h-4" />
          </motion.div>

          <motion.div
            animate={{ y: [5, -5, 5] }}
            transition={{ repeat: Infinity, duration: 7, ease: 'easeInOut' }}
            className="hidden sm:flex absolute bottom-16 right-12 z-0 w-10 h-10 rounded-2xl bg-white/70 dark:bg-navy-800/60 backdrop-blur-md border border-emerald-500/15 shadow-sm items-center justify-center text-emerald-500/70 pointer-events-none"
          >
            <PiggyBank className="w-4 h-4" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md mx-auto my-auto relative z-10 py-6"
          >
            {/* Mobile / Tablet Logo Badge */}
            <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 via-brand-500 to-brand-400 flex items-center justify-center text-white shadow-pill-orange">
                <TrendingUp className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div>
                <span className="font-display font-extrabold text-2xl tracking-tight text-slate-900 dark:text-cream-50">
                  Expense<span className="text-brand-500">Flow</span>
                </span>
                <div className="text-[10px] tracking-widest uppercase font-semibold text-brand-600 dark:text-brand-400">
                  Fintech Engine
                </div>
              </div>
            </div>

            {/* Form Header */}
            <div className="mb-6">
              <div className="inline-flex items-center gap-2 glass-pill text-brand-600 dark:text-brand-400 mb-3 border-brand-500/20">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Welcome Back</span>
              </div>
              <h1 className="text-3xl font-extrabold font-display text-slate-900 dark:text-cream-50 tracking-tight">
                Sign in to your account
              </h1>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Authenticate via password or instant 6-digit OTP verification.
              </p>
            </div>

            {/* Auth Mode Segmented Switcher (Password vs 6-Digit OTP) */}
            <div className="grid grid-cols-2 p-1 rounded-2xl bg-cream-200/80 dark:bg-navy-850 border border-cream-300/60 dark:border-navy-750 mb-6 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('password');
                  setApiError('');
                }}
                className={`py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                  authMode === 'password'
                    ? 'bg-white dark:bg-navy-800 text-brand-600 dark:text-brand-400 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-cream-100'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Password</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthMode('otp');
                  setApiError('');
                }}
                className={`py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                  authMode === 'otp'
                    ? 'bg-white dark:bg-navy-800 text-brand-600 dark:text-brand-400 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-cream-100'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>6-Digit OTP</span>
              </button>
            </div>

            {/* Server Error Alert */}
            {apiError && (
              <div className="mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-sm flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                <span>{apiError}</span>
              </div>
            )}

            {/* ============================================================ */}
            {/* MODE A: PASSWORD AUTHENTICATION                              */}
            {/* ============================================================ */}
            {authMode === 'password' ? (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" autoComplete="off" noValidate>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      autoComplete="username"
                      data-lpignore="true"
                      {...register('email')}
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm transition-all focus:outline-none focus:ring-2 placeholder:text-slate-400 ${
                        errors.email
                          ? 'border-rose-500 focus:ring-rose-500/20'
                          : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
                      }`}
                      placeholder="you@example.com"
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-rose-500 font-medium">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Password
                    </label>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      data-lpignore="true"
                      {...register('password')}
                      className={`w-full pl-10 pr-11 py-3 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm transition-all focus:outline-none focus:ring-2 placeholder:text-slate-400 ${
                        errors.password
                          ? 'border-rose-500 focus:ring-rose-500/20'
                          : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
                      }`}
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-cream-100 transition-colors"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1.5 text-xs text-rose-500 font-medium">{errors.password.message}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  loading={isSubmitting}
                  className="w-full py-3.5 text-base mt-2"
                  icon={LogIn}
                >
                  Sign In
                </Button>
              </form>
            ) : (
              /* ============================================================ */
              /* MODE B: 6-DIGIT OTP AUTHENTICATION                           */
              /* ============================================================ */
              <div className="space-y-5">
                {!otpSent ? (
                  <form onSubmit={handleRequestOtp} className="space-y-5">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                        Registered Email Address
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="email"
                          value={otpEmail}
                          onChange={(e) => setOtpEmail(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 rounded-xl border border-cream-200 dark:border-navy-700 bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 placeholder:text-slate-400"
                          placeholder="you@example.com"
                          required
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      loading={otpLoading}
                      className="w-full py-3.5 text-base"
                      icon={ShieldCheck}
                    >
                      Send 6-Digit OTP
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-5">
                    <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-700 dark:text-emerald-300 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          <span className="truncate">
                            OTP sent to <strong className="font-mono">{otpEmail}</strong>
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setOtpSent(false);
                          }}
                          className="text-[11px] font-bold underline hover:text-emerald-600 shrink-0"
                        >
                          Change
                        </button>
                      </div>
                      <p className="text-[11px] text-emerald-600/80 dark:text-emerald-400/80 pl-6">
                        Check your Primary inbox or Spam/Updates folder.
                      </p>
                    </div>

                    {/* 6-Digit OTP Input Boxes */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2.5">
                        Enter 6-Digit Verification Code
                      </label>
                      <div className="grid grid-cols-6 gap-2" onPaste={handleOtpPaste}>
                        {otpDigits.map((digit, idx) => (
                          <input
                            key={idx}
                            ref={(el) => (otpInputsRef.current[idx] = el)}
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={digit}
                            onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                            onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                            className="w-full h-12 text-center text-lg font-extrabold font-mono rounded-xl border border-cream-300 dark:border-navy-700 bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all"
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-mono">Valid for 5 minutes</span>
                      {resendTimer > 0 ? (
                        <span className="text-slate-400 font-mono">
                          Resend in {resendTimer}s
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={handleRequestOtp}
                          disabled={otpLoading}
                          className="inline-flex items-center gap-1 font-bold text-brand-600 dark:text-brand-400 hover:underline"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Resend OTP</span>
                        </button>
                      )}
                    </div>

                    <Button
                      type="submit"
                      loading={otpLoading}
                      className="w-full py-3.5 text-base"
                      icon={LogIn}
                    >
                      Verify &amp; Sign In
                    </Button>
                  </form>
                )}
              </div>
            )}

            {/* Footer switch */}
            <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
              Don&apos;t have an account yet?{' '}
              <Link
                to="/register"
                className="font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 transition-colors ml-1"
              >
                Create free account
              </Link>
            </p>
          </motion.div>

            {/* Mobile 3D Animatic Showcase Preview Card */}
            <div className="lg:hidden mt-8 perspective-container">
              <div className="relative rounded-3xl p-5 bg-gradient-to-tr from-brand-600 via-brand-500 to-brand-400 text-white shadow-glow-orange-lg border border-brand-300/40 overflow-hidden animate-float-gentle">
                {/* Holographic Sheen */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-sheen-sweep pointer-events-none" />
                <div className="flex items-center justify-between mb-3 relative z-10">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/25 text-emerald-300 text-[10px] font-mono font-bold border border-emerald-400/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Titanium 3D Vault
                  </span>
                  <span className="text-[11px] font-bold text-white/90">FlowAI Voice</span>
                </div>
                <div className="text-xl font-extrabold font-display tracking-tight text-white mb-1 relative z-10">
                  You weren&apos;t born to do expenses.
                </div>
                <p className="text-[11px] text-brand-100 leading-relaxed relative z-10">
                  3D Category Analytics, FlowAI Voice Copilot, smart budgets, and live ₹ INR liquidity.
                </p>
              </div>
            </div>

            {/* Scroll Down Hint Pill */}
          <div className="relative z-10 pt-4 pb-2 text-center">
            <button
              type="button"
              onClick={scrollToFeatures}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-brand-500 dark:hover:text-brand-400 transition-colors group"
            >
              <span>Explore all autonomous platform capabilities</span>
              <ChevronDown className="w-3.5 h-3.5 animate-bounce" />
            </button>
          </div>
        </div>
      </div>

      {/* Expensify-Style Full Scrollable Product Tour & Capabilities Section */}
      <div id="feature-tour">
        <AuthFeatureShowcaseScroll
          onScrollToTop={scrollToHero}
        />
      </div>
    </div>
  );
};

export default LoginPage;
