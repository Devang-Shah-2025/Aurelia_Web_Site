'use client';

import { useState, useRef, useEffect } from 'react';
import { 
  FileText, Truck, RotateCcw, Shield, Crown, Gem, 
  Sparkles, Heart, Star, AlertCircle, CheckCircle, 
  HelpCircle, Eye, Settings, Download, Printer,
  ChevronDown, ChevronUp
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { staggerIn, magneticButton, createScope } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';

interface ProductTabsProps {
  product: any;
  selectedVariant: any;
  priceBreakdown: any;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const tabs = [
  { id: 'details', label: 'Details', icon: FileText },
  { id: 'specifications', label: 'Specifications', icon: Settings },
  { id: 'shipping', label: 'Shipping & Returns', icon: Truck },
  { id: 'warranty', label: 'Warranty & Care', icon: Shield },
  { id: 'reviews', label: 'Reviews', icon: Star },
];

const specifications = {
  metal: { label: 'Metal', value: 'Platinum 950' },
  purity: { label: 'Purity', value: '950 (95% Pure)' },
  centerStone: { label: 'Center Stone', value: 'Natural Diamond' },
  caratWeight: { label: 'Carat Weight', value: '1.50 ct' },
  colorGrade: { label: 'Color Grade', value: 'F (Colorless)' },
  clarity: { label: 'Clarity', value: 'VVS1 (Very Very Slightly Included 1)' },
  cut: { label: 'Cut Grade', value: 'Excellent (Triple Excellent)' },
  shape: { label: 'Shape', value: 'Round Brilliant' },
  setting: { label: 'Setting Style', value: '4-Prong Solitaire' },
  bandWidth: { label: 'Band Width', value: '2.2mm (tapered to 1.8mm)' },
  ringSize: { label: 'Ring Size', value: '14 (US)' },
  totalWeight: { label: 'Total Weight', value: '4.2 grams' },
  certification: { label: 'Certification', value: 'GIA Certified (Report #1234567890)' },
  hallmark: { label: 'Hallmark', value: 'BIS Hallmarked (Centre #1234)' },
  origin: { label: 'Origin', value: 'Ethically Sourced (Kimberley Process)' },
};

const shippingInfo = [
  { 
    icon: Truck, 
    title: 'Free Shipping', 
    desc: 'Complimentary insured shipping on all orders above ₹50,000. Standard shipping available for smaller orders.',
    details: ['2-5 business days (metro)', '3-7 business days (non-metro)', 'Signature required on delivery', 'Real-time tracking provided']
  },
  { 
    icon: Shield, 
    title: 'Secure Packaging', 
    desc: 'Discreet, tamper-proof packaging with no branding on exterior. Jewellery secured in padded boxes.',
    details: ['Anti-tamper seals', 'Padded jewellery boxes', 'Insurance included', 'Gift wrapping available']
  },
  { 
    icon: RotateCcw, 
    title: 'Easy Returns', 
    desc: '30-day return policy from delivery date. Items must be unworn, in original condition with all certificates.',
    details: ['Free return pickup', 'Full refund to original payment', 'Exchange available', 'Custom/engraved items non-returnable']
  },
  { 
    icon: Crown, 
    title: 'International Shipping', 
    desc: 'Available to select countries. Duties and taxes calculated at checkout. 7-21 business days delivery.',
    details: ['DDP available for major markets', 'Insurance up to $10,000', 'Customs documentation included', 'Tracking & signature required']
  },
];

const warrantyInfo = [
  {
    icon: Crown,
    title: 'Lifetime Warranty',
    desc: 'Lifetime warranty on manufacturing defects including stone loss (first instance), prong failure, and structural issues.',
    coverage: ['Stone tightening (first time free)', 'Annual professional cleaning', 'Prong re-tipping (as needed)', 'Rhodium plating for white gold (first time)']
  },
  {
    icon: RotateCcw,
    title: 'What\'s Not Covered',
    desc: 'Normal wear and tear, accidental damage, loss/theft, damage from chemicals, resizing beyond ±2 sizes.',
    coverage: ['Accidental damage', 'Loss or theft', 'Chemical damage', 'Improper care', 'Resizing >±2 sizes']
  },
  {
    icon: Gem,
    title: 'Gemstone Guarantee',
    desc: 'All gemstones guaranteed natural and untreated unless stated. Diamond grading guaranteed per GIA standards.',
    coverage: ['Natural origin guaranteed', 'Treatment disclosure', 'Color/clarity accuracy', 'Carat weight accuracy']
  },
  {
    icon: HelpCircle,
    title: 'Care Instructions',
    desc: 'Proper care ensures your jewellery lasts generations. Follow these guidelines for lasting beauty.',
    coverage: [
      'Remove before swimming, bathing, exercising',
      'Apply perfumes/lotions before wearing',
      'Store separately in provided pouch',
      'Annual professional inspection recommended',
      'Avoid chlorine, harsh chemicals, extreme temperatures',
      'Clean with mild soap, warm water, soft brush'
    ]
  },
];

const careGuide = [
  { 
    step: 1, 
    title: 'Daily Care', 
    desc: 'Remove jewellery before swimming, bathing, exercising, or applying lotions/perfumes. Store in the provided velvet pouch when not wearing.',
    icon: Sparkles
  },
  { 
    step: 2, 
    title: 'Cleaning at Home', 
    desc: 'Soak in warm water with mild dish soap for 15-20 minutes. Gently brush with a soft toothbrush. Rinse thoroughly and pat dry with lint-free cloth.',
    icon: Sparkles
  },
  { 
    step: 3, 
    title: 'Professional Care', 
    desc: 'Visit any AURELIA JEWELS showroom annually for complimentary professional cleaning, prong inspection, and polish.',
    icon: Crown
  },
  { 
    step: 4, 
    title: 'Storage', 
    desc: 'Store pieces separately to prevent scratching. Use the original box or pouch. Avoid direct sunlight and extreme temperatures.',
    icon: Shield
  },
];

export function ProductTabs({ 
  product, 
  selectedVariant, 
  priceBreakdown, 
  activeTab, 
  setActiveTab 
}: ProductTabsProps) {
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});
  const tabsRef = useRef<HTMLDivElement>(null);
  const { animate } = useAnimeScope();

  // Stagger animation on mount
  useEffect(() => {
    if (!tabsRef.current) return;
    const items = tabsRef.current.querySelectorAll('[data-tab-content]');
    staggerIn(Array.from(items), {
      startDelay: 0.1,
      staggerDelay: 0.05,
      translateY: 20,
      duration: 500,
    });
  }, []);

  const toggleItem = (key: string) => {
    setExpandedItems(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    // Scroll to tabs on mobile
    tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-8" data-reveal-section>
      {/* Tab Navigation */}
      <div 
        ref={tabsRef}
        className="flex flex-wrap gap-1 bg-muted/50 rounded-xl p-1 sticky top-24 z-10"
        role="tablist"
        aria-label="Product information tabs"
      >
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id)}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            className={cn(
              'flex items-center gap-2 px-4 py-3 rounded-lg text-body-sm font-medium transition-all',
              activeTab === tab.id
                ? 'bg-background text-primary shadow-sm'
                : 'text-muted-foreground hover:bg-background hover:text-foreground'
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div className="space-y-6">
        {/* Details Tab */}
        <div 
          role="tabpanel" 
          id="panel-details" 
          aria-labelledby="tab-details"
          className={cn('animate-fade-in', activeTab !== 'details' && 'hidden')}
          data-tab-content
        >
          <div className="prose prose-lg prose-onyx max-w-none">
            <p className="text-body-lg text-muted-foreground leading-relaxed mb-6">
              {product.description}
            </p>

            <div className="grid sm:grid-cols-2 gap-6 mt-8">
              <div>
                <h4 className="font-heading text-heading-sm mb-3">Key Features</h4>
                <ul className="space-y-2">
                  {[
                    'Handcrafted by master artisans',
                    'GIA certified center diamond',
                    '4-prong solitaire setting',
                    'Knife-edge band for comfort',
                    'BIS hallmarked',
                    'Lifetime warranty',
                    'Free insured shipping',
                    '30-day return policy'
                  ].map((feature, i) => (
                    <li key={i} className="flex items-center gap-3 text-body text-muted-foreground">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-heading text-heading-sm mb-3">What's Included</h4>
                <ul className="space-y-2">
                  {[
                    'Jewellery piece in signature box',
                    'Certificate of authenticity',
                    'GIA diamond grading report',
                    'BIS hallmark certificate',
                    'Care instructions booklet',
                    'Velvet storage pouch',
                    'Lifetime warranty card'
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-body text-muted-foreground">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Specifications Tab */}
        <div 
          role="tabpanel" 
          id="panel-specifications" 
          aria-labelledby="tab-specifications"
          className={cn('animate-fade-in', activeTab !== 'specifications' && 'hidden')}
          data-tab-content
        >
          <div className="space-y-4">
            {Object.entries(specifications).map(([key, spec]) => (
              <details 
                key={key}
                className="group bg-muted/50 rounded-xl border border-border overflow-hidden"
                defaultOpen={['metal', 'purity', 'centerStone', 'caratWeight', 'certification'].includes(key)}
              >
                <summary className="flex items-center justify-between p-4 cursor-pointer list-none">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      <Gem className="w-5 h-5" />
                    </div>
                    <span className="font-medium text-foreground">{spec.label}</span>
                  </div>
                  <ChevronDown className="w-5 h-5 text-muted-foreground transition-transform group-open:rotate-180" />
                </summary>
                <div className="px-4 pb-4 border-t border-border">
                  <p className="text-body text-foreground">{spec.value}</p>
                </div>
              </details>
            ))}
          </div>
        </div>

        {/* Shipping & Returns Tab */}
        <div 
          role="tabpanel" 
          id="panel-shipping" 
          aria-labelledby="tab-shipping"
          className={cn('animate-fade-in', activeTab !== 'shipping' && 'hidden')}
          data-tab-content
        >
          <div className="space-y-6">
            {shippingInfo.map((item, i) => (
              <details key={i} className="group bg-muted/50 rounded-xl border border-border overflow-hidden" defaultOpen={i === 0}>
                <summary className="flex items-start gap-4 p-6 cursor-pointer list-none">
                  <div className="flex-shrink-0 p-3 rounded-xl bg-primary/10 text-primary">
                    <item.icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-heading text-heading-sm text-foreground mb-2">{item.title}</h4>
                    <p className="text-body text-muted-foreground">{item.desc}</p>
                  </div>
                  <ChevronDown className="w-5 h-5 text-muted-foreground flex-shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <div className="px-6 pb-6 border-t border-border">
                  <ul className="space-y-2">
                    {item.details.map((detail, j) => (
                      <li key={j} className="flex items-center gap-3 text-body text-muted-foreground">
                        <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </details>
            ))}
          </div>
        </div>

        {/* Warranty & Care Tab */}
        <div 
          role="tabpanel" 
          id="panel-warranty" 
          aria-labelledby="tab-warranty"
          className={cn('animate-fade-in', activeTab !== 'warranty' && 'hidden')}
          data-tab-content
        >
          <div className="space-y-6">
            {/* Warranty Coverage */}
            <div>
              <h3 className="font-heading text-heading-md mb-4">Warranty Coverage</h3>
              <div className="space-y-4">
                {warrantyInfo.map((item, i) => (
                  <details key={i} className="group bg-muted/50 rounded-xl border border-border overflow-hidden" defaultOpen={i === 0}>
                    <summary className="flex items-start gap-4 p-6 cursor-pointer list-none">
                      <div className="flex-shrink-0 p-3 rounded-xl bg-primary/10 text-primary">
                        <item.icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-heading text-heading-sm text-foreground mb-2">{item.title}</h4>
                        <p className="text-body text-muted-foreground">{item.desc}</p>
                      </div>
                      <ChevronDown className="w-5 h-5 text-muted-foreground flex-shrink-0 transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="px-6 pb-6 border-t border-border">
                      <ul className="space-y-3">
                        {item.coverage.map((point, j) => (
                          <li key={j} className="flex items-center gap-3 text-body">
                            <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </details>
                ))}
              </div>
            </div>

            {/* Care Guide */}
            <div className="pt-8">
              <h3 className="font-heading text-heading-md mb-4">Care Guide</h3>
              <div className="space-y-4">
                {careGuide.map((step, i) => (
                  <div key={i} className="flex gap-4 p-6 rounded-xl bg-muted/50 border border-border group hover:border-primary/50 transition-colors">
                    <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                      <step.icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-caption font-bold">
                          {step.step}
                        </span>
                        <h4 className="font-heading text-heading-sm">{step.title}</h4>
                      </div>
                      <p className="text-body text-muted-foreground">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Professional Services */}
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6">
              <h3 className="font-heading text-heading-md mb-4 flex items-center gap-2">
                <Crown className="w-5 h-5" />
                Complimentary Professional Services
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { icon: Sparkles, title: 'Annual Cleaning', desc: 'Complimentary ultrasonic cleaning and polish' },
                  { icon: Gem, title: 'Prong Inspection', desc: 'Annual security check for all stone settings' },
                  { icon: Crown, title: 'Rhodium Plating', desc: 'First re-plating free for white gold pieces' },
                  { icon: Shield, title: 'Stone Tightening', desc: 'First stone tightening service complimentary' },
                ].map((service, i) => (
                  <div key={i} className="flex items-start gap-3 p-4 bg-background rounded-lg border border-border">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      <service.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-medium text-foreground mb-1">{service.title}</h4>
                      <p className="text-body-sm text-muted-foreground">{service.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Tab */}
        <div 
          role="tabpanel" 
          id="panel-reviews" 
          aria-labelledby="tab-reviews"
          className={cn('animate-fade-in', activeTab !== 'reviews' && 'hidden')}
          data-tab-content
        >
          <div className="text-center py-12">
            <Star className="w-12 h-12 text-primary mx-auto mb-4" />
            <h3 className="font-heading text-heading-lg mb-2">Customer Reviews</h3>
            <p className="text-body text-muted-foreground mb-6">
              Read what our customers have to say about their AURELIA JEWELS experience.
            </p>
            <button className="btn-primary data-magnetic data-gold-shimmer">
              View All Reviews
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================
// Supporting Components
// ============================================

function ModelLoading() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-muted/50">
      <div className="text-center">
        <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-body-sm text-muted-foreground">Loading 3D model...</p>
      </div>
    </div>
  );
}

export default ProductTabs;