'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Plus, ChevronLeft, ChevronRight, Edit, Trash2, MapPin, Home, Briefcase, CheckCircle, X, Loader2, MapPin as MapPinIcon, Shield, Heart, Sparkles } from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';
import { Layout } from '@/components/layout/AccountLayout';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const addressSchema = z.object({
  type: z.enum(['HOME', 'WORK', 'OTHER']),
  isDefault: z.boolean().default(false),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  company: z.string().optional(),
  addressLine1: z.string().min(1, 'Address is required'),
  addressLine2: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  postalCode: z.string().regex(/^[1-9][0-9]{5}$/, 'Please enter a valid PIN code'),
  country: z.string().default('IN'),
  phone: z.string().regex(/^(\+91|91)?[6-9]\d{9}$/, 'Please enter a valid Indian phone number'),
  landmark: z.string().optional(),
});

const mockAddresses = [
  { id: '1', type: 'HOME', isDefault: true, firstName: 'Priya', lastName: 'Sharma', company: '', addressLine1: '123 Marine Drive', addressLine2: 'Apartment 4B', city: 'Mumbai', state: 'Maharashtra', postalCode: '400020', country: 'IN', phone: '+91 98765 43210', landmark: 'Near Marine Drive' },
  { id: '2', type: 'WORK', isDefault: false, firstName: 'Priya', lastName: 'Sharma', company: 'AURELIA JEWELS', addressLine1: 'Unit 502, Trade Center', addressLine2: 'Bandra Kurla Complex', city: 'Mumbai', state: 'Maharashtra', postalCode: '400051', country: 'IN', phone: '+91 98765 43210', landmark: 'Near BKC Metro' },
  { id: '3', type: 'HOME', isDefault: false, firstName: 'Priya', lastName: 'Sharma', company: '', addressLine1: '456 Park Street', addressLine2: '', city: 'Kolkata', state: 'West Bengal', postalCode: '700016', country: 'IN', phone: '+91 98765 43211', landmark: 'Near Park Street' },
];

const indianStates = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];

