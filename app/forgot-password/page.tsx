'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Loader2, AlertCircle, CheckCircle, ArrowLeft, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { magneticButton, goldShimmer, staggerIn } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic, useGoldShimmer } from '@/animations/anime-toolkit';
import { brandConfig } from '@/config/brand';

const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<'email' | 'sent' | 'reset'>('email');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [resetToken, setResetToken] = useState('');
  
  const { animate } = useAnimeScope();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    clearErrors,
  } = useForm<{ email: string; password?: string; confirmPassword?: string }>({
    resolver: zodResolver(z.object({
      email: z.string().email('Please enter a valid email address'),
      password: z.string().min(8, 'Password must be at least 8 characters').optional(),
      confirmPassword: z.string().optional(),
    }).refine((data) => !data.password || data.password === data.confirmPassword, {
      message: 'Passwords do not match',
      path: ['confirmPassword'],
    })),
    defaultValues: {
      email: '',
    },
  });

  // Stagger animation on mount
  useEffect(() => {
    const sections = document.querySelectorAll('[data-reveal-section]');
    staggerIn(Array.from(sections), {
      startDelay: 0.1,
      staggerDelay: 0.1,
      translateY: 30,
      duration: 600,
    });
  }, []);

  const onSubmit = async (data: { email: string; password?: string; confirmPassword?: string }) => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      if (step === 'email') {
        const response = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: data.email }),
        });

        const result = await response.json();

        if (!response.ok) {
          setErrorMessage(result.error || 'Failed to send reset email. Please try again.');
          return;
        }

        setSuccessMessage('Reset link sent! Check your email.');
        setStep('sent');
      } else if (step === 'reset') {
        const response = await fetch('/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: resetToken,
            password: data.password,
          }),
        });

        const result = await response.json();

        if (!response.ok) {
          setErrorMessage(result.error || 'Failed to reset password. Please try again.');
          return;
        }

        setSuccessMessage('Password reset successfully! Redirecting to login...');
        setTimeout(() => {
          router.push('/login');
        }, 2000);
      }
    } catch (err) {
      setErrorMessage('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!watch('email')) return;
    
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: watch('email') }),
      });

      const result = await response.json();

      if (!response.ok) {
        setErrorMessage(result.error || 'Failed to resend email.');
        return;
      }

      setSuccessMessage('Reset link resent! Check your email.');
    } catch (err) {
      setErrorMessage('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Check for reset token in URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (token) {
      setResetToken(token);
      setStep('reset');
    }
  }, []);

  const watch = useForm({}).watch;

  // Stagger animation on mount
  useEffect(() => {
    const sections = document.querySelectorAll('[data-reveal-section]');
    staggerIn(Array.from(sections), {
      startDelay: 0.1,
      staggerDelay: 0.1,
      translateY: 30,
      duration: 600,
    });
  }, []);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-emerald/5" aria-hidden="true" />
      <div className="absolute inset-0 bg-[url('/patterns/grain.png')] opacity-[0.02]" aria-hidden="true" />

      <div className="relative w-full max-w-md">
        {/* Back Link */}
        <Link href="/" className="inline-flex items-center gap-2 text-body-sm text-muted-foreground hover:text-primary transition-colors mb-8">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        {/* Logo */}
        <div className="text-center mb-8" data-reveal-section>
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <svg className="w-12 h-12 text-primary mx-auto" viewBox="0 0 100 100" fill="none" aria-hidden="true">
              <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2"/>
              <path d="M50 20 L50 80 M20 50 L80 50" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <circle cx="50" cy="50" r="15" stroke="currentColor" strokeWidth="1.5"/>
              <circle cx="50" cy="50" r="5" fill="currentColor"/>
            </svg>
          </Link>
          <h1 className="font-display text-display-md text-foreground mb-2">Forgot Password?</h1>
          <p className="text-body text-muted-foreground">Enter your email and we'll send you a reset link</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {step === 'email' && (
            <>
              <div>
                <label htmlFor="email" className="label-base">
                  Email Address
                </label>
                <div className="relative mt-1.5">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" aria-hidden="true" />
                  <input
                    {...register('email')}
                    type="email"
                    id="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    className={cn(
                      'input-base',
                      errors.email && 'input-error'
                    )}
                    disabled={isLoading}
                    aria-invalid={errors.email ? 'true' : 'false'}
                  />
                  {errors.email && (
                    <p className="form-field-error mt-1.5" role="alert">
                      <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                      {errors.email.message}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="btn-gold btn-lg w-full data-magnetic data-gold-shimmer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    Sending...
                  </>
                ) : (
                  'Send Reset Link'
                )}
              </button>
            </>
          )}

          {step === 'sent' && (
            <div className="text-center space-y-6" data-reveal-section>
              <div className="w-20 h-20 mx-auto rounded-full bg-emerald-100 flex items-center justify-center">
                <CheckCircle className="w-10 h-10 text-emerald-600" />
              </div>
              <div>
                <h2 className="font-display text-heading-lg text-foreground mb-2">Check Your Email</h2>
                <p className="text-body text-muted-foreground mb-4">
                  We've sent a password reset link to <strong className="text-foreground">{watch('email')}</strong>
                </p>
                <p className="text-body-sm text-muted-foreground mb-6">
                  The link expires in 1 hour. If you don't see it, check your spam folder.
                </p>
                
                <button
                  onClick={() => setStep('email')}
                  className="btn-outline w-full data-magnetic mb-4"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </button>

                <button
                  onClick={handleResend}
                  disabled={isLoading}
                  className="text-body-sm text-primary hover:underline"
                >
                  {isLoading ? 'Sending...' : "Didn't receive it? Resend link"}
                </button>
              </div>
            </>
          )}

          {step === 'reset' && (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label htmlFor="password" className="label-base">
                  New Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" aria-hidden="true" />
                  <input
                    {...register('password', {
                      required: 'Password is required',
                      minLength: { value: 8, message: 'Password must be at least 8 characters' },
                    })}
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    autoComplete="new-password"
                    placeholder="••••••••"
                    className={cn(
                      'input-base pl-12 pr-12',
                      errors.password && 'input-error'
                    )}
                    aria-invalid={errors.password ? 'true' : 'false'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                  {errors.password && (
                    <p className="form-field-error mt-1.5" role="alert">
                      <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                      {errors.password.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="confirmPassword" className="label-base">
                  Confirm Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" aria-hidden="true" />
                  <input
                    {...register('confirmPassword')}
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    autoComplete="new-password"
                    placeholder="••••••••"
                    className={cn(
                      'input-base pl-12 pr-12',
                      errors.confirmPassword && 'input-error'
                    )}
                    aria-invalid={errors.confirmPassword ? 'true' : 'false'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                  {errors.confirmPassword && (
                    <p className="form-field-error mt-1.5" role="alert">
                      <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="btn-gold btn-lg w-full data-magnetic data-gold-shimmer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    Resetting...
                  </>
                ) : (
                  'Reset Password'
                )}
              </button>
            </form>
          )}
        </div>

        <div className="mt-6 text-center">
          <Link href="/login" className="text-body-sm text-primary hover:underline">
            <ArrowLeft className="w-4 h-4 inline mr-1" />
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}