'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, Clock, MapPin, User, ChevronLeft, ChevronRight, Sparkles, Shield, Truck, Crown, RotateCcw, AlertCircle, CheckCircle, Loader2, X, AlertTriangle } from 'lucide-react';
import { cn, formatDate, formatPrice } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';
import { Layout } from '@/components/layout/MainLayout';
import { useAuthStore, useAppointmentStore } from '@/store';

const appointmentTypes = [
  { id: 'CONSULTATION', label: 'Jewellery Consultation', duration: 60, description: 'General jewellery advice and recommendations', requiresDeposit: false },
  { id: 'DESIGN', label: 'Custom Design Session', duration: 90, description: 'Bespoke jewellery design consultation', requiresDeposit: true, depositAmount: 5000 },
  { id: 'REPAIR', label: 'Repair Assessment', duration: 30, description: 'Jewellery repair evaluation and quote', requiresDeposit: false },
  { id: 'GOLD_TESTING', label: 'Gold Purity Testing', duration: 30, description: 'Certified gold purity verification', requiresDeposit: false },
  { id: 'APPRAISAL', label: 'Jewellery Appraisal', duration: 60, description: 'Professional valuation for insurance', requiresDeposit: true, depositAmount: 2000 },
  { id: 'VIDEO_CALL', label: 'Video Consultation', duration: 45, description: 'Virtual jewellery consultation', requiresDeposit: false },
];

const mockStores = [
  { id: '1', name: 'AURELIA JEWELS - Flagship', city: 'Mumbai', address: 'Ground Floor, Luxuria Mall, Bandra Kurla Complex, Mumbai - 400051', phone: '+91 22 6789 0123' },
  { id: '2', name: 'AURELIA JEWELS - DLF Emporio', city: 'Delhi', address: 'Level 1, DLF Emporio, Vasant Kunj, New Delhi - 110070', phone: '+91 11 4567 8901' },
  { id: '3', name: 'AURELIA JEWELS - Phoenix Marketcity', city: 'Bangalore', address: '2nd Floor, Phoenix Marketcity, Whitefield, Bangalore - 560066', phone: '+91 80 6789 0123' },
];

const typeColors: Record<string, string> = {
  CONSULTATION: 'bg-primary/10 text-primary',
  DESIGN: 'bg-amber-50 text-amber-700',
  REPAIR: 'bg-emerald-50 text-emerald-700',
  GOLD_TESTING: 'bg-amber-50 text-amber-700',
  APPRAISAL: 'bg-rose-50 text-rose-700',
  VIDEO_CALL: 'bg-purple-50 text-purple-700',
};