export default function AddressesPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<typeof mockAddresses[0] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const { animate } = useAnimeScope();
  const { items, removeItem } = useWishlistStore(); // Using wishlist store as placeholder

  const addressSchema = z.object({
    type: z.enum(['HOME', 'WORK', 'OTHER']),
    isDefault: z.boolean().default(false),
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    company: z.string().optional(),
    addressLine1: z.string().min(1, 'Address is required'),
    addressLine2: z.string().optional(),
    city: z.string().min(1, 'City is required'),
    state: z.string().min(1, 'State is required'),
    postalCode: z.string().regex(/^[1-9][0-9]{5}$/, 'Please enter a valid PIN code'),
    country: z.string().default('IN'),
    phone: z.string().regex(/^(\+91|91)?[6-9]\d{9}$/, 'Please enter a valid phone number'),
    landmark: z.string().optional(),
  });

  const { register, handleSubmit, setValue, formState: { errors }, reset } = useForm({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      type: 'HOME',
      isDefault: false,
      firstName: '',
      lastName: '',
      company: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'IN',
      phone: '',
      landmark: '',
    },
  });

  const [showForm, setShowForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<typeof mockAddresses[0] | null>(null);

  const handleSubmit = async (data: z.infer<typeof addressSchema>) => {
    setIsLoading(true);
    try {
      // In real app, would call API
      await new Promise(resolve => setTimeout(resolve, 1000));
      setShowForm(false);
      setEditingAddress(null);
      reset();
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (address: typeof mockAddresses[0]) => {
    setEditingAddress(address);
    setShowForm(true);
    Object.keys(address).forEach(key => {
      if (key !== 'id') setValue(key as any, address[key as keyof typeof address]);
    });
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this address?')) {
      // removeItem(id);
    }
  };

  const handleSetDefault = (id: string) => {
    // In real app, would call API
  };

  return (
    <Layout>
      <div className="container-custom py-8 lg:py-12">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8 lg:mb-12" data-reveal-section>
          <div>
            <h1 className="font-display text-display-sm lg:text-display-md text-foreground mb-2">Saved Addresses</h1>
            <p className="text-body text-muted-foreground">Manage your shipping and billing addresses</p>
          </div>
          <button
            onClick={() => { setEditingAddress(null); setShowForm(true); }}
            className="btn-gold data-magnetic data-gold-shimmer"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add New Address
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-reveal-section>
          {mockAddresses.map((address, index) => (
            <AddressCard
              key={address.id}
              address={address}
              index={index}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onSetDefault={handleSetDefault}
            />
          )}
        </div>

        {mockAddresses.length === 0 && (
          <div className="text-center py-16 lg:py-24" data-reveal-section>
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
              <MapPin className="w-12 h-12 text-primary" />
            </div>
            <h2 className="font-display text-display-sm text-foreground mb-2">No Addresses Saved</h2>
            <p className="text-body text-muted-foreground mb-6 max-w-sm mx-auto">
              Add your first address to speed up checkout and enable faster delivery.
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="btn-gold btn-lg data-magnetic data-gold-shimmer inline-flex items-center gap-2"
            >
              <MapPin className="w-5 h-5 mr-2" />
              Add Your First Address
            </button>
          </div>

          {/* Add/Edit Address Form Modal */}
          {showForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-onyx-900/80 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="address-form-title">
              <div className="bg-background rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-elevation-5 animate-scale-in">
                <div className="sticky top-0 flex items-center justify-between p-4 border-b border-border bg-background/95 backdrop-blur-sm z-10">
                  <h2 id="address-form-title" className="font-heading text-heading-md">
                    {editingAddress ? 'Edit Address' : 'Add New Address'}
                  </h2>
                  <button
                    onClick={() => { setShowForm(false); setEditingAddress(null); }}
                    className="p-2 rounded-lg hover:bg-accent transition-colors"
                    aria-label="Close"
                  >
                    <X className="w-5 h-5 text-muted-foreground" />
                  </button>
                </div>
                <form onSubmit={handleSubmit(handleSubmit)} className="p-6 space-y-6">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="type" className="label-base">Address Type *</Label>
                      <Select onValueChange={(value) => setValue('type', value as any)} defaultValue={watch('type')}>
                        <SelectTrigger className="input-base">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="HOME">Home</SelectItem>
                          <SelectItem value="WORK">Work</SelectItem>
                          <SelectItem value="OTHER">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="sm:col-span-2">
                      <Label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          {...register('isDefault')}
                          className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                        />
                        <span className="text-body-sm text-foreground">Set as default address</span>
                      </Label>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName" className="label-base">First Name *</Label>
                      <Input
                        id="firstName"
                        {...register('firstName')}
                        className={cn('input-base', errors.firstName && 'input-error')}
                        placeholder="First Name"
                      />
                      {errors.firstName && (
                        <p className="form-field-error mt-1.5" role="alert">
                          <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                          {errors.firstName.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="lastName" className="label-base">Last Name *</Label>
                      <Input
                        id="lastName"
                        {...register('lastName')}
                        className={cn('input-base', errors.lastName && 'input-error')}
                        placeholder="Last Name"
                      />
                      {errors.lastName && (
                        <p className="form-field-error mt-1.5" role="alert">
                          <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                          {errors.lastName.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="company" className="label-base">Company</Label>
                    <Input
                      id="company"
                      {...register('company')}
                      placeholder="Company name (optional)"
                      className="input-base"
                    />
                  </div>

                  <div>
                    <Label htmlFor="addressLine1" className="label-base">Address Line 1 *</Label>
                    <Input
                      id="addressLine1"
                      {...register('addressLine1')}
                      className={cn('input-base', errors.addressLine1 && 'input-error')}
                      placeholder="House/Building, Street"
                    />
                    {errors.addressLine1 && (
                      <p className="form-field-error mt-1.5" role="alert">
                        <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                        {errors.addressLine1.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="addressLine2" className="label-base">Address Line 2</Label>
                    <Input
                      id="addressLine2"
                      {...register('addressLine2')}
                      placeholder="Apartment, Floor, Landmark"
                      className="input-base"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="city" className="label-base">City *</Label>
                      <Input
                        id="city"
                        {...register('city')}
                        className={cn('input-base', errors.city && 'input-error')}
                        placeholder="City"
                      />
                      {errors.city && (
                        <p className="form-field-error mt-1.5" role="alert">
                          <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                          {errors.city.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="state" className="label-base">State *</Label>
                      <Select
                        onValueChange={(value) => setValue('state', value)}
                        defaultValue={watch('state')}
                      >
                        <SelectTrigger className={cn('input-base', errors.state && 'input-error')}>
                          <SelectValue placeholder="Select state" />
                        </SelectTrigger>
                        <SelectContent>
                          {indianStates.map(state => (
                            <SelectItem key={state} value={state}>{state}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.state && (
                        <p className="form-field-error mt-1.5" role="alert">
                          <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                          {errors.state.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="postalCode" className="label-base">PIN Code *</Label>
                      <Input
                        id="postalCode"
                        {...register('postalCode')}
                        className={cn('input-base', errors.postalCode && 'input-error')}
                        placeholder="110001"
                        maxLength={6}
                      />
                      {errors.postalCode && (
                        <p className="form-field-error mt-1.5" role="alert">
                          <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                          {errors.postalCode.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="country" className="label-base">Country</Label>
                      <Input
                        id="country"
                        {...register('country')}
                        value="IN"
                        readOnly
                        className="input-base bg-muted"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="phone" className="label-base">Phone Number *</Label>
                    <Input
                      id="phone"
                      {...register('phone')}
                      type="tel"
                      placeholder="+91 98765 43210"
                      className={cn('input-base', errors.phone && 'input-error')}
                    />
                    {errors.phone && (
                      <p className="form-field-error mt-1.5" role="alert">
                        <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                        {errors.phone.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="landmark" className="label-base">Landmark</Label>
                    <Input
                      id="landmark"
                      {...register('landmark')}
                      placeholder="Nearest landmark (optional)"
                      className="input-base"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row justify-end gap-3 pt-6 border-t border-border">
                    <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingAddress(null); }}>Cancel</Button>
                    <Button type="submit" disabled={isLoading} className="btn-gold data-magnetic data-gold-shimmer">
                      {isLoading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin mr-2" />
                          Saving...
                        </>
                      ) : (
                        <Save className="w-5 h-5 mr-2" />
                        {editingAddress ? 'Update Address' : 'Save Address'}
                      )}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default AddressesPage;