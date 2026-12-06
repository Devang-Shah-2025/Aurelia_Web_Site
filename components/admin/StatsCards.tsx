'use client';

import { cn } from '@/lib/utils';
import { 
  DollarSign, ShoppingBag, Users, TrendingUp, ArrowUpRight, 
  ArrowDownRight, Target, Crown, Star, Package, DollarSign as DollarSignIcon
} from 'lucide-react';
import { staggerIn } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  changeType: 'up' | 'down' | 'neutral';
  icon: React.ReactNode;
  color: string;
  subtitle?: string;
  delay?: number;
}

export function StatCard({ title, value, change, changeType, icon, color, subtitle, delay = 0 }: StatCardProps) {
  const { animate } = useAnimeScope();
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cardRef.current) return;
    animate({
      targets: cardRef.current,
      translateY: [30, 0],
      opacity: [0, 1],
      duration: 600,
      easing: 'easeOutExpo',
      delay,
    });
  }, [animate, delay]);

  return (
    <div
      ref={cardRef}
      className={cn(
        'card-base p-6 relative overflow-hidden',
        'data-magnetic data-gold-shimmer'
      )}
      style={{ opacity: 0, transform: 'translateY(30px)' }}
    >
      <div className="absolute top-4 right-4 opacity-10">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}15`, color }}>
          {icon}
        </div>
      </div>
      <div className="relative z-10">
        <p className="text-caption text-muted-foreground uppercase tracking-wider mb-2">{title}</p>
        <p className="font-display text-heading-lg text-foreground mb-2">{value}</p>
        {subtitle && <p className="text-caption text-muted-foreground mb-3">{subtitle}</p>}
        <div className="flex items-center gap-1 text-caption font-medium">
          {changeType === 'up' && <ArrowUpRight className="w-4 h-4 text-emerald-600" />}
          {changeType === 'down' && <ArrowDownRight className="w-4 h-4 text-rose-600" />}
          {changeType === 'neutral' && <span className="w-4 h-4 text-muted-foreground">—</span>}
          <span className={cn('font-medium', changeType === 'up' ? 'text-emerald-600' : changeType === 'down' ? 'text-rose-600' : 'text-muted-foreground')}>
            {change}
          </span>
          <span className="text-muted-foreground">vs last period</span>
        </div>
      </div>
    </div>
  );
}

interface StatsCardsProps {
  stats: Array<{
    title: string;
    value: string;
    change: string;
    changeType: 'up' | 'down' | 'neutral';
    icon: React.ReactNode;
    color: string;
    subtitle?: string;
  }>;
}

export function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6" data-admin-section>
      {stats.map((stat, i) => (
        <StatCard key={stat.title} {...stat} delay={i * 100} />
      ))}
    </div>
  );
}

export default StatsCards;