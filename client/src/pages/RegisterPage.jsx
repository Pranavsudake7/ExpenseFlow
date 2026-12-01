import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Mail,
  Lock,
  User,
  UserPlus,
  Eye,
  EyeOff,
  Sparkles,
  TrendingUp,
  Check,
  X,
  AlertCircle,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import Button from '../components/common/Button';
import AuthVisualShowcase from '../components/auth/AuthVisualShowcase';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().min(1, 'Email is required').email('Invalid email format'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const PasswordStrength = ({ password }) => {
  const checks = [
    { label: '8+ characters', met: password.length >= 8 },
    { label: 'Uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'Lowercase letter', met: /[a-z]/.test(password) },
    { label: 'Number', met: /[0-9]/.test(password) },
  ];

  const strength = checks.filter((c) => c.met).length;
  const strengthColor = ['', 'bg-rose-500', 'bg-brand-500', 'bg-amber-500', 'bg-emerald-500'][strength];

  if (!password) return null;

  return (
    <div className="mt-2.5 p-3 rounded-xl bg-cream-50 dark:bg-navy-800 border border-cream-200 dark:border-navy-700 space-y-2">
      <div className="flex gap-1.5">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
              i <= strength ? strengthColor : 'bg-slate-200 dark:bg-navy-700'
            }`}
          />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-1.5 pt-1">
        {checks.map((check) => (
          <div key={check.label} className="flex items-center gap-1.5 text-[11px]">
            {check.met ? (
              <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            ) : (
              <X className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
            <span className={check.met ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-slate-500'}>
              {check.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const RegisterPage = () => {
  const { requestOtp, loginWithOtp } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [apiError, setApiError] = useState('');

  // OTP Verification Step State
  const [otpStep, setOtpStep] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpLoading, setOtpLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const otpInputsRef = useRef([]);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const passwordValue = watch('password', '');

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
      // 1. Create the user account & default liquid reserves
      await authService.register(data);
      // 2. Ensure session is not activated until OTP is verified
      await authService.logout().catch(() => null);
      // 3. Send real-time 6-digit OTP to their email
      await requestOtp(data.email);

      setRegisteredEmail(data.email);
      setOtpStep(true);
      setResendTimer(30);
      setOtpDigits(['', '', '', '', '', '']);
      toast.success('Account created! Enter the 6-digit OTP sent to your email.', { icon: '📩' });
      setTimeout(() => {
        otpInputsRef.current[0]?.focus();
      }, 150);
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Registration failed';
      setApiError(message);
      toast.error(message);
    }
  };

  const handleResendOtp = async () => {
    try {
      setApiError('');
      setOtpLoading(true);
      await requestOtp(registeredEmail);
      setResendTimer(30);
      setOtpDigits(['', '', '', '', '', '']);
      toast.success('New 6-digit OTP sent to your email!', { icon: '📩' });
      setTimeout(() => {
        otpInputsRef.current[0]?.focus();
      }, 150);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to resend OTP';
      setApiError(msg);
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length !== 6) {
      setApiError('Please enter all 6 digits of the verification code');
      return;
    }
    try {
      setApiError('');
      setOtpLoading(true);
      await loginWithOtp(registeredEmail, code);
      toast.success('Email verified! Welcome to ExpenseFlow.');
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid or expired OTP';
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
      setOtpDigits(clean.split('').slice(0, 6));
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
      otpInputsRef.current[Math.min(pasted.length - 1, 5)]?.focus();
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-cream-100 dark:bg-navy-900 transition-colors duration-300">
      {/* Left Column: 3D Aesthetic Visual Showcase */}
      <AuthVisualShowcase
        title={
          <>
            Start Your Journey. <br />
            <span className="text-gradient-orange">Uncompromised Power.</span>
          </>
        }
        subtitle="Create your private financial fortress. Track personal spending, optimize recurring obligations, and hit your target milestones."
      />

      {/* Right Column: Registration Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 lg:p-16 relative overflow-hidden">
        {/* Subtle Ambient Glow for Form Side */}
        <div className="absolute top-1/4 right-0 w-80 h-80 bg-brand-500/8 dark:bg-brand-500/15 rounded-full blur-[90px] pointer-events-none" />

        <div className="w-full max-w-md relative z-10">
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
              {otpStep ? <ShieldCheck className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>{otpStep ? 'Email Verification' : 'Get Started'}</span>
            </div>
            <h1 className="text-3xl font-extrabold font-display text-slate-900 dark:text-cream-50 tracking-tight">
              {otpStep ? 'Verify your email' : 'Create your account'}
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {otpStep
                ? 'Enter the 6-digit OTP sent to your inbox to activate your account.'
                : 'Set up your profile to activate end-to-end expense intelligence.'}
            </p>
          </div>

          {/* Server Error Alert */}
          {apiError && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <span>{apiError}</span>
            </div>
          )}

          {otpStep ? (
            /* ============================================================ */
            /* STEP 2: 6-DIGIT EMAIL OTP VERIFICATION                       */
            /* ============================================================ */
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-700 dark:text-emerald-300 space-y-1">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="truncate">
                    Verification code sent to <strong className="font-mono">{registeredEmail}</strong>
                  </span>
                </div>
                <p className="text-[11px] text-emerald-600/80 dark:text-emerald-400/80 pl-6">
                  Check your Primary inbox or Spam/Updates folder.
                </p>
              </div>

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
                  <span className="text-slate-400 font-mono">Resend in {resendTimer}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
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
                icon={ShieldCheck}
              >
                Verify &amp; Enter Dashboard
              </Button>
            </form>
          ) : (
            /* ============================================================ */
            /* STEP 1: ACCOUNT REGISTRATION FORM                            */
            /* ============================================================ */
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" autoComplete="off" noValidate>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  autoComplete="name"
                  data-lpignore="true"
                  {...register('name')}
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm transition-all focus:outline-none focus:ring-2 placeholder:text-slate-400 ${
                    errors.name
                      ? 'border-rose-500 focus:ring-rose-500/20'
                      : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
                  }`}
                  placeholder="Alexander Verma"
                />
              </div>
              {errors.name && (
                <p className="mt-1 text-xs text-rose-500 font-medium">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  autoComplete="username"
                  data-lpignore="true"
                  {...register('email')}
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm transition-all focus:outline-none focus:ring-2 placeholder:text-slate-400 ${
                    errors.email
                      ? 'border-rose-500 focus:ring-rose-500/20'
                      : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
                  }`}
                  placeholder="alex@example.com"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-rose-500 font-medium">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  data-lpignore="true"
                  {...register('password')}
                  className={`w-full pl-10 pr-11 py-2.5 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm transition-all focus:outline-none focus:ring-2 placeholder:text-slate-400 ${
                    errors.password
                      ? 'border-rose-500 focus:ring-rose-500/20'
                      : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
                  }`}
                  placeholder="Create a strong password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-cream-100"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-rose-500 font-medium">{errors.password.message}</p>
              )}
              <PasswordStrength password={passwordValue} />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  data-lpignore="true"
                  {...register('confirmPassword')}
                  className={`w-full pl-10 pr-11 py-2.5 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm transition-all focus:outline-none focus:ring-2 placeholder:text-slate-400 ${
                    errors.confirmPassword
                      ? 'border-rose-500 focus:ring-rose-500/20'
                      : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
                  }`}
                  placeholder="Repeat your password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-cream-100"
                  tabIndex={-1}
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-rose-500 font-medium">{errors.confirmPassword.message}</p>
              )}
            </div>

            <Button
              type="submit"
              loading={isSubmitting}
              className="w-full py-3 text-base mt-3"
              icon={UserPlus}
            >
              Create Account
            </Button>
          </form>
          )}

          {/* Footer switch */}
          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 transition-colors ml-1"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
