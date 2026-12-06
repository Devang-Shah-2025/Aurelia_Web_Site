'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Star, Crown, Sparkles, Gift, Heart, Shield, ArrowUpRight, ArrowDownRight, Target, Award, Medal, Trophy, Crown as CrownIcon } from 'lucide-react';
import { cn, formatPrice, formatDate } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';
import { Layout } from '@/components/layout/AccountLayout';
import { useLoyaltyStore } from '@/store';

const loyaltyTiers = [
  { name: 'BRONZE', minPoints: 0, color: '#CD7F32', benefits: ['Birthday bonus 500 pts', 'Early access to sales', 'Standard support'] },
  { name: 'SILVER', minPoints: 1000, color: '#C0C0C0', benefits: ['Free express shipping', 'Birthday bonus 1000 pts', 'Dedicated support', 'Exclusive previews'] },
  { name: 'GOLD', minPoints: 5000, color: '#FFD700', benefits: ['Free international shipping', 'Birthday bonus 2500 pts', 'Exclusive previews', 'Annual jewellery check-up', 'Personal shopping assistant'] },
  { name: 'PLATINUM', minPoints: 20000, color: '#E5E4E2', benefits: ['Personal stylist', 'Birthday bonus 5000 pts', 'VIP event invites', 'Free customization', 'Priority support', 'Complimentary cleaning'] },
  { name: 'DIAMOND', minPoints: 50000, color: '#B9F2FF', benefits: ['Concierge service', 'Birthday bonus 10000 pts', 'Private viewing room', 'Heirloom redesign consultation', 'Lifetime free maintenance', 'Exclusive events access'] },
];

const mockTransactions = [
  { id: '1', type: 'EARN', points: 500, balanceAfter: 500, description: 'Welcome bonus', referenceType: 'SIGNUP', createdAt: '2023-06-15T10:30:00Z' },
  { id: '2', type: 'EARN', points: 1500, balanceAfter: 2000, description: 'Purchase: Maharani Bridal Set', referenceType: 'ORDER', referenceId: 'ORD-A1B2C3', createdAt: '2024-01-15T10:30:00Z' },
  { id: '3', type: 'EARN', points: 500, balanceAfter: 2500, description: 'Review submitted', referenceType: 'REVIEW', referenceId: 'REV-123', createdAt: '2024-02-20T14:30:00Z' },
  { id: '4', type: 'EARN', points: 1000, balanceAfter: 3500, description: 'Birthday bonus', referenceType: 'BIRTHDAY', createdAt: '2024-03-15T00:00:00Z' },
  { id: '5', type: 'REDEEM', points: -500, balanceAfter: 3000, description: 'Redeemed for ₹500 voucher', referenceType: 'REDEMPTION', createdAt: '2024-03-20T10:00:00Z' },
  { id: '6', type: 'EARN', points: 200, balanceAfter: 3200, description: 'Referral bonus', referenceType: 'REFERRAL', createdAt: '2024-04-10T11:00:00Z' },
  { id: '7', type: 'EARN', points: 300, balanceAfter: 3500, description: 'Social share bonus', referenceType: 'SOCIAL', createdAt: '2024-04-15T16:30:00Z' },
];

