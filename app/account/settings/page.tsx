'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  Settings, User, Shield, Bell, Palette, Globe, 
  CreditCard, Truck, Crown, Shield as ShieldIcon,
  Save, Loader2, Eye, EyeOff, Key, Database, 
  Mail, Smartphone, Globe, Lock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';
import { Layout } from '@/components/layout/AccountLayout';

const settingsSections = [
  { id: 'general', label: 'General', icon: Settings, description: 'Basic store settings and information' },
  { id: 'branding', label: 'Branding', icon: Palette, description: 'Logo, colors, typography and theme' },
  { id: 'payments', label: 'Payments', icon: CreditCard, description: 'Payment gateways and methods' },
  { id: 'shipping', label: 'Shipping', icon: Truck, description: 'Shipping methods and rates' },
  { id: 'tax', label: 'Taxes', icon: Shield, description: 'Tax rates and rules' },
  { id: 'notifications', label: 'Notifications', icon: Bell, description: 'Email, SMS and push notifications' },
  { id: 'security', label: 'Security', icon: Shield, description: 'Authentication and access control' },
  { id: 'seo', label: 'SEO', icon: Globe, description: 'Search engine optimization' },
  { id: 'localization', label: 'Localization', icon: Globe, description: 'Languages, currencies, regions' },
  { id: 'advanced', label: 'Advanced', icon: Settings, description: 'Advanced configuration' },
];

export default function AccountSettings() {
  const [activeTab, setActiveTab] = useState('general');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { animate } = useAnimeScope();

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center justify-between mb-8" data-reveal-section>
          <div>
            <h1 className="font-display text-display-sm text-foreground">Settings</h1>
            <p className="text-body text-muted-foreground">Manage your store configuration and preferences</p>
          </div>
          <button className="btn-primary data-magnetic data-gold-shimmer">
            <Save className="w-5 h-5 mr-2" />
            Save Changes
          </button>
        </div>

        <div className="flex gap-8">
          {/* Sidebar Tabs */}
          <aside className="lg:w-64 flex-shrink-0">
            <nav className="space-y-1" aria-label="Settings navigation">
              {settingsSections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveTab(section.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-body-sm font-medium transition-all',
                    activeTab === section.id
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                  )}
                  aria-current={activeTab === section.id ? 'page' : undefined}
                >
                  <section.icon className="w-5 h-5 flex-shrink-0" />
                  <span className="flex-1 truncate">{section.label}</span>
                </button>
              ))}
            </nav>
          </aside>

          {/* Tab Content */}
          <main className="flex-1 min-w-0">
            {activeTab === 'general' && (
              <GeneralSettings />
            )}
            {activeTab === 'branding' && (
              <BrandingSettings />
            )}
            {activeTab === 'payments' && (
              <PaymentSettings />
            )}
            {activeTab === 'shipping' && (
              <ShippingSettings />
            )}
            {activeTab === 'tax' && (
              <TaxSettings />
            )}
            {activeTab === 'notifications' && (
              <NotificationSettings />
            )}
            {activeTab === 'security' && (
              <SecuritySettings />
            )}
            {activeTab === 'seo' && (
              <SeoSettings />
            )}
            {activeTab === 'localization' && (
              <LocalizationSettings />
            )}
            {activeTab === 'advanced' && (
              <AdvancedSettings />
            )}
          </main>
        </div>
      </div>
    </Layout>
  );
}