export default function AppointmentsPage() {
  const [currentStep, setCurrentStep] = useState<'type' | 'store' | 'datetime' | 'details' | 'confirm'>('type');
  const [selectedType, setSelectedType] = useState<string>('');
  const [selectedStore, setSelectedStore] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [products, setProducts] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  
  const { user, isAuthenticated } = useAuthStore();
  const { setType, setStore, setDate, setTime, reset } = useAppointmentStore();
  const { animate } = useAnimeScope();

  const availableSlots = useMemo(() => {
    if (!selectedDate || !selectedStore) return [];
    const slots = [];
    const date = new Date(selectedDate);
    const day = date.getDay();
    if (day === 0) return []; // Sunday closed
    
    const startHour = 10;
    const endHour = 20;
    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push(time);
      }
    }
    return slots;
  }, [selectedDate, selectedStore]);

  useEffect(() => {
    if (selectedType) setType(selectedType);
    if (selectedStore) setStore(selectedStore);
    if (selectedDate) setDate(selectedDate);
    if (selectedTime) setTime(selectedTime);
  }, [selectedType, selectedStore, selectedDate, selectedTime]);

  useEffect(() => {
    const sections = document.querySelectorAll('[data-appointment-section]');
    staggerIn(Array.from(sections), {
      startDelay: 0.1,
      staggerDelay: 0.1,
      translateY: 20,
      duration: 500,
    });
  }, []);

  const handleNext = () => {
    if (currentStep === 'type' && !selectedType) { setError('Please select an appointment type'); return; }
    if (currentStep === 'store' && !selectedStore) { setError('Please select a store'); return; }
    if (currentStep === 'datetime' && (!selectedDate || !selectedTime)) { setError('Please select date and time'); return; }
    setError('');
    const steps = ['type', 'store', 'datetime', 'details', 'confirm'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex < steps.length - 1) setCurrentStep(steps[currentIndex + 1]);
  };

  const handleBack = () => {
    const steps = ['type', 'store', 'datetime', 'details', 'confirm'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex > 0) setCurrentStep(steps[currentIndex - 1]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: selectedType,
          storeId: selectedStore,
          scheduledAt: new Date(`${selectedDate?.toISOString().split('T')[0]}T${selectedTime}:00`),
          durationMinutes: appointmentTypes.find(t => t.id === selectedType)?.duration || 60,
          notes,
          products,
        }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message || 'Failed to book appointment');

      setSuccess(true);
      reset();
      setTimeout(() => { setSuccess(false); router.push('/account/appointments'); }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to book appointment');
    } finally {
      setIsLoading(false);
    }
  };

  const progressSteps = [
    { id: 'type', label: 'Type' },
    { id: 'store', label: 'Store' },
    { id: 'datetime', label: 'Date & Time' },
    { id: 'details', label: 'Details' },
    { id: 'confirm', label: 'Confirm' },
  ];

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="container-custom py-8 lg:py-16">
          {/* Progress Indicator */}
          <div className="mb-8 lg:mb-12" data-appointment-section>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {progressSteps.map((step, i) => (
                  <React.Fragment key={step.id}>
                    <div className={cn(
                      'flex items-center gap-2',
                      currentStep === step.id || (progressSteps.indexOf(currentStep) > i) ? 'text-primary' : 'text-muted-foreground'
                    )}>
                      <div className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center text-caption font-medium transition-all',
                        currentStep === step.id || (progressSteps.indexOf(currentStep) > i)
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                      )}>
                        {progressSteps.indexOf(currentStep) > i ? (
                          <CheckCircle className="w-4 h-4" />
                        ) : (
                          <span>{i + 1}</span>
                        )}
                      </div>
                      <span className="hidden sm:inline font-medium text-body-sm capitalize">{step.label}</span>
                    </div>
                    {i < progressSteps.length - 1 && (
                      <div className={cn(
                        'w-16 h-0.5 mx-2 transition-colors',
                        i < progressSteps.indexOf(currentStep) ? 'bg-primary' : 'bg-border'
                      )} />
                    )}
                  </React.Fragment>
                ))}
              </div>
              <div className="flex items-center gap-2 mt-4">
                <span className="text-caption text-muted-foreground">Step {progressSteps.indexOf(currentStep) + 1} of {progressSteps.length}</span>
              </div>
            </div>

            {/* Error/Success Messages */}
            {error && (
              <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 animate-slide-up" role="alert">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <p className="text-body-sm">{error}</p>
                </div>
              </div>
            )}
            {success && (
              <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 animate-slide-up" role="status">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 flex-shrink-0" />
                  <p className="text-body-sm">{success}</p>
                </div>
              </div>
            )}

            {/* Steps */}
            <div className="space-y-8">
              {/* Step 1: Appointment Type */}
              {currentStep === 'type' && (
                <div data-appointment-section>
                  <h2 className="font-display text-display-sm text-foreground mb-2">What type of appointment?</h2>
                  <p className="text-body text-muted-foreground mb-6">Choose the service that best fits your needs</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {appointmentTypes.map((type, i) => (
                      <button
                        key={type.id}
                        onClick={() => setSelectedType(type.id)}
                        className={cn(
                          'relative p-6 rounded-2xl border-2 transition-all text-left',
                          selectedType === type.id
                            ? 'border-primary bg-primary/5 shadow-[0_0_0_1px_hsl(var(--primary))]'
                            : 'border-border hover:border-primary/50 hover:bg-accent/50'
                        )}
                        style={{ animationDelay: `${i * 100}ms` }}
                      >
                        <div className="flex items-start gap-4">
                          <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0', typeColors[type.id])}>
                            {type.id === 'CONSULTATION' && <Sparkles className="w-6 h-6" />}
                            {type.id === 'DESIGN' && <Sparkles className="w-6 h-6" />}
                            {type.id === 'REPAIR' && <RotateCcw className="w-6 h-6" />}
                            {type.id === 'GOLD_TESTING' && <Shield className="w-6 h-6" />}
                            {type.id === 'APPRAISAL' && <Crown className="w-6 h-6" />}
                            {type.id === 'VIDEO_CALL' && <Sparkles className="w-6 h-6" />}
                          </div>
                          <div className="flex-1">
                            <h3 className="font-heading text-heading-sm font-medium mb-1">{type.label}</h3>
                            <p className="text-body-sm text-muted-foreground mb-2">{type.description}</p>
                            <div className="flex items-center gap-4 text-caption text-muted-foreground">
                              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {type.duration} min</span>
                              {type.requiresDeposit && (
                                <span className="flex items-center gap-1 text-amber-600"><AlertTriangle className="w-3.5 h-3.5" /> Deposit: ₹{type.depositAmount?.toLocaleString()}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 2: Store Selection */}
              {currentStep === 'store' && (
                <div data-appointment-section>
                  <h2 className="font-display text-display-sm text-foreground mb-2">Choose Your Store</h2>
                  <p className="text-body text-muted-foreground mb-6">Select your preferred AURELIA JEWELS showroom</p>
                  <div className="grid gap-4">
                    {mockStores.map((store, i) => (
                      <button
                        key={store.id}
                        onClick={() => setSelectedStore(store.id)}
                        className={cn(
                          'relative p-6 rounded-2xl border-2 transition-all text-left',
                          selectedStore === store.id
                            ? 'border-primary bg-primary/5 shadow-[0_0_0_1px_hsl(var(--primary))]'
                            : 'border-border hover:border-primary/50 hover:bg-accent/50'
                        )}
                        style={{ animationDelay: `${i * 100}ms` }}
                      >
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <MapPin className="w-6 h-6 text-primary" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-heading text-heading-sm font-medium mb-1">{store.name}</h3>
                            <p className="text-body-sm text-muted-foreground mb-1">{store.address}</p>
                            <div className="flex items-center gap-4 text-caption text-muted-foreground">
                              <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {store.phone}</span>
                              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {store.city}</span>
                            </div>
                          </div>
                          {selectedStore === store.id && (
                            <div className="absolute inset-0 border-2 border-primary rounded-2xl pointer-events-none" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Date & Time */}
              {currentStep === 'datetime' && (
                <div data-appointment-section>
                  <h2 className="font-display text-display-sm text-foreground mb-2">Select Date & Time</h2>
                  <p className="text-body text-muted-foreground mb-6">Choose your preferred date and time slot</p>
                  <div className="grid lg:grid-cols-2 gap-8">
                    <div>
                      <label className="label-base">Select Date</label>
                      <div className="relative mt-2">
                        <Calendar className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                          type="date"
                          value={selectedDate?.toISOString().split('T')[0] || ''}
                          onChange={(e) => setSelectedDate(e.target.value ? new Date(e.target.value) : null)}
                          className="input-base pl-10"
                          min={new Date().toISOString().split('T')[0]}
                          max={new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                        />
                      </div>
                      {selectedDate && (
                        <p className="mt-2 text-body-sm text-muted-foreground">
                          {selectedDate.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="label-base">Select Time</label>
                      <div className="relative mt-2">
                        <Clock className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <select
                          value={selectedTime}
                          onChange={(e) => setSelectedTime(e.target.value)}
                          className="input-base pl-10"
                          disabled={!selectedDate || availableSlots.length === 0}
                        >
                          <option value="">Select a time</option>
                          {availableSlots.map(slot => (
                            <option key={slot} value={slot}>{slot}</option>
                          ))}
                        </select>
                      </div>
                      {!selectedDate && <p className="mt-2 text-body-sm text-muted-foreground">Please select a date first</p>}
                      {selectedDate && availableSlots.length === 0 && (
                        <p className="mt-2 text-body-sm text-rose-500">No available slots for this date. Please choose another date.</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4: Details */}
              {currentStep === 'details' && (
                <div data-appointment-section>
                  <h2 className="font-display text-display-sm text-foreground mb-2">Appointment Details</h2>
                  <p className="text-body text-muted-foreground mb-6">Provide additional information to help us prepare</p>
                  <div className="space-y-6">
                    <div>
                      <Label htmlFor="notes" className="label-base">Notes for our consultants</Label>
                      <Textarea
                        id="notes"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Any specific requirements, design ideas, or questions..."
                        className="input-base min-h-[120px] resize-y"
                        maxLength={500}
                      />
                      <p className="text-caption text-muted-foreground mt-1">{notes.length}/500 characters</p>
                    </div>

                    <div>
                      <Label className="label-base">Products to Discuss (Optional)</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {['Engagement Ring', 'Wedding Band', 'Necklace', 'Earrings', 'Bracelet', 'Pendant', 'Bangle', 'Custom Design'].map(item => (
                          <label key={item} className={cn(
                            'flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-colors cursor-pointer',
                            products.includes(item)
                              ? 'border-primary bg-primary/5 text-primary'
                              : 'border-border hover:border-primary/50'
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={products.includes(item)}
                            onChange={(e) => setProducts(e.target.checked ? [...products, item] : products.filter(p => p !== item))}
                            className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                          />
                          <span className="text-body-sm">{item}</span>
                        </label>
                      )}
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 5: Confirm */}
              {currentStep === 'confirm' && (
                <div data-appointment-section>
                  <h2 className="font-display text-display-sm text-foreground mb-2">Confirm Your Appointment</h2>
                  <p className="text-body text-muted-foreground mb-6">Please review your appointment details</p>
                  <div className="bg-muted/50 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between py-3 border-b border-border">
                      <span className="text-muted-foreground">Appointment Type</span>
                      <span className="font-medium">{appointmentTypes.find(t => t.id === selectedType)?.label}</span>
                    </div>
                    <div className="flex items-center justify-between py-3 border-b border-border">
                      <span className="text-muted-foreground">Store</span>
                      <span className="font-medium">{mockStores.find(s => s.id === selectedStore)?.name}</span>
                    </div>
                    <div className="flex items-center justify-between py-3 border-b border-border">
                      <span className="text-muted-foreground">Date & Time</span>
                      <span className="font-medium">{selectedDate ? new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : 'Not selected'} at {selectedTime || 'Not selected'}</span>
                    </div>
                    <div className="flex items-center justify-between py-3 border-b border-border">
                      <span className="text-muted-foreground">Duration</span>
                      <span className="font-medium">{appointmentTypes.find(t => t.id === selectedType)?.duration} minutes</span>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <span className="text-muted-foreground">Deposit Required</span>
                      <span className="font-medium">
                        {appointmentTypes.find(t => t.id === selectedType)?.requiresDeposit ? `₹${appointmentTypes.find(t => t.id === selectedType)?.depositAmount?.toLocaleString()}` : 'None'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 space-y-3">
                    <Label className="flex items-start gap-3 cursor-pointer">
                      <input type="checkbox" defaultChecked className="mt-1 w-4 h-4 rounded border-border text-primary focus:ring-primary" />
                      <div>
                        <p className="font-medium">I confirm the appointment details are correct</p>
                        <p className="text-body-sm text-muted-foreground">I understand that a deposit may be required and cancellation policy applies</p>
                      </div>
                    </Label>
                    <Label className="flex items-start gap-3 cursor-pointer">
                      <input type="checkbox" className="w-4 h-4 rounded border-border text-primary focus:ring-primary" />
                      <div>
                        <p className="font-medium">I agree to the <a href="/terms" className="text-primary hover:underline">Terms & Conditions</a> and <a href="/privacy" className="text-primary hover:underline">Privacy Policy</a></p>
                      </div>
                    </Label>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between pt-8 border-t border-border">
                {currentStep !== 'type' && (
                  <button
                    onClick={handleBack}
                    className="btn-outline data-magnetic"
                  >
                    <ChevronLeft className="w-5 h-5 mr-2" />
                    Back
                  </button>
                )}
                <div className="ml-auto flex items-center gap-3">
                  {currentStep !== 'confirm' && (
                    <button
                      onClick={handleNext}
                      disabled={isLoading}
                      className="btn-gold data-magnetic data-gold-shimmer"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin mr-2" />
                          Please wait...
                        </>
                      ) : (
                        <>
                          Next
                          <ChevronRight className="w-5 h-5 ml-2" />
                        </>
                      )}
                    </button>
                  )}
                  {currentStep === 'confirm' && (
                    <button
                      onClick={handleSubmit}
                      disabled={isLoading}
                      className="btn-gold btn-lg data-magnetic data-gold-shimmer"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin mr-2" />
                          Booking...
                        </>
                      ) : (
                        <>
                          <Calendar className="w-5 h-5 mr-2" />
                          Confirm Appointment
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  );
}

export default AppointmentsPage;