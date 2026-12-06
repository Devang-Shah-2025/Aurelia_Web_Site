'use client';

import Link from 'next/link';
import { Facebook, Instagram, Twitter, Youtube, Pinterest, Linkedin, MapPin, Phone, Mail, Truck, Shield, RotateCcw, Crown, Heart, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { brandConfig } from '@/config/brand';

const footerLinks = {
  shop: [
    { label: 'All Jewellery', href: '/shop' },
    { label: 'Bridal Collection', href: '/shop/bridal' },
    { label: 'Diamond Jewellery', href: '/shop/diamond' },
    { label: 'Gold Jewellery', href: '/shop/gold' },
    { label: 'Silver Jewellery', href: '/shop/silver' },
    { label: 'Gemstone Jewellery', href: '/shop/gemstone' },
    { label: "Men's Jewellery", href: '/shop/mens' },
    { label: 'Kids Jewellery', href: '/shop/kids' },
    { label: 'Gifting', href: '/shop/gifting' },
  ],
  collections: [
    { label: 'Royal Heritage', href: '/collections/royal-heritage' },
    { label: 'Modern Minimalist', href: '/collections/modern-minimalist' },
    { label: 'Bridal Splendor', href: '/collections/bridal-splendor' },
    { label: 'Celestial Diamonds', href: '/collections/celestial-diamonds' },
    { label: 'Temple Traditions', href: '/collections/temple-traditions' },
  ],
  services: [
    { label: 'Book Appointment', href: '/appointments' },
    { label: 'Custom Design', href: '/custom-design' },
    { label: 'Gold Testing', href: '/services/gold-testing' },
    { label: 'Jewellery Repair', href: '/services/repair' },
    { label: 'Jewellery Appraisal', href: '/services/appraisal' },
    { label: 'Video Consultation', href: '/appointments/video' },
    { label: 'Gold Savings Scheme', href: '/gold-savings' },
    { label: 'Old Gold Exchange', href: '/old-gold-exchange' },
  ],
  support: [
    { label: 'Contact Us', href: '/contact' },
    { label: 'FAQs', href: '/faq' },
    { label: 'Shipping Info', href: '/shipping' },
    { label: 'Returns & Exchange', href: '/returns' },
    { label: 'Size Guide', href: '/size-guide' },
    { label: 'Track Order', href: '/track-order' },
    { label: 'Warranty', href: '/warranty' },
    { label: 'Store Locator', href: '/stores' },
  ],
  company: [
    { label: 'About Us', href: '/about' },
    { label: 'Our Heritage', href: '/heritage' },
    { label: 'Craftsmanship', href: '/craftsmanship' },
    { label: 'Sustainability', href: '/sustainability' },
    { label: 'Careers', href: '/careers' },
    { label: 'Press', href: '/press' },
    { label: 'Blog', href: '/journal' },
    { label: 'Investor Relations', href: '/investors' },
  ],
};

const socialLinks = [
  { icon: Instagram, href: brandConfig.social.instagram, label: 'Instagram' },
  { icon: Facebook, href: brandConfig.social.facebook, label: 'Facebook' },
  { icon: Twitter, href: brandConfig.social.twitter, label: 'Twitter' },
  { icon: Youtube, href: brandConfig.social.youtube, label: 'YouTube' },
  { icon: Pinterest, href: brandConfig.social.pinterest, label: 'Pinterest' },
  { icon: Linkedin, href: brandConfig.social.linkedin, label: 'LinkedIn' },
];

const trustBadges = [
  { icon: Shield, label: 'BIS Hallmarked', desc: 'Government certified purity' },
  { icon: Crown, label: 'Lifetime Warranty', desc: 'On all manufacturing defects' },
  { icon: Truck, label: 'Free Shipping', desc: 'On orders above ₹50,000' },
  { icon: RotateCcw, label: 'Easy Returns', desc: '30-day return policy' },
  { icon: Heart, label: 'Secure Payment', desc: 'Razorpay & Stripe protected' },
  { icon: Star, label: 'Expert Support', desc: 'Gemologist assistance available' },
];

const paymentMethods = [
  { label: 'Visa', icon: '💳' },
  { label: 'Mastercard', icon: '💳' },
  { label: 'RuPay', icon: '💳' },
  { label: 'UPI', icon: '📱' },
  { label: 'Net Banking', icon: '🏦' },
  { label: 'EMI', icon: '💰' },
  { label: 'Razorpay', icon: '🔒' },
  { label: 'Stripe', icon: '🔒' },
];

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-onyx-900 text-ivory-100" role="contentinfo">
      {/* Trust Badges */}
      <div className="border-b border-onyx-800 py-6">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {trustBadges.map((badge, index) => (
              <div
                key={badge.label}
                className="flex items-center gap-3 p-4 rounded-xl bg-onyx-800/50 hover:bg-onyx-700/50 transition-colors"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <badge.icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-medium text-body-sm">{badge.label}</p>
                  <p className="text-caption text-ivory-200/60">{badge.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="py-16 lg:py-24">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-12">
            {/* Brand */}
            <div className="col-span-2 lg:col-span-1 space-y-6">
              <Link href="/" className="flex items-center gap-2" aria-label="AURELIA JEWELS Home">
                <svg className="w-10 h-10 text-primary" viewBox="0 0 100 100" fill="none" aria-hidden="true">
                  <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2"/>
                  <path d="M50 20 L50 80 M20 50 L80 50" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  <circle cx="50" cy="50" r="15" stroke="currentColor" strokeWidth="1.5"/>
                  <circle cx="50" cy="50" r="5" fill="currentColor"/>
                </svg>
                <span className="font-display text-heading-lg">AURELIA JEWELS</span>
              </Link>
              <p className="text-body text-ivory-200/70 leading-relaxed">
                {brandConfig.tagline}
              </p>
              <p className="text-body-sm text-ivory-200/50">
                {brandConfig.contact.address.line1}<br />
                {brandConfig.contact.address.line2}<br />
                {brandConfig.contact.address.city}, {brandConfig.contact.address.state} {brandConfig.contact.address.pincode}
              </p>

              {/* Social */}
              <div className="flex items-center gap-3 pt-2">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-onyx-800 text-ivory-200/70 hover:bg-primary hover:text-primary-foreground transition-colors"
                    aria-label={social.label}
                  >
                    <social.icon className="w-5 h-5" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>

            {/* Shop */}
            <nav aria-label="Shop">
              <h3 className="font-heading text-heading-sm mb-4">Shop</h3>
              <ul className="space-y-3">
                {footerLinks.shop.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="footer-link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Collections */}
            <nav aria-label="Collections">
              <h3 className="font-heading text-heading-sm mb-4">Collections</h3>
              <ul className="space-y-3">
                {footerLinks.collections.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="footer-link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Services */}
            <nav aria-label="Services">
              <h3 className="font-heading text-heading-sm mb-4">Services</h3>
              <ul className="space-y-3">
                {footerLinks.services.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="footer-link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Support */}
            <nav aria-label="Support">
              <h3 className="font-heading text-heading-sm mb-4">Support</h3>
              <ul className="space-y-3">
                {footerLinks.support.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="footer-link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Company */}
            <nav aria-label="Company">
              <h3 className="font-heading text-heading-sm mb-4">Company</h3>
              <ul className="space-y-3">
                {footerLinks.company.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="footer-link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>

      {/* Contact & Newsletter */}
      <div className="border-t border-onyx-800 py-12">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
            {/* Contact Info */}
            <div className="space-y-4">
              <h3 className="font-heading text-heading-md">Visit Our Flagship</h3>
              <div className="space-y-3">
                <a href="tel:+912267890123" className="flex items-center gap-3 text-body text-ivory-200/70 hover:text-primary transition-colors">
                  <Phone className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                  <span>{brandConfig.contact.phone}</span>
                </a>
                <a href="mailto:hello@aureliajewels.com" className="flex items-center gap-3 text-body text-ivory-200/70 hover:text-primary transition-colors">
                  <Mail className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                  <span>hello@aureliajewels.com</span>
                </a>
                <address className="flex items-start gap-3 text-body text-ivory-200/70 not-italic">
                  <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    {brandConfig.contact.address.line1}<br />
                    {brandConfig.contact.address.line2}<br />
                    {brandConfig.contact.address.city}, {brandConfig.contact.address.state} {brandConfig.contact.address.pincode}
                  </span>
                </address>
              </div>
            </div>

            {/* Store Hours */}
            <div className="space-y-4">
              <h3 className="font-heading text-heading-md">Store Hours</h3>
              <dl className="space-y-2">
                <div className="flex justify-between gap-4">
                  <dt className="text-body text-ivory-200/70">Monday - Saturday</dt>
                  <dd className="text-body font-medium text-ivory-100">10:00 AM - 9:00 PM</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-body text-ivory-200/70">Sunday</dt>
                  <dd className="text-body font-medium text-ivory-100">11:00 AM - 8:00 PM</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-body text-ivory-200/70">Public Holidays</dt>
                  <dd className="text-body font-medium text-ivory-100">11:00 AM - 6:00 PM</dd>
                </div>
              </dl>
            </div>

            {/* Newsletter */}
            <div className="space-y-4">
              <h3 className="font-heading text-heading-md">Join Our World</h3>
              <p className="text-body text-ivory-200/70">
                Subscribe for exclusive access to new collections, private sales, and jewellery insights.
              </p>
              <form className="newsletter-form" action="/api/newsletter" method="POST">
                <label htmlFor="footer-email" className="sr-only">Email address</label>
                <input
                  id="footer-email"
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  className="newsletter-input bg-onyx-800 border-onyx-700 text-ivory-100 placeholder-ivory-200/50"
                  required
                  autoComplete="email"
                />
                <button type="submit" className="newsletter-button">
                  Subscribe
                </button>
              </form>
              <p className="text-caption text-ivory-200/50">
                By subscribing, you agree to our <Link href="/privacy" className="underline hover:text-primary">Privacy Policy</Link>.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="py-8 border-t border-onyx-800">
        <div className="container-custom">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-body-sm text-ivory-200/60">Accepted Payment Methods</p>
            <div className="flex items-center gap-4 flex-wrap">
              {paymentMethods.map((method) => (
                <span key={method.label} className="flex items-center gap-1.5 text-body-sm text-ivory-200/70">
                  <span aria-hidden="true">{method.icon}</span>
                  {method.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="py-6 border-t border-onyx-800">
        <div className="container-custom">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-body-sm text-ivory-200/50">
              © {currentYear} {brandConfig.legalName}. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-capitalize">
              <Link href="/privacy" className="footer-link text-caption">Privacy Policy</Link>
              <Link href="/terms" className="footer-link text-caption">Terms of Service</Link>
              <Link href="/cookies" className="footer-link text-caption">Cookie Policy</Link>
              <Link href="/accessibility" className="footer-link text-caption">Accessibility</Link>
              <Link href="/sitemap" className="footer-link text-caption">Sitemap</Link>
            </div>
            <div className="flex items-center gap-2 text-caption text-ivory-200/50">
              <span>Made with</span>
              <span className="text-rose-500" aria-hidden="true">♥</span>
              <span>in India</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}