function StatCard({ title, value, change, changeType, icon, color }: { title: string; value: string; change: string; changeType: 'up' | 'down'; icon: React.ReactNode; color: string }) {
  return (
    <div className="card-base p-6 relative overflow-hidden data-magnetic data-gold-shimmer">
      <div className="absolute top-4 right-4 opacity-10">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}15`, color }}>
          {icon}
        </div>
      </div>
      <div className="relative z-10">
        <p className="text-caption text-muted-foreground uppercase tracking-wider mb-2">{title}</p>
        <p className="font-display text-heading-lg text-foreground mb-2">{value}</p>
        <div className="flex items-center gap-1 text-caption font-medium">
          {changeType === 'up' && <ArrowUpRight className="w-4 h-4 text-emerald-600" />}
          {changeType === 'down' && <ArrowDownRight className="w-4 h-4 text-rose-600" />}
          <span className={cn('font-medium', changeType === 'up' ? 'text-emerald-600' : 'text-rose-600')}>{change}</span>
          <span className="text-muted-foreground">vs last period</span>
        </div>
      </div>
    </div>
  );
}

function GeneralSettings() {
  return (
    <div className="space-y-8 max-w-4xl" data-reveal-section>
      <div>
        <h2 className="font-heading text-heading-lg mb-2">General Settings</h2>
        <p className="text-body text-muted-foreground">Configure basic store information</p>
      </div>

      <div className="space-y-6">
        <div className="grid lg:grid-cols-2 gap-6">
          <div>
            <Label htmlFor="storeName" className="label-base">Store Name *</Label>
            <Input id="storeName" defaultValue="AURELIA JEWELS" className="input-base" />
          </div>
          <div>
            <Label htmlFor="storeTagline" className="label-base">Tagline</Label>
            <Input id="storeTagline" defaultValue="Timeless Elegance, Crafted Forever" className="input-base" />
          </div>
        </div>

        <div>
          <Label htmlFor="storeDescription" className="label-base">Description</Label>
          <Textarea
            id="storeDescription"
            defaultValue="Discover exquisite diamond, gold, and gemstone jewellery. Handcrafted with precision. Free shipping, easy returns, lifetime warranty."
            className="input-base min-h-[100px] resize-y"
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div>
            <Label htmlFor="storeEmail" className="label-base">Contact Email *</Label>
            <Input id="storeEmail" type="email" defaultValue="hello@aureliajewels.com" className="input-base" />
          </div>
          <div>
            <Label htmlFor="storePhone" className="label-base">Contact Phone *</Label>
            <Input id="storePhone" defaultValue="+91 22 6789 0123" className="input-base" />
          </div>
          <div>
            <Label htmlFor="supportEmail" className="label-base">Support Email</Label>
            <Input id="supportEmail" type="email" defaultValue="support@aureliajewels.com" className="input-base" />
          </div>
        </div>

        <div>
          <Label className="label-base">Address</Label>
          <div className="space-y-4">
            <div className="grid lg:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="addressLine1" className="label-base">Address Line 1 *</Label>
                <Input id="addressLine1" defaultValue="Ground Floor, Luxuria Mall" className="input-base" />
              </div>
              <div>
                <Label htmlFor="addressLine2" className="label-base">Address Line 2</Label>
                <Input id="addressLine2" defaultValue="Bandra Kurla Complex" className="input-base" />
              </div>
            </div>
            <div className="grid lg:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="city" className="label-base">City *</Label>
                <Input id="city" defaultValue="Mumbai" className="input-base" />
              </div>
              <div>
                <Label htmlFor="state" className="label-base">State *</Label>
                <Select defaultValue="Maharashtra" onValueChange={() => {}}>
                  <SelectTrigger className="input-base">
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Maharashtra">Maharashtra</SelectItem>
                    <SelectItem value="Delhi">Delhi</SelectItem>
                    <SelectItem value="Karnataka">Karnataka</SelectItem>
                    <SelectItem value="Gujarat">Gujarat</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="postalCode" className="label-base">PIN Code *</Label>
                <Input id="postalCode" defaultValue="400051" className="input-base" />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="country" className="label-base">Country *</Label>
                <Input id="country" defaultValue="India" className="input-base" />
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-border">
          <h3 className="font-heading text-heading-md mb-4">Social Media Links</Label>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {['Facebook', 'Instagram', 'Twitter', 'YouTube', 'Pinterest', 'LinkedIn'].map((platform) => (
              <div key={platform} className="flex items-center gap-3">
                <Label className="w-24 text-body-sm text-muted-foreground">{platform}</Label>
                <Input placeholder={`https://${platform.toLowerCase()}.com/aureliajewels`} className="input-base flex-1" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function BrandingSettings() {
  return (
    <div className="space-y-8 max-w-4xl" data-reveal-section>
      <div>
        <h2 className="font-heading text-heading-lg mb-2">Branding & Appearance</h2>
        <p className="text-body text-muted-foreground">Customize your store's visual identity</p>
      </div>

      <div className="space-y-8">
        <div>
          <h3 className="font-heading text-heading-md mb-4">Logo</h3>
          <div className="grid lg:grid-cols-2 gap-6">
            <div>
              <Label className="label-base">Light Mode Logo</Label>
              <div className="relative aspect-square w-48 h-48 bg-muted rounded-xl overflow-hidden border border-border flex items-center justify-center">
                <svg className="w-24 h-24 text-primary mx-auto" viewBox="0 0 100 100" fill="none">
                  <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2"/>
                  <path d="M50 20 L50 80 M20 50 L80 50" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  <circle cx="50" cy="50" r="15" stroke="currentColor" strokeWidth="1.5"/>
                  <circle cx="50" cy="50" r="5" fill="currentColor"/>
                </svg>
              </div>
              <Button variant="outline" className="mt-4 w-full data-magnetic">Upload Logo</Button>
            </div>
            <div>
              <Label className="label-base">Dark Mode Logo</Label>
              <div className="relative aspect-square w-48 h-48 bg-onyx-900 rounded-xl overflow-hidden border border-border flex items-center justify-center">
                <svg className="w-24 h-24 text-primary mx-auto" viewBox="0 0 100 100" fill="none">
                  <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2"/>
                  <path d="M50 20 L50 80 M20 50 L80 50" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  <circle cx="50" cy="50" r="15" stroke="currentColor" strokeWidth="1.5"/>
                  <circle cx="50" cy="50" r="5" fill="currentColor"/>
                </svg>
              </div>
              <Button variant="outline" className="mt-4 w-full data-magnetic">Upload Logo</Button>
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-heading text-heading-md mb-4">Favicon</h3>
          <div className="flex items-center gap-4">
            <div className="relative aspect-square w-12 h-12 bg-muted rounded-lg overflow-hidden border border-border flex items-center justify-center">
              <svg className="w-6 h-6 text-primary" viewBox="0 0 100 100" fill="none">
                <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2"/>
                <path d="M50 20 L50 80 M20 50 L80 50" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                <circle cx="50" cy="50" r="15" stroke="currentColor" strokeWidth="1.5"/>
                <circle cx="50" cy="50" r="5" fill="currentColor"/>
              </svg>
            </div>
            <Button variant="outline" className="data-magnetic">Upload Favicon</Button>
          </div>
        </div>

        <div>
          <h3 className="font-heading text-heading-md mb-4">Color Palette</h3>
          <p className="text-body-sm text-muted-foreground mb-4">Customize your brand colors. These will be used throughout your store.</p>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: 'Primary', color: '#C9A24B', cssVar: '--primary' },
              { label: 'Secondary', color: '#0F3D2E', cssVar: '--secondary' },
              { label: 'Accent', color: '#B76E79', cssVar: '--accent' },
              { label: 'Background', color: '#FAF7F2', cssVar: '--background' },
              { label: 'Foreground', color: '#0B0B0D', cssVar: '--foreground' },
            ].map(({ label, color, cssVar }) => (
              <div key={label} className="flex flex-col items-center gap-2">
                <label className="text-caption text-muted-foreground">{label}</label>
                <div className="relative">
                  <input
                    type="color"
                    defaultValue={color}
                    className="w-12 h-12 rounded-lg border-2 border-border cursor-pointer"
                    onChange={(e) => document.documentElement.style.setProperty(cssVar, e.target.value)}
                  />
                  <input
                    type="text"
                    defaultValue={color}
                    className="input-base w-full mt-1 text-center font-mono text-sm"
                    onChange={(e) => document.documentElement.style.setProperty(cssVar, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-heading text-heading-md mb-4">Typography</h3>
            <div className="grid lg:grid-cols-3 gap-6">
              <div>
                <Label className="label-base">Display Font</Label>
                <Select defaultValue="Cormorant Garamond" onValueChange={() => {}}>
                  <SelectTrigger className="input-base">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cormorant Garamond">Cormorant Garamond</SelectItem>
                    <SelectItem value="Playfair Display">Playfair Display</SelectItem>
                    <SelectItem value="Georgia">Georgia</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="label-base">Body Font</Label>
                <Select defaultValue="Inter" onValueChange={() => {}}>
                  <SelectTrigger className="input-base">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Inter">Inter</SelectItem>
                    <SelectItem value="Manrope">Manrope</SelectItem>
                    <SelectItem value="Roboto">Roboto</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="label-base">Base Font Size</Label>
                <Select defaultValue="16px" onValueChange={() => {}}>
                  <SelectTrigger className="input-base">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="14px">14px</SelectItem>
                    <SelectItem value="16px">16px (Default)</SelectItem>
                    <SelectItem value="18px">18px</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PaymentSettings() {
  return (
    <div className="space-y-8 max-w-4xl" data-reveal-section>
      <div>
        <h2 className="font-heading text-heading-lg mb-2">Payment Settings</h2>
        <p className="text-body text-muted-foreground">Configure payment gateways and methods</p>
      </div>

      <div className="space-y-6">
        <div>
          <h3 className="font-heading text-heading-md mb-4">Razorpay (India)</h3>
          <div className="grid lg:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="razorpayKeyId" className="label-base">Key ID *</Label>
              <Input id="razorpayKeyId" placeholder="rzp_live_xxxxxxxxxx" className="input-base" />
            </div>
            <div>
              <Label htmlFor="razorpayKeySecret" className="label-base">Key Secret *</Label>
              <Input id="razorpayKeySecret" type="password" placeholder="••••••••••••••••" className="input-base" />
            </div>
            <div>
              <Label htmlFor="razorpayWebhookSecret" className="label-base">Webhook Secret</Label>
              <Input id="razorpayWebhookSecret" type="password" placeholder="whsec_xxxxxxxxxx" className="input-base" />
            </div>
            <div className="flex items-center gap-3">
              <Switch id="razorpayEnabled" defaultChecked />
              <Label htmlFor="razorpayEnabled" className="text-body-sm text-foreground cursor-pointer">Enable Razorpay</Label>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-border">
          <h3 className="font-heading text-heading-md mb-4">Stripe (International)</h3>
          <div className="grid lg:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="stripePublishableKey" className="label-base">Publishable Key *</Label>
              <Input id="stripePublishableKey" placeholder="pk_live_xxxxxxxxxx" className="input-base" />
            </div>
            <div>
              <Label htmlFor="stripeSecretKey" className="label-base">Secret Key *</Label>
              <Input id="stripeSecretKey" type="password" placeholder="sk_live_xxxxxxxxxx" className="input-base" />
            </div>
            <div>
              <Label htmlFor="stripeWebhookSecret" className="label-base">Webhook Secret</Label>
              <Input id="stripeWebhookSecret" type="password" placeholder="whsec_xxxxxxxxxx" className="input-base" />
            </div>
            <div className="flex items-center gap-3">
              <Switch id="stripeEnabled" />
              <Label htmlFor="stripeEnabled" className="text-body-sm text-foreground cursor-pointer">Enable Stripe</Label>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-border">
          <h3 className="font-heading text-heading-md mb-4">Other Payment Methods</h3>
          <div className="grid lg:grid-cols-3 gap-4">
            {[
              { id: 'cod', name: 'Cash on Delivery', icon: '💳', desc: 'Available up to ₹50,000' },
              { id: 'bank_transfer', name: 'Bank Transfer', icon: '🏦', desc: 'NEFT/RTGS/IMPS' },
              { id: 'emi', name: 'EMI Options', icon: '💳', desc: '3-24 months on credit cards' },
            ].map((method) => (
              <label key={method.id} className="flex items-center gap-3 p-4 rounded-xl border border-border hover:border-primary/50 hover:bg-primary/5 transition-colors cursor-pointer">
                <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
                <span className="text-2xl">{method.icon}</span>
                <div className="flex-1">
                  <p className="font-medium">{method.name}</p>
                  <p className="text-body-sm text-muted-foreground">{method.desc}</p>
                </div>
              </label>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ShippingSettings() {
  return (
    <div className="space-y-8 max-w-4xl" data-reveal-section>
      <div>
        <h2 className="font-heading text-heading-lg mb-2">Shipping Settings</h2>
        <p className="text-body text-muted-foreground">Configure shipping methods, rates, and zones</p>
      </div>

      <div className="space-y-6">
        <div>
          <h3 className="font-heading text-heading-md mb-4">Shipping Methods</h3>
          <div className="space-y-4">
            {[
              { id: 'standard', name: 'Standard Shipping', price: 500, freeThreshold: 50000, days: '3-7 business days', description: 'Standard delivery via trusted courier partners' },
              { id: 'express', name: 'Express Shipping', price: 1500, freeThreshold: null, days: '1-3 business days', description: 'Priority handling and expedited delivery' },
              { id: 'pickup', name: 'Store Pickup', price: 0, freeThreshold: null, days: 'Ready in 2 hours', description: 'Collect from nearest showroom' },
            ].map((method) => (
              <div key={method.id} className="p-4 rounded-xl border border-border bg-background hover:border-primary/50 hover:bg-primary/5 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
                      <div>
                        <h4 className="font-medium text-foreground">{method.name}</h4>
                        <p className="text-body-sm text-muted-foreground">{method.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-body-sm">
                      <span className={cn('font-medium', method.price === 0 ? 'text-emerald-600' : 'text-foreground')}>
                        {method.price === 0 ? 'FREE' : formatPrice(method.price)}
                      </span>
                      {method.freeThreshold && (
                        <span className="text-caption text-emerald-600">Free above {formatPrice(method.freeThreshold)}</span>
                      )}
                      <span className="text-muted-foreground">{method.days}</span>
                    </div>
                  </div>
                  <div className="mt-3 text-body-sm text-muted-foreground">{method.description}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-heading text-heading-md mb-4">Free Shipping Threshold</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="freeShippingThreshold" className="label-base">Free Shipping Threshold (₹)</Label>
                <Input id="freeShippingThreshold" type="number" defaultValue="50000" className="input-base" />
              </div>
              <div>
                <Label htmlFor="shippingZones" className="label-base">Shipping Zones</Label>
                <Select defaultValue="india" onValueChange={() => {}}>
                  <SelectTrigger className="input-base">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="india">All India</SelectItem>
                    <SelectItem value="metro">Metro Cities Only</SelectItem>
                    <SelectItem value="tier1">Tier 1 Cities</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TaxSettings() {
  return (
    <div className="space-y-8 max-w-4xl" data-reveal-section>
      <div>
        <h2 className="font-heading text-heading-lg mb-2">Tax Settings</h2>
        <p className="text-body text-muted-foreground">Configure GST rates and tax rules</p>
      </div>

      <div className="space-y-6">
        <div>
          <h3 className="font-heading text-heading-md mb-4">GST Rates</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left p-4 font-medium text-muted-foreground">Category</th>
                  <th className="text-center p-4 font-medium text-muted-foreground">CGST</th>
                  <th className="text-center p-4 font-medium text-muted-foreground">SGST</th>
                  <th className="text-center p-4 font-medium text-muted-foreground">IGST</th>
                  <th className="text-center p-4 font-medium text-muted-foreground">Total GST</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { category: 'Gold Jewellery', cgst: 1.5, sgst: 1.5, igst: 3 },
                  { category: 'Diamond Jewellery', cgst: 1.5, sgst: 1.5, igst: 3 },
                  { category: 'Silver Jewellery', cgst: 1.5, sgst: 1.5, igst: 3 },
                  { category: 'Gemstone Jewellery', cgst: 1.5, sgst: 1.5, igst: 3 },
                  { category: 'Imitation Jewellery', cgst: 9, sgst: 9, igst: 18 },
                  { category: 'Gold Coins/Bullion', cgst: 1.5, sgst: 1.5, igst: 3 },
                  { category: 'Silver Coins', cgst: 1.5, sgst: 1.5, igst: 3 },
                ].map((rate) => (
                  <tr key={rate.category} className="border-b border-border hover:bg-muted/50">
                    <td className="p-4 font-medium text-foreground">{rate.category}</td>
                    <td className="text-center p-4 text-body">{rate.cgst}%</td>
                    <td className="text-center p-4 text-body">{rate.sgst}%</td>
                    <td className="text-center p-4 text-body">{rate.igst}%</td>
                    <td className="text-center p-4 font-medium text-primary">{rate.cgst + rate.sgst}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h3 className="font-heading text-heading-md mb-4">Tax Exemptions</h3>
          <div className="space-y-4">
            <Label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
              <div>
                <p className="font-medium text-foreground">Exempt export orders from GST</p>
                <p className="text-body-sm text-muted-foreground">Zero-rated supply for exports</p>
              </div>
            </Label>
            <Label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
              <div>
                <p className="font-medium text-foreground">Exempt SEZ supplies from GST</p>
                <p className="text-body-sm text-muted-foreground">Special Economic Zone supplies</p>
              </div>
            </Label>
            <Label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
              <div>
                <p className="font-medium text-foreground">Auto-calculate TCS on high-value orders</p>
                <p className="text-body-sm text-muted-foreground">20C TCS for orders above ₹50L</p>
              </div>
            </Label>
          </div>
        </div>
      </div>
    </div>
  );
}

function NotificationSettings() {
  return (
    <div className="space-y-8 max-w-4xl" data-reveal-section>
      <div>
        <h2 className="font-heading text-heading-lg mb-2">Notification Settings</h2>
        <p className="text-body text-muted-foreground">Configure email, SMS, and push notifications</p>
      </div>

      <div className="space-y-8">
        <div>
          <h3 className="font-heading text-heading-md mb-4">Email Notifications</h3>
          <div className="space-y-4">
            {[
              { key: 'orderConfirmation', label: 'Order Confirmation', desc: 'Sent when order is placed' },
              { key: 'paymentSuccess', label: 'Payment Success', desc: 'Sent when payment is confirmed' },
              { key: 'orderShipped', label: 'Order Shipped', desc: 'Sent with tracking details' },
              { key: 'orderDelivered', label: 'Order Delivered', desc: 'Sent with delivery confirmation' },
              { key: 'orderCancelled', label: 'Order Cancelled', desc: 'Sent when order is cancelled' },
              { key: 'reviewRequest', label: 'Review Request', desc: 'Sent after delivery for reviews' },
              { key: 'priceDrop', label: 'Price Drop Alert', desc: 'Notify when wishlist items drop in price' },
              { key: 'backInStock', label: 'Back in Stock Alert', desc: 'Notify when wishlist items restock' },
              { key: 'promotional', label: 'Promotional Emails', desc: 'Marketing campaigns and offers' },
            ].map((notification) => (
              <Label key={notification.key} className="flex items-center justify-between py-3 border-b border-border">
                <div className="flex items-center gap-3">
                  <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-border text-primary focus-visible:ring-primary" />
                  <div>
                    <p className="font-medium text-foreground">{notification.label}</p>
                    <p className="text-body-sm text-muted-foreground">{notification.desc}</p>
                  </div>
                </Label>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-heading text-heading-md mb-4">SMS Notifications</h3>
            <div className="space-y-4">
              {[
                { key: 'orderSMS', label: 'Order Updates', desc: 'SMS for order status changes' },
                { key: 'otpSMS', label: 'OTP Verification', desc: 'SMS for login and verification' },
                { key: 'promoSMS', label: 'Promotional SMS', desc: 'Marketing offers via SMS' },
              ].map((notification) => (
                <Label key={notification.key} className="flex items-center justify-between py-3 border-b border-border">
                  <div>
                    <p className="font-medium text-foreground">{notification.label}</p>
                    <p className="text-body-sm text-muted-foreground">{notification.desc}</p>
                  </div>
                  <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
                </Label>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-heading text-heading-md mb-4">Push Notifications</h3>
            <div className="space-y-4">
              {[
                { key: 'pushOrders', label: 'Order Updates', desc: 'Push for order status changes' },
                { key: 'pushPromo', label: 'Promotions', desc: 'Push for special offers' },
                { key: 'pushAppointments', label: 'Appointments', desc: 'Reminders for booked appointments' },
              ].map((notification) => (
                <Label key={notification.key} className="flex items-center justify-between py-3 border-b border-border">
                  <div>
                    <p className="font-medium text-foreground">{notification.label}</p>
                    <p className="text-body-sm text-muted-foreground">{notification.desc}</p>
                  </div>
                  <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
                </Label>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-border">
            <h3 className="font-heading text-heading-md mb-4">Email Templates</h3>
            <div className="grid lg:grid-cols-2 gap-6">
              {['Order Confirmation', 'Shipping Confirmation', 'Delivery Confirmation', 'Password Reset', 'Welcome Email', 'Review Request'].map((template) => (
                <Link key={template} href={`/admin/settings/notifications/templates/${template.toLowerCase().replace(/\s+/g, '-')}`} className="p-4 rounded-xl border border-border hover:border-primary/50 hover:bg-primary/5 transition-colors">
                  <p className="font-medium text-foreground">{template}</p>
                  <p className="text-body-sm text-muted-foreground">Customize email template</p>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SecuritySettings() {
  return (
    <div className="space-y-8 max-w-4xl" data-reveal-section>
      <div>
        <h2 className="font-heading text-heading-lg mb-2">Security Settings</h2>
        <p className="text-body text-muted-foreground">Manage authentication, access control, and security policies</p>
      </div>

      <div className="space-y-8">
        <div>
          <h3 className="font-heading text-heading-md mb-4">Two-Factor Authentication</h3>
          <div className="space-y-4">
            <Label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
              <div>
                <p className="font-medium text-foreground">Require 2FA for admin users</p>
                <p className="text-body-sm text-muted-foreground">Require all admin users to enable 2FA</p>
              </div>
            </Label>
            <Label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
              <div>
                <p className="font-medium text-foreground">Require 2FA for customer accounts</p>
                <p className="text-body-sm text-muted-foreground">Optional 2FA for customer login</p>
              </div>
            </Label>
            <Label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
              <div>
                <p className="font-medium text-foreground">Enforce strong passwords</p>
                <p className="text-body-sm text-muted-foreground">Minimum 8 chars, uppercase, lowercase, number, symbol</p>
              </div>
            </Label>
          </div>
        </div>

        <div>
          <h3 className="font-heading text-heading-md mb-4">Session Management</h3>
          <div className="space-y-4">
            <div>
              <Label htmlFor="sessionTimeout" className="label-base">Session Timeout (minutes)</Label>
              <Input id="sessionTimeout" type="number" defaultValue="30" min="5" max="1440" className="input-base" />
            </div>
            <div>
              <Label htmlFor="maxConcurrentSessions" className="label-base">Max Concurrent Sessions</Label>
              <Input id="maxConcurrentSessions" type="number" defaultValue="5" min="1" max="20" className="input-base" />
            </div>
            <Label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
              <div>
                <p className="font-medium text-foreground">Invalidate sessions on password change</p>
                <p className="text-body-sm text-muted-foreground">Force logout on all devices when password changes</p>
              </div>
            </Label>
          </div>
        </div>

        <div>
          <h3 className="font-heading text-heading-md mb-4">Access Control</h3>
          <Label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
            <div>
              <p className="font-medium text-foreground">IP Whitelisting for Admin Panel</p>
              <p className="text-body-sm text-muted-foreground">Restrict admin access to specific IP addresses</p>
            </div>
          </Label>
          <Label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
            <div>
              <p className="font-medium text-foreground">Geo-blocking</p>
              <p className="text-body-sm text-muted-foreground">Block access from high-risk countries</p>
            </div>
          </Label>
        </div>

        <div>
          <h3 className="font-heading text-heading-md mb-4">Audit Logging</h3>
          <Label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
            <div>
              <p className="font-medium text-foreground">Enable Audit Logs</p>
              <p className="text-body-sm text-muted-foreground">Log all admin actions for compliance</p>
            </div>
          </Label>
        </div>
      </div>
    </div>
  );
}

function SeoSettings() {
  return (
    <div className="space-y-8 max-w-4xl" data-reveal-section>
      <div>
        <h2 className="font-heading text-heading-lg mb-2">SEO Settings</h2>
        <p className="text-body text-muted-foreground">Optimize your store for search engines</p>
      </div>

      <div className="space-y-8">
        <div>
          <h3 className="font-heading text-heading-md mb-4">Global SEO</h3>
          <div className="space-y-6">
            <div>
              <Label htmlFor="seoTitle" className="label-base">Default SEO Title</Label>
              <Input id="seoTitle" defaultValue="AURELIA JEWELS | Timeless Elegance, Crafted Forever" className="input-base" />
            </div>
            <div>
              <Label htmlFor="seoDescription" className="label-base">Default SEO Description</Label>
              <Textarea id="seoDescription" defaultValue="Discover exquisite diamond, gold, and gemstone jewellery. Handcrafted with precision. Free shipping, easy returns, lifetime warranty." className="input-base min-h-[80px] resize-y" />
            </div>
            <div>
              <Label htmlFor="seoKeywords" className="label-base">Default Keywords</Label>
              <Input id="seoKeywords" defaultValue="jewellery, diamond, gold, bridal, engagement rings, gemstones, luxury, handcrafted" className="input-base" />
            </div>
            <div>
              <Label htmlFor="canonicalUrl" className="label-base">Canonical URL</Label>
              <Input id="canonicalUrl" defaultValue="https://aureliajewels.com" className="input-base" />
            </div>
          </div>

          <div>
            <h3 className="font-heading text-heading-md mb-4">Open Graph / Social</h3>
            <div className="space-y-4">
              <div>
                <Label htmlFor="ogTitle" className="label-base">OG Title</Label>
                <Input id="ogTitle" defaultValue="AURELIA JEWELS | Timeless Elegance, Crafted Forever" className="input-base" />
              </div>
              <div>
                <Label htmlFor="ogDescription" className="label-base">OG Description</Label>
                <Textarea id="ogDescription" defaultValue="Discover exquisite diamond, gold, and gemstone jewellery. Handcrafted with precision." className="input-base min-h-[80px] resize-y" />
              </div>
              <div>
                <Label htmlFor="ogImage" className="label-base">OG Image URL</Label>
                <Input id="ogImage" defaultValue="https://aureliajewels.com/images/og-default.jpg" className="input-base" />
              </div>
              <div>
                <Label htmlFor="twitterHandle" className="label-base">Twitter Handle</Label>
                <Input id="twitterHandle" defaultValue="@aureliajewels" className="input-base" />
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-heading text-heading-md mb-4">Structured Data</h3>
            <div className="space-y-4">
              <Label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
                <div>
                  <p className="font-medium text-foreground">Enable JSON-LD structured data</p>
                  <p className="text-body-sm text-muted-foreground">Product, Organization, Website, Breadcrumb schemas</p>
                </div>
              </Label>
              <Label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
                <div>
                  <p className="font-medium text-foreground">Product schema</p>
                  <p className="text-body-sm text-muted-foreground">Price, availability, reviews, brand</p>
                </div>
              </Label>
              <Label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
                <div>
                  <p className="font-medium text-foreground">Organization schema</p>
                  <p className="text-body-sm text-muted-foreground">Logo, contact, social profiles, sameAs</p>
                </div>
              </Label>
              <Label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
                <div>
                  <p className="font-medium text-foreground">Breadcrumb schema</p>
                  <p className="text-body-sm text-muted-foreground">Category and product breadcrumbs</p>
                </div>
              </Label>
            </div>
          </div>

          <div>
            <h3 className="font-heading text-heading-md mb-4">Sitemap & Robots</h3>
            <div className="space-y-4">
              <Label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
                <div>
                  <p className="font-medium text-foreground">Auto-generate sitemap.xml</p>
                  <p className="text-body-sm text-muted-foreground">Includes products, categories, pages, blog posts</p>
                </div>
              </Label>
              <Label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
                <div>
                  <p className="font-medium text-foreground">Auto-generate robots.txt</p>
                  <p className="text-body-sm text-muted-foreground">Allow all crawlers, disallow admin paths</p>
                </div>
              </Label>
              <div>
                <Label htmlFor="sitemapFrequency" className="label-base">Sitemap Update Frequency</Label>
                <Select defaultValue="daily" onValueChange={() => {}}>
                  <SelectTrigger className="input-base w-auto">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hourly">Hourly</SelectItem>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LocalizationSettings() {
  return (
    <div className="space-y-8 max-w-4xl" data-reveal-section>
      <div>
        <h2 className="font-heading text-heading-lg mb-2">Localization</h2>
        <p className="text-body text-muted-foreground">Configure languages, currencies, and regional settings</p>
      </div>

      <div className="space-y-8">
        <div>
          <h3 className="font-heading text-heading-md mb-4">Languages</h3>
          <div className="space-y-4">
            {[
              { code: 'en', name: 'English', native: 'English', flag: '🇬🇧', default: true },
              { code: 'hi', name: 'Hindi', native: 'हिन्दी', flag: '🇮🇳', default: false },
              { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', flag: '🇮🇳', default: false },
            ].map((lang) => (
              <Label key={lang.code} className="flex items-center gap-4 p-4 bg-background border border-border rounded-xl hover:border-primary/50 transition-colors">
                <span className="text-2xl">{lang.flag}</span>
                <div className="flex-1">
                  <p className="font-medium text-foreground">{lang.name}</p>
                  <p className="text-body-sm text-muted-foreground">{lang.native} ({lang.code})</p>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" defaultChecked={lang.default} className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
                  <span className="text-body-sm text-muted-foreground">Default</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-heading text-heading-md mb-4">Currencies</h3>
            <div className="space-y-4">
              {[
                { code: 'INR', name: 'Indian Rupee', symbol: '₹', rate: 1, default: true },
                { code: 'USD', name: 'US Dollar', symbol: '$', rate: 0.012, default: false },
                { code: 'EUR', name: 'Euro', symbol: '€', rate: 0.011, default: false },
                { code: 'GBP', name: 'British Pound', symbol: '£', rate: 0.0095, default: false },
              ].map((currency) => (
                <Label key={currency.code} className="flex items-center gap-4 p-4 bg-background border border-border rounded-xl hover:border-primary/50 transition-colors">
                  <span className="text-2xl">{currency.symbol}</span>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{currency.name} ({currency.code})</p>
                    <p className="text-body-sm text-muted-foreground">1 {currency.code} = {currency.rate} INR</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <input type="checkbox" defaultChecked={currency.default} className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
                    <span className="text-body-sm text-muted-foreground">Default</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-heading text-heading-md mb-4">Regional Settings</h3>
            <div className="grid lg:grid-cols-3 gap-6">
              <div>
                <Label htmlFor="timezone" className="label-base">Timezone</Label>
                <Select defaultValue="Asia/Kolkata" onValueChange={() => {}}>
                  <SelectTrigger className="input-base">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Asia/Kolkata">India Standard Time (GMT+5:30)</SelectItem>
                    <SelectItem value="UTC">UTC (GMT+0)</SelectItem>
                    <SelectItem value="America/New_York">Eastern Time (GMT-5)</SelectItem>
                    <SelectItem value="Europe/London">London (GMT+0/+1)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="dateFormat" className="label-base">Date Format</Label>
                <Select defaultValue="DD/MM/YYYY" onValueChange={() => {}}>
                  <SelectTrigger className="input-base">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DD/MM/YYYY">DD/MM/YYYY (31/12/2024)</SelectItem>
                    <SelectItem value="MM/DD/YYYY">MM/DD/YYYY (12/31/2024)</SelectItem>
                    <SelectItem value="YYYY-MM-DD">YYYY-MM-DD (2024-12-31)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="numberFormat" className="label-base">Number Format</Label>
                <Select defaultValue="en-IN" onValueChange={() => {}}>
                  <SelectTrigger className="input-base">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en-IN">Indian (1,00,000)</SelectItem>
                    <SelectItem value="en-US">US (100,000)</SelectItem>
                    <SelectItem value="de-DE">German (100.000)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdvancedSettings() {
  return (
    <div className="space-y-8 max-w-4xl" data-reveal-section>
      <div>
        <h2 className="font-heading text-heading-lg mb-2">Advanced Settings</h2>
        <p className="text-body text-muted-foreground">Advanced configuration options</p>
      </div>

      <div className="space-y-8">
        <div>
          <h3 className="font-heading text-heading-md mb-4">API & Integrations</h3>
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="apiRateLimit" className="label-base">API Rate Limit (req/min)</Label>
                <Input id="apiRateLimit" type="number" defaultValue="100" className="input-base" />
              </div>
              <div>
                <Label htmlFor="webhookTimeout" className="label-base">Webhook Timeout (seconds)</Label>
                <Input id="webhookTimeout" type="number" defaultValue="30" className="input-base" />
              </div>
            </div>
            <div className="space-y-4 mt-6">
              <Label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
                <div>
                  <p className="font-medium text-foreground">Enable API Access</p>
                  <p className="text-body-sm text-muted-foreground">Allow external API access with API keys</p>
                </div>
              </Label>
              <Label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
                <div>
                  <p className="font-medium text-foreground">Enable Webhooks</p>
                  <p className="text-body-sm text-muted-foreground">Receive real-time events via webhooks</p>
                </div>
              </Label>
            </div>
          </div>

          <div>
            <h3 className="font-heading text-heading-md mb-4">Performance & Caching</h3>
            <div className="grid lg:grid-cols-3 gap-6">
              <div>
                <Label htmlFor="cacheTTL" className="label-base">Cache TTL (seconds)</Label>
                <Input id="cacheTTL" type="number" defaultValue="300" className="input-base" />
              </div>
              <div>
                <Label htmlFor="staticCacheTTL" className="label-base">Static Asset Cache TTL (days)</Label>
                <Input id="staticCacheTTL" type="number" defaultValue="365" className="input-base" />
              </div>
              <div>
                <Label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
                  <div>
                    <p className="font-medium text-foreground">Enable CDN</p>
                    <p className="text-body-sm text-muted-foreground">Use CDN for static assets</p>
                  </div>
                </Label>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-heading text-heading-md mb-4">Maintenance Mode</h3>
            <div className="space-y-4">
              <Label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
                <div>
                  <p className="font-medium text-foreground">Enable Maintenance Mode</p>
                  <p className="text-body-sm text-muted-foreground">Show maintenance page to all non-admin users</p>
                </div>
              </Label>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="maintenanceMessage" className="label-base">Maintenance Message</Label>
                  <Textarea
                    defaultValue="We're currently performing scheduled maintenance. Please check back soon."
                    className="input-base min-h-[80px] resize-y"
                  />
                </div>
                <div>
                  <Label htmlFor="maintenanceRetryAfter" className="label-base">Retry-After (seconds)</Label>
                  <Input id="maintenanceRetryAfter" type="number" defaultValue="3600" className="input-base" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminSettings;