'use client';

import { useState, useRef, useEffect } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Mail, Lock, AlertCircle, CheckCircle, Loader2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { magneticButton, goldShimmer, staggerIn } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic, useGoldShimmer } from '@/animations/anime-toolkit';
import { brandConfig } from '@/config/brand';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  remember: z.boolean().optional(),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/account';
  const error = searchParams.get('error');
  
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  const formRef = useRef<HTMLFormElement>(null);
  const { animate } = useAnimeScope();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    clearErrors,
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      remember: true,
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

  // Handle OAuth errors
  useEffect(() => {
    if (error) {
      const errorMessages: Record<string, string> = {
        OAuthSignin: 'Failed to sign in with Google. Please try again.',
        OAuthCallback: 'OAuth callback failed. Please try again.',
        OAuthCreateAccount: 'Could not create account. Please try again.',
        EmailCreateAccount: 'Could not create account. Please try again.',
        Callback: 'Callback error. Please try again.',
        OAuthAccountNotLinked: 'This email is already registered with a different provider.',
        EmailSignin: 'Email sign in failed. Please try again.',
        CredentialsSignin: 'Invalid credentials. Please check your email and password.',
        SessionRequired: 'Please sign in to access this page.',
        Default: 'An error occurred. Please try again.',
      };
      setErrorMessage(errorMessages[error] || errorMessages.Default);
    }
  }, [error]);

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    setErrorMessage('');
    clearErrors();

    try {
      const result = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        setErrorMessage('Invalid email or password. Please try again.');
        setError('password', { type: 'manual', message: 'Invalid credentials' });
      } else {
        setSuccessMessage('Welcome back! Redirecting...');
        setTimeout(() => {
          router.push(callbackUrl);
          router.refresh();
        }, 1000);
      }
    } catch (err) {
      setErrorMessage('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    signIn('google', { callbackUrl });
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-emerald/5" aria-hidden="true" />
      <div className="absolute inset-0 bg-[url('/patterns/grain.png')] opacity-[0.02]" aria-hidden="true" />

      <div className="relative w-full max-w-md" data-reveal-section>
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
          <h1 className="font-display text-display-md text-foreground mb-2">Welcome Back</h1>
          <p className="text-body text-muted-foreground">Sign in to your AURELIA JEWELS account</p>
        </div>

        {/* Social Login */}
        <div className="space-y-3 mb-8" data-reveal-section>
          <button
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="btn-outline w-full data-magnetic flex items-center justify-center gap-3"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23c4.42 0 8.2-1.5 10.79-4.25l3.19-2.81C17.45 19.52 15.2 21 12 21c-3.87 0-7.2-2.59-8.37-6.13l-1.97 1.64C5.91 19.86 9.12 22 12 22c6.07 0 11-4.93 11-11S18.07 2 12 2c-2.62 0-4.98 1.1-6.58 2.94L8 7.96c1.38-1.11 3.12-1.76 5.12-1.76 3.07 0 5.61 2.12 6.54 5.02l3.49-2.95C21.23 3.82 19.01 2 16.12 2c-4.97 0-9.26 3.58-10.79 8.25z"/>
            </svg>
            <span className="font-medium">Continue with Google</span>
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-caption text-muted-foreground">
              <span className="bg-background px-2">Or continue with email</span>
            </div>
          </div>
        </div>

        {/* Error/Success Messages */}
        {errorMessage && (
          <div 
            className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 animate-slide-up"
            role="alert"
          >
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-body-sm">{errorMessage}</p>
            </div>
          </div>
        )}
        
        {successMessage && (
          <div 
            className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 animate-slide-up"
            role="status"
          >
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-body-sm">{successMessage}</p>
            </div>
          </div>
        )}

        {/* Login Form */}
        <form ref={formRef} onSubmit={handleSubmit(onSubmit)} className="space-y-5" data-reveal-section>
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
                  'input-base pl-12',
                  errors.email && 'input-error'
                )}
                disabled={isLoading}
                aria-invalid={errors.email ? 'true' : 'false'}
                aria-describedby={errors.email ? 'email-error' : undefined}
              />
              {errors.email && (
                <p id="email-error" className="form-field-error mt-1.5" role="alert">
                  <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                  {errors.email.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="label-base">
                Password
              </label>
              <a 
                href="/forgot-password" 
                className="text-body-sm text-primary hover:underline"
              >
                Forgot password?
              </a>
            </div>
            <div className="relative mt-1.5">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" aria-hidden="true" />
              <input
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                id="password"
                autoComplete="current-password"
                placeholder="••••••••"
                className={cn(
                  'input-base pl-12 pr-12',
                  errors.password && 'input-error'
                )}
                disabled={isLoading}
                aria-invalid={errors.password ? 'true' : 'false'}
                aria-describedby={errors.password ? 'password-error' : undefined}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
              {errors.password && (
                <p id="password-error" className="form-field-error mt-1.5" role="alert">
                  <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                  {errors.password.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                {...register('remember')}
                type="checkbox"
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-2"
              />
              <span className="text-body-sm text-foreground">Remember me</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-gold btn-lg w-full data-magnetic data-gold-shimmer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-caption text-muted-foreground">
            <span className="bg-background px-2">New to AURELIA JEWELS?</span>
          </div>
        </div>

        {/* Register Link */}
        <Link
          href="/register"
          className="btn-outline w-full data-magnetic"
        >
          <Sparkles className="w-5 h-5 mr-2" />
          Create an Account
        </Link>

        {/* Benefits */}
        <div className="mt-8 grid grid-cols-3 gap-4 text-center" data-reveal-section>
          <div className="p-4 rounded-xl bg-muted/50 border border-border">
            <Shield className="w-6 h-6 text-primary mx-auto mb-2" />
            <p className="font-medium text-body-sm">Secure Checkout</p>
            <p className="text-caption text-muted-foreground">Encrypted payments</p>
          </div>
          <div className="p-4 rounded-xl bg-muted/50 border border-border">
            <Crown className="w-6 h-6 text-primary mx-auto mb-2" />
            <p className="font-medium text-body-sm">Lifetime Warranty</p>
            <p className="text-caption text-muted-foreground">On all jewellery</p>
          </div>
          <div className="p-4 rounded-xl bg-muted/50 border border-border">
            <Truck className="w-6 h-6 text-primary mx-auto mb-2" />
            <p className="font-medium text-body-sm">Free Shipping</p>
            <p className="text-caption text-muted-foreground">On orders ₹50K+</p>
          </div>
        </div>
      </div>
    </div>
  );
}