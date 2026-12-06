'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { 
  ChevronRight, CheckCircle, AlertCircle, Loader2, CreditCard, 
  Smartphone, Banknote, Building2, Shield, Truck, Crown, RotateCcw, 
  Mail, MapPin, Phone, User, Lock, Eye, EyeOff, Sparkles, ArrowRight
} from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { magneticButton, goldShimmer, staggerIn } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic, useGoldShimmer } from '@/animations/anime-toolkit';
import { useCartStore, useAuthStore } from '@/store';
import { Layout } from '@/components/layout/MainLayout';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ProductCard } from '@/components/shop/ProductCard';

const shippingThreshold = 50000;
const baseShipping = 500;

const checkoutSchema = z.object({
  shippingAddress: z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    addressLine1: z.string().min(1, 'Address is required'),
    addressLine2: z.string().optional(),
    city: z.string().min(1, 'City is required'),
    state: z.string().min(1, 'State is required'),
    postalCode: z.string().regex(/^[1-9][0-9]{5}$/, 'Please enter a valid PIN code'),
    country: z.string().default('IN'),
    phone: z.string().regex(/^(\+91|91)?[6-9]\d{9}$/, 'Please enter a valid phone number'),
  }),
  billingAddress: z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    addressLine1: z.string().min(1, 'Address is required'),
    addressLine2: z.string().optional(),
    city: z.string().min(1, 'City is required'),
    state: z.string().min(1, 'State is required'),
    postalCode: z.string().regex(/^[1-9][0-9]{5}$/, 'Please enter a valid PIN code'),
    country: z.string().default('IN'),
    phone: z.string().regex(/^(\+91|91)?[6-9]\d{9}$/, 'Please enter a valid phone number'),
  }),
  shippingMethod: z.string().default('standard'),
  paymentMethod: z.enum(['razorpay', 'stripe', 'cod', 'bank_transfer', 'emi']),
  couponCode: z.string().optional(),
  giftWrap: z.boolean().default(false),
  giftMessage: z.string().optional(),
  engraving: z.object({
    text: z.string().max(50, 'Engraving text must be 50 characters or less').optional(),
    font: z.string().optional(),
    position: z.string().optional(),
  }).optional(),
  saveInfo: z.boolean().default(false),
  termsAccepted: z.boolean().refine(val => val === true, 'You must accept the terms and conditions'),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

