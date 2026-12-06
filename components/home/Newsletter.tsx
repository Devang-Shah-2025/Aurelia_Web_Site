'use client';

import { useState, useRef, useEffect } from 'react';
import { Mail, Sparkles, Check, Loader2, Heart, Crown, Gem, Truck, Shield, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { brandConfig } from '@/config/brand';
import { magneticButton, goldShimmer, staggerIn } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic, useGoldShimmer } from '@/animations/anime-toolkit';

const benefits = [
  { icon: Sparkles, title: 'Early Access', desc: 'First look at new collections & limited editions' },
  { icon: Crown, title: 'VIP Offers', desc: 'Exclusive discounts & private sale invitations' },
  { icon: Gem, title: 'Jewellery Insights', desc: 'Expert guides on diamonds, gold, gemstones & care' },
  { icon: Heart, title: 'Special Occasions', desc: 'Birthday gifts, anniversary reminders & celebrations' },
];

const socialProof = [
  { text: '250,000+', label: 'Subscribers' },
  { text: '4.9/5', label: 'Satisfaction' },
  { text: 'Weekly', label: 'Inspiration' },
];

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  const benefitsRef = useRef<HTMLDivElement[]>([]);
  const { animate } = useAnimeScope();

  // Stagger animation for benefits
  useEffect(() => {
    const items = benefitsRef.current.filter(Boolean);
    if (items.length > 0) {
      staggerIn(items, {
        startDelay: 0.2,
        staggerDelay: 0.1,
        translateY: 30,
        duration: 600,
      });
    }
  }, []);

  const validateEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateEmail(email)) {
      setStatus('error');
      setMessage('Please enter a valid email address');
      return;
    }

    setStatus('loading');
    setMessage('');

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // In real app: await fetch('/api/newsletter', { method: 'POST', body: JSON.stringify({ email }) })
      
      setStatus('success');
      setMessage('Welcome to the AURELIA JEWELS family! Check your inbox for a special welcome gift.');
      setEmail('');
    } catch {
      setStatus('error');
      setMessage('Something went wrong. Please try again later.');
    }
  };

  return (
    <section 
      className="relative overflow-hidden"
      aria-labelledby="newsletter-heading"
    >
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-onyx-900 via-primary/10 to-emerald/10" />
        <div className="absolute inset-0 bg-[url('/patterns/gold-pattern.png')] opacity-[0.03]" aria-hidden="true" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-gradient-to-br from-primary/20 via-transparent to-emerald/20 rounded-full blur-3xl" aria-hidden="true" />
      </div>

      <div className="container-custom relative py-16 lg:py-24">
        <div className="max-w-3xl mx-auto text-center">
          {/* Header */}
          <div className="space-y-6 mb-12 lg:mb-16" data-reveal="header">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 text-primary text-caption font-medium">
              <Sparkles className="w-4 h-4" />
              Join Our Inner Circle
            </div>
            <h2 id="newsletter-heading" className="font-display text-display-md lg:text-display-lg text-ivory-100">
              Subscribe to <span className="text-gold-gradient">Timeless Inspiration</span>
            </h2>
            <p className="text-body-lg text-ivory-200/70 max-w-xl mx-auto leading-relaxed">
              Receive exclusive access to new collections, private sales, jewellery guides, and special occasion reminders. 
              No spam, just curated elegance delivered to your inbox.
            </p>
          </div>

          {/* Social Proof */}
          <div className="flex flex-wrap items-center justify-center gap-8 lg:gap-12 mb-10 lg:mb-14" data-reveal="social-proof">
            {socialProof.map((item, i) => (
              <div key={item.label} className="text-center" style={{ animationDelay: `${i * 100}ms` }}>
                <div className="font-display text-heading-lg text-primary mb-1">{item.text}</div>
                <div className="text-caption text-ivory-200/60">{item.label}</div>
              </div>
            ))}
          </div>

          {/* Newsletter Form */}
          <form ref={formRef} onSubmit={handleSubmit} className="newsletter-form max-w-md mx-auto mb-12 lg:mb-16" data-reveal="form">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground" aria-hidden="true" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className={cn(
                  'newsletter-input pl-12 pr-16 bg-onyx-800/50 border-onyx-700 text-ivory-100 placeholder-ivory-200/50',
                  'focus:border-primary focus:ring-2 focus:ring-primary/20'
                )}
                disabled={status === 'loading' || status === 'success'}
                required
                autoComplete="email"
                aria-label="Email address"
                aria-describedby="newsletter-message"
              />
              {status === 'loading' ? (
                <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary animate-spin" aria-hidden="true" />
              ) : status === 'success' ? (
                <Check className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-400" aria-hidden="true" />
              ) : (
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 btn-primary btn-sm px-6"
                  disabled={!email || !validateEmail(email)}
                  aria-label="Subscribe"
                >
                  Subscribe
                </button>
              )}
            </div>
            <p id="newsletter-message" className={cn(
              'mt-4 text-body-sm text-center transition-colors',
              status === 'error' ? 'text-rose-400' : 'text-emerald-400'
            )} role="status" aria-live="polite">
              {message || (status === 'loading' ? 'Subscribing...' : '')}
            </p>
            <p className="mt-3 text-caption text-ivory-200/50 text-center">
              By subscribing, you agree to our{' '}
              <a href="/privacy" className="underline hover:text-primary">Privacy Policy</a>{' '}
              and{' '}
              <a href="/terms" className="underline hover:textprimary">Terms of Service</a>.
              Unsubscribe anytime.
            </p>
          </form>

          {/* Benefits */}
          <div className="grid grid-cols-2 gap-4 lg:gap-6 max-w-2xl mx-auto" data-reveal="benefits" role="list">
            {benefits.map((benefit, index) => (
              <div
                key={benefit.title}
                ref={(el) => { benefitsRef.current[index] = el; }}
                className={cn(
                  'flex items-start gap-4 p-6 rounded-2xl bg-onyx-800/50 border border-onyx-700',
                  'hover:border-primary/50 hover:bg-onyx-800 transition-all duration-300'
                )}
                role="listitem"
                style={{ opacity: 0, transform: 'translateY(30px)' }}
              >
                <div className="flex-shrink-0 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <benefit.icon className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-heading text-heading-sm text-ivory-100 mb-1">{benefit.title}</h4>
                  <p className="text-body-sm text-ivory-200/70">{benefit.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Trust Indicators */}
          <div className="flex flex-wrap items-center justify-center gap-6 lg:gap-10 mt-10 lg:mt-14 pt-10 lg:pt-14 border-t border-onyx-800" data-reveal="trust">
            <div className="flex items-center gap-3">
              <Shield className="w-6 h-6 text-primary" />
              <div>
                <p className="font-medium text-body-sm text-ivory-100">Privacy Protected</p>
                <p className="text-caption text-ivory-200/60">We never share your data</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="w-6 h-6 text-primary" />
              <div>
                <p className="font-medium text-body-sm text-ivory-100">Weekly Digest</p>
                <p className="text-caption text-ivory-200/60">Curated content, no spam</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <RotateCcw className="w-6 h-6 text-primary" />
              <div>
                <p className="font-medium text-body-sm text-ivory-100">Easy Unsubscribe</p>
                <p className="text-caption text-ivory-200/60">One click, anytime</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Newsletter;