export default function LoyaltyPage() {
  const [currentTab, setCurrentTab] = useState<'overview' | 'transactions' | 'rewards' | 'referrals'>('overview');
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [referralCode, setReferralCode] = useState('AURELIA-ABC123');
  const { animate } = useAnimeScope();
  const { pointsBalance, tier, tierProgress, lifetimePoints } = useLoyaltyStore();

  const currentTier = loyaltyTiers.find(t => t.name === tier) || loyaltyTiers[0];
  const nextTier = loyaltyTiers[loyaltyTiers.findIndex(t => t.name === tier) + 1];

  const tabs = [
    { id: 'overview', label: 'Overview', icon: 'Crown' },
    { id: 'transactions', label: 'Transactions', icon: 'CreditCard' },
    { id: 'rewards', label: 'Rewards', icon: 'Gift' },
    { id: 'referrals', label: 'Referrals', icon: 'Users' },
  ];

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="container-custom py-8 lg:py-12">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8 lg:mb-12" data-reveal-section>
            <div>
              <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-caption font-medium mb-4">
                <Crown className="w-4 h-4" />
                Loyalty Program
              </p>
              <h1 className="font-display text-display-sm lg:text-display-md text-foreground mb-2">
                <span className="text-gold-gradient">AURELIA</span> Rewards
              </h1>
              <p className="text-body text-muted-foreground">
                Earn points on every purchase and unlock exclusive rewards
              </p>
            </div>
            <button className="btn-gold data-magnetic data-gold-shimmer">
              <Crown className="w-5 h-5 mr-2" />
              Upgrade Tier
            </button>
          </div>

          {/* Current Tier Display */}
          <div className="bg-gradient-to-br from-primary/5 via-background to-emerald/5 rounded-2xl p-6 lg:p-8 mb-8 lg:mb-12" data-reveal-section>
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
              <div className="flex items-center gap-6">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary-600 to-primary-400 flex items-center justify-center">
                  <CrownIcon className="w-12 h-12 text-white" />
                </div>
                <div>
                  <p className="text-caption text-muted-foreground uppercase tracking-wider mb-1">Current Tier</p>
                  <h2 className="font-display text-display-sm text-foreground">{currentTier.name}</h2>
                  <p className="text-body-sm text-muted-foreground mt-1">
                    {pointsBalance.toLocaleString()} points • {tierProgress}% to {nextTier?.name || 'Max Tier'}
                  </p>
                </div>
              </div>
              <div className="w-full lg:w-1/2">
                <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary-700 via-primary-400 to-primary-200 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, tierProgress)}%` }}
                  />
                </div>
                <div className="flex justify-between text-caption text-muted-foreground mt-2">
                  <span>0 pts</span>
                  <span>{nextTier ? `${nextTier.minPoints.toLocaleString()} pts` : 'Max Tier'}</span>
                </div>
                <p className="text-caption text-muted-foreground mt-2">
                  {nextTier 
                    ? `${nextTier.minPoints - pointsBalance} points to reach ${nextTier.name}` 
                    : 'You have reached the highest tier!'}
                </p>
              </div>
            </div>

            {/* Tier Benefits */}
            <div className="mt-8" data-reveal-section>
              <h3 className="font-heading text-heading-lg mb-6">Your Tier Benefits</h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {currentTier.benefits.map((benefit, i) => (
                  <div key={i} className="p-4 rounded-xl bg-muted/50 border border-border flex items-start gap-3" style={{ animationDelay: `${i * 100}ms` }}>
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="w-5 h-5 text-primary" />
                    </div>
                    <span className="text-body-sm text-foreground">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tier Progress */}
            <div className="mt-8" data-reveal-section>
              <h3 className="font-heading text-heading-lg mb-6">All Tiers</h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {loyaltyTiers.map((tier, i) => (
                  <div
                    key={tier.name}
                    className={cn(
                      'p-6 rounded-2xl border transition-all',
                      tier.name === currentTier.name
                        ? 'ring-2 ring-primary bg-primary/5'
                        : 'bg-background border-border'
                    )}
                    style={{ animationDelay: `${i * 100}ms` }}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center font-heading text-heading-sm" style={{ backgroundColor: tier.color, color: tier.name === 'DIAMOND' ? '#000' : '#fff' }}>
                        {tier.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-heading text-heading-sm">{tier.name}</p>
                        <p className="text-caption text-muted-foreground">{tier.minPoints.toLocaleString()} pts</p>
                      </div>
                    </div>
                    <ul className="space-y-2 text-body-sm text-muted-foreground">
                      {tier.benefits.map((benefit, j) => (
                        <li key={j} className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                    {tier.name === currentTier.name && (
                      <div className="mt-4 p-3 bg-primary/5 border border-primary/20 rounded-lg">
                        <p className="text-body-sm text-primary font-medium">Your Current Tier</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Transactions Tab */}
            {currentTab === 'transactions' && (
              <div data-reveal-section>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-heading text-heading-lg">Points History</h3>
                  <select className="input-base w-auto" defaultValue="all">
                    <option value="all">All Transactions</option>
                    <option value="earn">Earned</option>
                    <option value="redeem">Redeemed</option>
                  </select>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border bg-muted/50">
                        <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Type</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Description</th>
                        <th className="text-right p-4 font-medium text-muted-foreground">Points</th>
                        <th className="text-right p-4 font-medium text-muted-foreground">Balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mockTransactions.map((txn, i) => (
                        <tr key={txn.id} className="border-b border-border hover:bg-muted/50">
                          <td className="p-4 text-body-sm text-muted-foreground">{formatDate(txn.createdAt)}</td>
                          <td className="p-4">
                            <span className={cn(
                              'inline-flex items-center gap-1 px-2 py-1 rounded text-caption font-medium',
                              txn.type === 'EARN' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                            )}>
                              {txn.type === 'EARN' ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
                              {txn.type}
                            </span>
                          </td>
                          <td className="p-4 text-body-sm">{txn.description}</td>
                          <td className="p-4 text-right font-medium font-mono">
                            {txn.type === 'EARN' ? '+' : ''}{txn.points.toLocaleString()}
                          </td>
                          <td className="p-4 text-right font-mono text-body-sm">{txn.balanceAfter.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-6 flex items-center justify-center gap-2">
                  <button className="btn-ghost btn-icon p-2 disabled:opacity-30" disabled>
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button className="btn-ghost btn-icon p-2 disabled:opacity-30">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}

            {/* Rewards Tab */}
            {currentTab === 'rewards' && (
              <div data-reveal-section>
                <h3 className="font-heading text-heading-lg mb-6">Available Rewards</h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[
                    { name: '₹500 Voucher', points: 5000, desc: 'Valid on orders above ₹10,000' },
                    { name: '₹1,000 Voucher', points: 10000, desc: 'Valid on orders above ₹25,000' },
                    { name: '₹2,500 Voucher', points: 25000, desc: 'Valid on all orders' },
                    { name: 'Free Express Shipping', points: 3000, desc: 'One-time use' },
                    { name: 'Free Gift Wrapping', points: 2000, desc: 'Premium gift packaging' },
                    { name: 'Birthday Bonus 2x', points: 10000, desc: 'Double points on birthday month' },
                    { name: 'Free Engraving', points: 3000, desc: 'On any jewellery piece' },
                    { name: 'Free Cleaning', points: 1500, desc: 'Professional cleaning service' },
                    { name: 'Priority Support', points: 5000, desc: 'Dedicated support line for 1 year' },
                  ].map((reward, i) => (
                    <div key={reward.name} className="card-base p-6 hover:border-primary/50 transition-colors">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h4 className="font-heading text-heading-sm text-foreground mb-1">{reward.name}</div>
                          <p className="text-body-sm text-muted-foreground">{reward.desc}</p>
                        </div>
                        <div className="text-right">
                          <span className="font-display text-heading-md text-primary">{reward.points.toLocaleString()}</span>
                          <span className="text-caption text-muted-foreground ml-1">pts</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 pt-4 border-t border-border">
                        <span className="text-body-sm text-muted-foreground">{reward.points.toLocaleString()} points</span>
                        <button className="btn-primary data-magnetic flex-1">
                          Redeem
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Referrals Tab */}
            {currentTab === 'referrals' && (
              <div data-reveal-section>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-heading text-heading-lg">Referral Program</h3>
                  <button
                    onClick={() => setShowReferralModal(true)}
                    className="btn-primary data-magnetic"
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    Share Referral Code
                  </button>
                </div>

                <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 mb-8">
                  <h4 className="font-heading text-heading-md mb-2">Your Referral Code</h4>
                  <div className="flex items-center gap-4 flex-wrap">
                    <div className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-mono text-xl font-bold tracking-wider">
                      {referralCode}
                    </div>
                    <button
                      onClick={() => navigator.clipboard.writeText(referralCode)}
                      className="btn-outline data-magnetic flex items-center gap-2"
                    >
                      <Clipboard className="w-4 h-4" />
                      Copy Code
                    </button>
                    <button className="btn-ghost data-magnetic flex items-center gap-2">
                      <Share2 className="w-4 h-4" />
                      Share
                    </button>
                  </div>
                  <p className="text-body-sm text-muted-foreground mt-4">
                    Share your code with friends. They get ₹500 off their first order, you get 2,000 points!
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8" data-reveal-section>
                  {[
                    { label: 'Total Referrals', value: '12', icon: Users, color: '#C9A24B' },
                    { label: 'Successful', value: '8', icon: CheckCircle, color: '#0F3D2E' },
                    { label: 'Pending', value: '4', icon: AlertCircle, color: '#F59E0B' },
                    { label: 'Points Earned', value: '16,000', icon: Star, color: '#B76E79' },
                  ].map((stat, i) => (
                    <div key={stat.label} className="p-6 rounded-2xl bg-background border border-border" style={{ animationDelay: `${i * 100}ms` }}>
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${stat.color}15`, color: stat.color }}>
                          <stat.icon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-caption text-muted-foreground">{stat.label}</p>
                          <p className="font-display text-heading-md text-foreground">{stat.value}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <h3 className="font-heading text-heading-lg mb-4">Recent Referrals</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border bg-muted/50">
                        <th className="text-left p-4 font-medium text-muted-foreground">Friend</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                        <th className="text-right p-4 font-medium text-muted-foreground">Points</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { name: 'Anita Desai', email: 'anita@example.com', date: '2024-01-15', status: 'Completed', points: 2000 },
                        { name: 'Rajesh Kumar', email: 'rajesh@example.com', date: '2024-01-20', status: 'Completed', points: 2000 },
                        { name: 'Meera Patel', email: 'meera@example.com', date: '2024-02-10', status: 'Pending', points: 0 },
                        { name: 'Vikram Singh', email: 'vikram@example.com', date: '2024-02-20', status: 'Pending', points: 0 },
                      ].map((ref, i) => (
                        <tr key={i} className="border-b border-border hover:bg-muted/50">
                          <td className="p-4">
                            <div className="font-medium">{ref.name}</div>
                            <p className="text-body-sm text-muted-foreground">{ref.email}</p>
                          </td>
                          <td className="p-4 text-body-sm text-muted-foreground">{formatDate(ref.date)}</td>
                          <td className="p-4">
                            <span className={cn(
                              'inline-flex items-center gap-1 px-3 py-1 rounded-full text-caption font-medium',
                              ref.status === 'Completed' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                            )}>
                              {ref.status}
                            </span>
                          </td>
                          <td className="p-4 text-right font-medium font-mono">
                            {ref.points > 0 ? '+' : ''}{ref.points.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default LoyaltyPage;