const indianStates = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir',
  'Ladakh', 'Lakshadweep', 'Puducherry'
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getSubtotal, getTotalItems } = useCartStore();
  const { user, isAuthenticated } = useAuthStore();
  const [step, setStep] = useState<'shipping' | 'payment' | 'review' | 'success'>('shipping');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  
  const formRef = useRef<HTMLFormElement>(null);
  const { animate } = useAnimeScope();
  const { user } = useAuthStore();
  const { items, getSubtotal, getTotalItems } = useCartStore();
  
  const subtotal = getSubtotal();
  const shipping = subtotal > 50000 ? 0 : 500;
  const tax = Math.round((subtotal + shipping) * 0.03);
  const total = subtotal + shipping + tax;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    setError,
    clearErrors,
  } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      shippingMethod: 'standard',
      paymentMethod: 'razorpay',
      giftWrap: false,
      saveInfo: true,
      termsAccepted: false,
    },
  );

  const watchShippingMethod = watch('shippingMethod');
  const watchPaymentMethod = watch('paymentMethod');
  const watchSameAsShipping = watch('sameAsShipping');

  // Pre-fill from user profile if authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      setValue('shippingAddress.firstName', user.name?.split(' ')[0] || '');
      setValue('shippingAddress.lastName', user.name?.split(' ').slice(1).join(' ') || '');
      setValue('shippingAddress.phone', user.phone || '');
      // Would fill more from user profile
    }
  }, [isAuthenticated, user, setValue]);

  // Stagger animation on mount
  useEffect(() => {
    const sections = document.querySelectorAll('[data-checkout-section]');
    staggerIn(Array.from(sections), {
      startDelay: 0.1,
      staggerDelay: 0.1,
      translateY: 30,
      duration: 600,
    });
  }, []);

  const subtotal = useCartStore.getState().getSubtotal();
  const shippingCost = subtotal > 50000 ? 0 : 500;
  const tax = Math.round((subtotal + shippingCost) * 0.03);
  const total = subtotal + shippingCost + tax;

  const handleSubmit = async (data: CheckoutForm) => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        setErrorMessage(result.error || 'Checkout failed. Please try again.');
        return;
      }

      if (data.paymentMethod === 'razorpay' || data.paymentMethod === 'stripe') {
        // Redirect to payment page
        router.push(`/checkout/payment?orderId=${result.data.orderId}&method=${data.paymentMethod}`);
      } else {
        setStep('success');
      }
    } catch (err) {
      setErrorMessage('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    if (step === 'payment') setStep('shipping');
    else if (step === 'review') setStep('payment');
  };

  const handleNext = () => {
    if (step === 'shipping') setStep('payment');
    else if (step === 'payment') setStep('review');
  };

  const shippingMethods = [
    { id: 'standard', name: 'Standard Shipping', price: subtotal > 50000 ? 0 : 500, days: '3-7 business days', description: 'Free on orders above ₹50,000' },
    { id: 'express', name: 'Express Shipping', price: 1500, days: '1-3 business days', description: 'Priority handling and delivery' },
    { id: 'pickup', name: 'Store Pickup', price: 0, days: 'Ready in 2 hours', description: 'Pick up from nearest showroom' },
  ];

  const paymentMethods = [
    { id: 'razorpay', name: 'Razorpay', icon: CreditCard, desc: 'UPI, Cards, Net Banking, Wallets', badge: 'Recommended' },
    { id: 'stripe', name: 'Stripe', icon: CreditCard, desc: 'International Cards, Apple Pay, Google Pay', badge: 'International' },
    { id: 'cod', name: 'Cash on Delivery', icon: Banknote, desc: 'Pay when you receive (max ₹50,000)', badge: 'Available' },
    { id: 'emi', name: 'EMI Options', icon: CreditCard, desc: '3-24 months EMI on credit cards', badge: 'Available' },
  ];

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        {/* Progress Indicator */}
        <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b border-border">
          <div className="container-custom">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-4">
                {['shipping', 'payment', 'review'].map((s, i) => (
                  <React.Fragment key={s}>
                    <div className={cn(
                      'flex items-center gap-2',
                      step === s || (i < ['shipping', 'payment', 'review'].indexOf(step)) ? 'text-primary' : 'text-muted-foreground'
                    )}>
                      <div className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center text-caption font-medium transition-all',
                        step === s || (i < ['shipping', 'payment', 'review'].indexOf(step))
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                      )}>
                        {i < ['shipping', 'payment', 'review'].indexOf(step) ? (
                          <CheckCircle className="w-4 h-4" />
                        ) : (
                          <span>{i + 1}</span>
                        )}
                      </div>
                      <span className="hidden sm:inline font-medium text-body-sm capitalize">{s}</span>
                    </div>
                    {i < 2 && (
                      <div className={cn(
                        'w-16 h-0.5 mx-2 transition-colors',
                        i < ['shipping', 'payment', 'review'].indexOf(step) ? 'bg-primary' : 'bg-border'
                      )} />
                    )}
                  </React.Fragment>
                ))}
              </div>
              <div className="flex items-center gap-2 text-caption text-muted-foreground">
                <span>Step {['shipping', 'payment', 'review'].indexOf(step) + 1} of 3</span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar Mobile */}
        <div className="lg:hidden h-2 bg-muted">
          <div 
            className="h-full bg-gradient-to-r from-primary-700 via-primary-400 to-primary-200 transition-all duration-300"
            style={{ width: `${((['shipping', 'payment', 'review'].indexOf(step)) / 2) * 100}%` }}
          />
        </div>

        {/* Error/Success Messages */}
        {errorMessage && (
          <div className="container-custom px-4 mt-4 animate-slide-down" role="alert">
            <div className="max-w-4xl mx-auto p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p className="text-body-sm">{errorMessage}</p>
            </div>
          </div>
        )}

        <div className="container-custom py-8">
          <form ref={formRef} onSubmit={handleSubmit(handleSubmit)} className="space-y-8">
            {/* Step 1: Shipping */}
            {step === 'shipping' && (
              <div data-checkout-section>
                <h2 className="font-heading text-heading-lg mb-6">Shipping Information</h2>
                
                <div className="grid lg:grid-cols-2 gap-8">
                  {/* Shipping Form */}
                  <div className="space-y-6" data-checkout-section>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="shippingFirstName" className="label-base">First Name *</label>
                        <input
                          {...register('shippingAddress.firstName')}
                          type="text"
                          id="shippingFirstName"
                          autoComplete="given-name"
                          className={cn('input-base', errors.shippingAddress?.firstName && 'input-error')}
                        />
                        {errors.shippingAddress?.firstName && (
                          <p className="form-field-error mt-1.5" role="alert">
                            <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                            {errors.shippingAddress.firstName.message}
                          </p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="shippingLastName" className="label-base">Last Name *</label>
                        <input
                          {...register('shippingAddress.lastName')}
                          type="text"
                          id="shippingLastName"
                          autoComplete="family-name"
                          className={cn('input-base', errors.shippingAddress?.lastName && 'input-error')}
                        />
                        {errors.shippingAddress?.lastName && (
                          <p className="form-field-error mt-1.5" role="alert">
                            <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                            {errors.shippingAddress.lastName.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="shippingPhone" className="label-base">Phone Number *</label>
                      <input
                        {...register('shippingAddress.phone')}
                        type="tel"
                        id="shippingPhone"
                        autoComplete="tel"
                        placeholder="+91 98765 43210"
                        className={cn('input-base', errors.shippingAddress?.phone && 'input-error')}
                      />
                      {errors.shippingAddress?.phone && (
                        <p className="form-field-error mt-1.5" role="alert">
                          <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                          {errors.shippingAddress.phone.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="shippingAddressLine1" className="label-base">Address Line 1 *</label>
                      <input
                        {...register('shippingAddress.addressLine1')}
                        type="text"
                        id="shippingAddressLine1"
                        autoComplete="street-address"
                        placeholder="House/Building, Street"
                        className={cn('input-base', errors.shippingAddress?.addressLine1 && 'input-error')}
                      />
                      {errors.shippingAddress?.addressLine1 && (
                        <p className="form-field-error mt-1.5" role="alert">
                          <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                          {errors.shippingAddress.addressLine1.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="shippingAddressLine2" className="label-base">Address Line 2</label>
                      <input
                        {...register('shippingAddress.addressLine2')}
                        type="text"
                        id="shippingAddressLine2"
                        autoComplete="address-line2"
                        placeholder="Apartment, Floor, Landmark"
                        className="input-base"
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="shippingCity" className="label-base">City *</label>
                        <input
                          {...register('shippingAddress.city')}
                          type="text"
                          id="shippingCity"
                          autoComplete="address-level2"
                          className={cn('input-base', errors.shippingAddress?.city && 'input-error')}
                        />
                        {errors.shippingAddress?.city && (
                          <p className="form-field-error mt-1.5" role="alert">
                            <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                            {errors.shippingAddress.city.message}
                          </p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="shippingState" className="label-base">State *</label>
                        <select
                          {...register('shippingAddress.state')}
                          id="shippingState"
                          autoComplete="address-level1"
                          className={cn('input-base', errors.shippingAddress?.state && 'input-error')}
                        >
                          <option value="">Select State</option>
                          {indianStates.map(state => (
                            <option key={state} value={state}>{state}</option>
                          ))}
                        </select>
                        {errors.shippingAddress?.state && (
                          <p className="form-field-error mt-1.5" role="alert">
                            <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                            {errors.shippingAddress.state.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="shippingPostalCode" className="label-base">PIN Code *</label>
                        <input
                          {...register('shippingAddress.postalCode')}
                          type="text"
                          id="shippingPostalCode"
                          autoComplete="postal-code"
                          placeholder="110001"
                          className={cn('input-base', errors.shippingAddress?.postalCode && 'input-error')}
                          maxLength={6}
                        />
                        {errors.shippingAddress?.postalCode && (
                          <p className="form-field-error mt-1.5" role="alert">
                            <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                            {errors.shippingAddress.postalCode.message}
                          </p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="shippingCountry" className="label-base">Country</label>
                        <input
                          {...register('shippingAddress.country')}
                          type="text"
                          id="shippingCountry"
                          autoComplete="country"
                          value="IN"
                          readOnly
                          className="input-base bg-muted"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-border">
                      <input
                        {...register('saveInfo')}
                        type="checkbox"
                        id="saveInfo"
                        className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-2"
                      />
                      <label htmlFor="saveInfo" className="text-body-sm text-foreground cursor-pointer">
                        Save this address for future orders
                      </label>
                    </div>
                  </div>

                  {/* Shipping Method */}
                  <div className="lg:col-span-1" data-checkout-section>
                    <div className="sticky top-24 space-y-6">
                      <h3 className="font-heading text-heading-md mb-4">Shipping Method</h3>
                      <div className="space-y-3">
                        {shippingMethods.map(method => (
                          <label
                            key={method.id}
                            className={cn(
                              'relative flex items-center gap-4 p-4 rounded-xl border-2 transition-all cursor-pointer',
                              watchShippingMethod === method.id
                                ? 'border-primary bg-primary/5'
                                : 'border-border hover:border-primary/50 hover:bg-primary/5'
                            )}
                          >
                            <input
                              type="radio"
                              name="shippingMethod"
                              value={method.id}
                              checked={watchShippingMethod === method.id}
                              onChange={() => setValue('shippingMethod', method.id)}
                              className="sr-only"
                            />
                            <div className="w-5 h-5 rounded-full border-2 border-primary flex items-center justify-center flex-shrink-0">
                              {watchShippingMethod === method.id && (
                                <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                              )}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-foreground">{method.name}</span>
                                <span className={cn(
                                  'font-heading text-heading-sm',
                                  method.price === 0 ? 'text-emerald-600' : 'text-primary'
                                )}>
                                  {method.price === 0 ? 'FREE' : formatPrice(method.price)}
                                </span>
                              </div>
                              <p className="text-caption text-muted-foreground">{method.description}</p>
                              <p className="text-caption text-muted-foreground">{method.days}</p>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Coupon */}
                    <div className="mt-6 p-4 bg-background border border-border rounded-xl" data-checkout-section>
                      <h3 className="font-heading text-heading-sm mb-3">Promo Code</h3>
                      <form onSubmit={handleApplyCoupon} className="flex gap-2">
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                          placeholder="Enter promo code"
                          className="flex-1 input-base"
                          disabled={isApplyingCoupon}
                        />
                        <button
                          type="submit"
                          disabled={isApplyingCoupon || !couponCode.trim()}
                          className="btn-primary whitespace-nowrap"
                        >
                          Apply
                        </button>
                      </form>
                      {couponError && (
                        <p className="mt-2 text-body-sm text-rose-500">{couponError}</p>
                      )}
                      {appliedCoupon && (
                        <div className="mt-3 flex items-center justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                          <span className="font-medium text-emerald-800">{appliedCoupon}</span>
                          <span className="font-heading text-emerald-800">-{formatPrice(couponDiscount)}</span>
                          <button onClick={handleRemoveCoupon} className="text-rose-500 hover:text-rose-700">
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Continue Button */}
                <div className="mt-8">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="btn-gold btn-lg w-full data-magnetic data-gold-shimmer"
                    disabled={isLoading}
                  >
                    <span>Continue to Payment</span>
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      </Layout>
    );
}

export default CheckoutPage;