'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  Sparkles, PenTool, Gem, Sparkles as SparklesIcon, 
  ArrowRight, ChevronLeft, ChevronRight, Loader2, 
  Image as ImageIcon, Camera, Trash2, X, 
  CheckCircle, AlertCircle, Sparkles as SparklesIcon2
} from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';
import { Layout } from '@/components/layout/MainLayout';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const customDesignSchema = z.object({
  category: z.enum(['RING', 'NECKLACE', 'EARRINGS', 'BRACELET', 'PENDANT', 'BROOCH', 'ANKLET', 'OTHER']),
  description: z.string().min(50, 'Please provide a detailed description (at least 50 characters)'),
  inspirationImages: z.array(z.instanceof(File)).min(1, 'At least one inspiration image is required').max(5, 'Maximum 5 images'),
  budgetMin: z.number().min(10000, 'Minimum budget ₹10,000').optional(),
  budgetMax: z.number().min(10000).optional(),
  preferredMetal: z.enum(['YELLOW_GOLD', 'WHITE_GOLD', 'ROSE_GOLD', 'PLATINUM']).optional(),
  preferredPurity: z.enum(['14K', '18K', '22K', '24K', '925', '950']).optional(),
  preferredStones: z.array(z.string()).optional(),
  occasion: z.enum(['ENGAGEMENT', 'WEDDING', 'ANNIVERSARY', 'BIRTHDAY', 'PERSONAL', 'GIFT', 'OTHER']).optional(),
  requiredBy: z.string().optional(),
});

const categories = [
  { value: 'RING', label: 'Ring', icon: '💍', description: 'Engagement, wedding, fashion rings' },
  { value: 'NECKLACE', label: 'Necklace', icon: '📿', description: 'Chains, pendants, chokers, harams' },
  { value: 'EARRINGS', label: 'Earrings', icon: '👂', description: 'Studs, hoops, jhumkas, chandbalis' },
  { value: 'BRACELET', label: 'Bracelet', icon: '📿', description: 'Bangles, cuffs, chains, kadas' },
  { value: 'PENDANT', label: 'Pendant', icon: '💎', description: 'Solitaire, gemstone, religious pendants' },
  { value: 'BRACELET', label: 'Bracelet', icon: '📿', description: 'Bangles, cuffs, chains, kadas' },
  { value: 'BROOCH', label: 'Brooch', icon: '💎', description: 'Decorative pins and brooches' },
  { value: 'ANKLET', label: 'Anklet', icon: '🦶', description: 'Traditional and modern anklets' },
  { value: 'OTHER', label: 'Other', icon: '✨', description: 'Custom pieces not listed above' },
];

const occasions = [
  { value: 'ENGAGEMENT', label: 'Engagement', icon: '💍' },
  { value: 'WEDDING', label: 'Wedding', icon: '💒' },
  { value: 'ANNIVERSARY', label: 'Anniversary', icon: '💍' },
  { value: 'BIRTHDAY', label: 'Birthday', icon: '🎂' },
  { value: 'PERSONAL', label: 'Personal', icon: '👤' },
  { value: 'GIFT', label: 'Gift', icon: '🎁' },
  { value: 'OTHER', label: 'Other', icon: '✨' },
};

const metals = [
  { value: 'YELLOW_GOLD', label: 'Yellow Gold', color: '#C9A24B' },
  { value: 'WHITE_GOLD', label: 'White Gold', color: '#E8E8F0' },
  { value: 'ROSE_GOLD', label: 'Rose Gold', color: '#B76E79' },
  { value: 'PLATINUM', label: 'Platinum', color: '#E5E4E2' },
];

const purities = [
  { value: '24K', label: '24K (99.9%)' },
  { value: '22K', label: '22K (91.6%)' },
  { value: '18K', label: '18K (75%)' },
  { value: '14K', label: '14K (58.5%)' },
  { value: '22K', label: '22K (91.6%) - Silver', color: '#C0C0C0' },
  { value: '950', label: '950 Platinum', color: '#E5E4E2' },
];

const metals = [
  { value: 'YELLOW_GOLD', label: 'Yellow Gold', color: '#C9A24B' },
  { value: 'WHITE_GOLD', label: 'White Gold', color: '#E8E8F0' },
  { value: 'ROSE_GOLD', label: 'Rose Gold', color: '#B76E79' },
  { value: 'PLATINUM', label: 'Platinum', color: '#E5E4E2' },
];

export default function CustomDesignPage() {
  const [currentStep, setCurrentStep] = useState<'category' | 'details' | 'preferences' | 'review'>('category');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const { animate } = useAnimeScope();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
    setError,
    clearErrors,
  } = useForm({
    resolver: zodResolver(customDesignSchema),
    defaultValues: {
      category: '',
      description: '',
      budgetMin: 100000,
      budgetMax: 500000,
      preferredMetal: '',
      preferredPurity: '',
      preferredStones: [],
      occasion: '',
      requiredBy: '',
    },
  });

  const progressSteps = [
    { id: 'category', label: 'Category' },
    { id: 'details', label: 'Details' },
    { id: 'preferences', label: 'Preferences' },
    { id: 'review', label: 'Review' },
  ];

  const handleNext = () => {
    const steps = ['category', 'details', 'preferences', 'review'];
    const currentIndex = progressSteps.findIndex(s => s.id === currentStep);
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1]);
    }
  };

  const handleBack = () => {
    const steps = ['category', 'details', 'preferences', 'review'];
    const currentIndex = progressSteps.findIndex(s => s.id === currentStep);
    if (currentIndex > 0) setCurrentStep(steps[currentIndex - 1]);
  };

  const handleSubmit = async (data: z.infer<typeof customDesignSchema>) => {
    setIsLoading(true);
    setError('');

    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach(v => formData.append(key, v));
        } else if (value instanceof File) {
          formData.append('inspirationImages', data.inspirationImages[0]);
        } else if (value !== undefined && value !== null) {
          formData.append(key, value);
        }
      });

      const response = await fetch('/api/custom-design', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.message || 'Failed to submit request');
      }

      setSuccess(true);
      setTimeout(() => { 
        setSuccess(false); 
        router.push('/account/custom-design'); 
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit request');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter(f => f.type.startsWith('image/') && f.size <= 5 * 1024 * 1024);
    
    if (selectedImages.length + validFiles.length > 5) {
      setError('Maximum 5 images allowed');
      return;
    }

    const newFiles = [...selectedImages, ...validFiles];
    setSelectedImages(newFiles);
    
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreviews(prev => [...prev, e.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (data: z.infer<typeof customDesignSchema>) => {
    setIsLoading(true);
    setError('');

    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach(v => formData.append(key, v));
        } else if (value instanceof File) {
          formData.append('inspirationImages', data.inspirationImages[0]);
        } else if (value !== undefined && value !== null) {
          formData.append(key, value);
        }
      }

      // Add inspiration images
      selectedImages.forEach(file => {
        formData.append('inspirationImages', file);
      });

      const response = await fetch('/api/custom-design', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.message || 'Failed to submit request');
      }

      setSuccess(true);
      setTimeout(() => { 
        setSuccess(false); 
        router.push('/account/custom-design'); 
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit request');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter(f => f.type.startsWith('image/') && f.size <= 5 * 1024 * 1024);
    
    if (selectedImages.length + validFiles.length > 5) {
      setError('Maximum 5 images allowed');
      return;
    }

    const newFiles = [...selectedImages, ...validFiles];
    setSelectedImages(newFiles);
    
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreviews(prev => [...prev, e.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const progressSteps = [
    { id: 'category', label: 'Category' },
    { id: 'details', label: 'Details' },
    { id: 'preferences', label: 'Preferences' },
    { id: 'review', label: 'Review' },
  ];

  const handleNext = () => {
    const steps = ['category', 'details', 'preferences', 'review'];
    const currentIndex = progressSteps.findIndex(s => s.id === currentStep);
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1]);
    }
  };

  const handleBack = () => {
    const steps = ['category', 'details', 'preferences', 'review'];
    const currentIndex = progressSteps.findIndex(s => s.id === currentStep);
    if (currentIndex > 0) setCurrentStep(steps[currentIndex - 1]);
  };

  const handleSubmit = async (data: z.infer<typeof customDesignSchema>) => {
    await handleSubmit(data);
  };

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="container-custom py-8 lg:py-16">
          {/* Progress Indicator */}
          <div className="mb-8 lg:mb-12" data-reveal-section>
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
                      <span className="hidden sm:inline font-medium text-body-sm capitalize">{progressSteps[i].label}</span>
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

            <form ref={formRef} onSubmit={handleSubmit(handleSubmit)} className="space-y-8">
              {/* Step 1: Category Selection */}
              {currentStep === 'category' && (
                <div data-reveal-section>
                  <div className="text-center mb-8">
                    <h2 className="font-display text-display-sm text-foreground mb-2">What would you like to create?</h2>
                    <p className="text-body text-muted-foreground">Select the type of jewellery you'd like to design</p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {categories.map((category, i) => (
                      <button
                        key={category.value}
                        type="button"
                        onClick={() => { setSelectedCategory(category.value); setCurrentStep('details'); }}
                        className={cn(
                          'relative p-6 rounded-2xl border-2 border-border transition-all text-left group',
                          'hover:border-primary/50 hover:bg-accent/50 transition-colors'
                        )}
                        style={{ animationDelay: `${i * 100}ms` }}
                      >
                        <div className="text-4xl mb-3">{category.icon}</div>
                        <h3 className="font-heading text-heading-sm font-medium mb-1">{category.label}</h3>
                        <p className="text-body-sm text-muted-foreground">{category.description}</p>
                        <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                          <ChevronRight className="w-5 h-5 text-primary" />
                        </div>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Step 2: Details */}
              {currentStep === 'details' && (
                <form onSubmit={handleSubmit(handleSubmit)} className="space-y-6" data-reveal-section>
                  <div>
                    <h2 className="font-display text-display-sm text-foreground mb-2">Tell Us About Your Vision</h2>
                    <p className="text-body text-muted-foreground mb-6">Describe your dream piece in detail</p>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <Label htmlFor="description" className="label-base">Description *</Label>
                      <Textarea
                        id="description"
                        {...register('description')}
                        placeholder="Describe your dream piece in detail. Include style preferences, design elements, motifs, symbolism, and any specific requirements..."
                        className={cn('input-base min-h-[150px] resize-y', errors.description && 'input-error')}
                        rows={6}
                      />
                      {errors.description && (
                        <p className="form-field-error mt-1.5" role="alert">
                          <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                          {errors.description.message}
                        </p>
                      )}
                      <p className="text-caption text-muted-foreground mt-1">{watch('description')?.length || 0}/2000 characters</p>
                    </div>

                    <div>
                      <Label className="label-base">Inspiration Images *</Label>
                      <div className="mt-2">
                        <input
                          type="file"
                          id="inspirationImages"
                          accept="image/*"
                          multiple
                          onChange={handleImageUpload}
                          className="hidden"
                          id="inspirationImagesInput"
                          ref={fileInputRef}
                          multiple
                        />
                        <button
                          type="button"
                          onClick={() => document.getElementById('inspirationImagesInput')?.click()}
                          className="btn-outline data-magnetic flex items-center gap-2 w-full sm:w-auto"
                        >
                          <ImageIcon className="w-5 h-5" />
                          {selectedImages.length === 0 ? 'Upload Inspiration Images' : `${selectedImages.length}/5 images uploaded`}
                        </button>
                        {selectedImages.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {imagePreviews.map((preview, index) => (
                              <div key={index} className="relative group w-24 h-24 rounded-lg overflow-hidden">
                                <img src={preview} alt={`Inspiration ${index + 1}`} className="w-20 h-20 object-cover rounded-lg" />
                                <button
                                  type="button"
                                  onClick={() => removeImage(index)}
                                  className="absolute top-1 right-1 p-1 rounded-full bg-rose-500 text-white hover:bg-rose-600 transition-colors opacity-0 group-hover:opacity-100"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                        {errors.inspirationImages && (
                          <p className="form-field-error mt-1.5" role="alert">
                            <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                            {errors.inspirationImages.message}
                          </p>
                        )}
                        <p className="text-caption text-muted-foreground mt-1">Upload 1-5 inspiration images (max 5MB each, JPG/PNG/WebP)</p>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-6">
                        <div>
                          <Label htmlFor="budgetMin" className="label-base">Minimum Budget (₹)</Label>
                          <Input
                            id="budgetMin"
                            type="number"
                            min="10000"
                            step="1000"
                            {...register('budgetMin')}
                            className="input-base"
                          />
                        </div>
                        <div>
                          <Label htmlFor="budgetMax" className="label-base">Maximum Budget (₹)</Label>
                          <Input
                            id="budgetMax"
                            type="number"
                            step="1000"
                            {...register('budgetMax')}
                            className="input-base"
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="occasion" className="label-base">Occasion</Label>
                        <Select onValueChange={(value) => setValue('occasion', value)} defaultValue={watch('occasion')}>
                          <SelectTrigger className="input-base">
                            <SelectValue placeholder="Select occasion" />
                          </SelectTrigger>
                          <SelectContent>
                            {occasions.map(occ => (
                              <SelectItem key={occ.value} value={occ.value}>
                                <span className="flex items-center gap-2">
                                  <span>{occ.icon}</span>
                                  <span>{occ.label}</span>
                                </span>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="requiredBy" className="label-base">Required By</Label>
                        <Input
                          id="requiredBy"
                          type="date"
                          {...register('requiredBy')}
                          className="input-base"
                          min={new Date().toISOString().split('T')[0]}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-6 border-t border-border">
                      <Button type="button" variant="outline" onClick={handleBack}>Back</Button>
                      <Button type="submit" disabled={isLoading} className="btn-gold data-magnetic data-gold-shimmer">
                        {isLoading ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin mr-2" />
                            Submitting...
                          </>
                        ) : (
                          <>
                            <ChevronRight className="w-5 h-5 ml-2" />
                            Next
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </form>
              )}

              {/* Step 3: Preferences */}
              {currentStep === 'preferences' && (
                <form onSubmit={handleSubmit(handleSubmit)} className="space-y-6" data-reveal-section>
                  <div>
                    <h2 className="font-display text-display-sm text-foreground mb-2">Material Preferences</h2>
                    <p className="text-body text-muted-foreground mb-6">Choose your preferred materials and gemstones</p>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <Label className="label-base">Preferred Metal</Label>
                      <div className="flex flex-wrap gap-3 mt-2">
                        {metals.map(metal => (
                          <button
                            key={metal.value}
                            type="button"
                            onClick={() => setValue('preferredMetal', watch('preferredMetal') === metal.value ? '' : metal.value)}
                            className={cn(
                              'flex items-center gap-2 px-4 py-3 rounded-xl border-2 transition-all',
                              watch('preferredMetal') === metal.value
                                ? 'border-primary bg-primary/5 text-primary'
                                : 'border-border hover:border-primary/50 hover:bg-accent/50'
                          )}
                          style={{ backgroundColor: `${metal.color}15` }}
                        >
                          <span className="w-8 h-8 rounded-full flex items-center justify-center text-ivory-100 font-medium" style={{ backgroundColor: metal.color }}>
                            {metal.label.charAt(0)}
                          </span>
                          <span className="font-medium">{metal.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label className="label-base">Preferred Purity</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {purities.map(purity => (
                        <button
                          key={purity.value}
                          type="button"
                          onClick={() => setValue('preferredPurity', watch('preferredPurity') === purity.value ? '' : purity.value)}
                          className={cn(
                            'px-4 py-2 rounded-lg border-2 transition-all',
                            watch('preferredPurity') === purity.value
                              ? 'border-primary bg-primary/5 text-primary'
                              : 'border-border hover:border-primary/50 hover:bg-accent/50'
                          )}
                        >
                          {purity.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label className="label-base">Preferred Gemstones</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {['DIAMOND', 'RUBY', 'EMERALD', 'SAPPHIRE', 'PEARL', 'OPAL', 'TOPAZ', 'AMETHYST', 'AQUAMARINE', 'GARNET', 'PERIDOT', 'CITRINE'].map(stone => (
                        <button
                          key={stone}
                          type="button"
                          onClick={() => {
                            const current = watch('preferredStones') || [];
                            setValue('preferredStones', current.includes(stone) 
                              ? current.filter(s => s !== stone) 
                              : [...current, stone]);
                          }
                          className={cn(
                            'px-4 py-2 rounded-lg border-2 transition-all',
                            (watch('preferredStones') || []).includes(stone)
                              ? 'border-primary bg-primary/5 text-primary'
                              : 'border-border hover:border-primary/50 hover:bg-accent/50'
                          )}
                        >
                          {stone}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label className="label-base">Occasion</Label>
                    <Select onValueChange={(value) => setValue('occasion', value)} defaultValue={watch('occasion')}>
                      <SelectTrigger className="input-base">
                        <SelectValue placeholder="Select occasion" />
                      </SelectTrigger>
                      <SelectContent>
                        {occasions.map(occ => (
                          <SelectItem key={occ.value} value={occ.value}>
                            <span className="flex items-center gap-2">
                              <span>{occ.icon}</span>
                              <span>{occ.label}</span>
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="requiredBy" className="label-base">Required By</Label>
                    <Input
                      id="requiredBy"
                      type="date"
                      {...register('requiredBy')}
                      className="input-base"
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-6 border-t border-border">
                  <Button type="button" variant="outline" onClick={handleBack}>Back</Button>
                  <Button type="submit" disabled={isLoading} className="btn-gold data-magnetic data-gold-shimmer">
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin mr-2" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <ChevronRight className="w-5 h-5 ml-2" />
                        Next
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </form>
          )}

          {/* Step 4: Review */}
          {currentStep === 'review' && (
            <div data-reveal-section>
              <div className="space-y-8">
                <div>
                  <h2 className="font-display text-display-sm text-foreground mb-2">Review Your Request</h2>
                  <p className="text-body text-muted-foreground mb-6">Please review all details before submitting</p>
                </div>

                <div className="space-y-6">
                  <div className="card-base p-6">
                    <h3 className="font-heading text-heading-md mb-4">Category & Description</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Category</span>
                        <span className="font-medium">{categories.find(c => c.value === watch('category'))?.label}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Description</span>
                        <span className="font-medium text-right max-w-md text-right">{watch('description') || 'Not provided'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Inspiration Images</span>
                        <span className="font-medium">{imagePreviews.length}/5 uploaded</span>
                      </div>
                    </div>
                  </div>

                  <div className="card-base p-6">
                    <h3 className="font-heading text-heading-md mb-4">Budget & Timeline</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Minimum Budget</span>
                        <span className="font-medium">{watch('budgetMin') ? formatPrice(watch('budgetMin')!) : 'Not specified'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Maximum Budget</span>
                        <span className="font-medium">{watch('budgetMax') ? formatPrice(watch('budgetMax')!) : 'Not specified'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Required By</span>
                        <span className="font-medium">{watch('requiredBy') ? formatDate(watch('requiredBy')!) : 'Not specified'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="card-base p-6">
                    <h3 className="font-heading text-heading-md mb-4">Material Preferences</h3>
                    <div className="grid sm:grid-cols-3 gap-4">
                      <div>
                        <p className="text-caption text-muted-foreground mb-1">Preferred Metal</p>
                        <p className="font-medium">{metals.find(m => m.value === watch('preferredMetal'))?.label || 'Not specified'}</p>
                      </div>
                      <div>
                        <p className="text-caption text-muted-foreground mb-1">Preferred Purity</p>
                        <p className="font-medium">{watch('preferredPurity') || 'Not specified'}</p>
                      </div>
                      <div>
                        <p className="text-caption text-muted-foreground mb-1">Preferred Stones</p>
                        <p className="font-medium">{watch('preferredStones')?.join(', ') || 'Not specified'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="card-base p-6">
                    <h3 className="font-heading text-heading-md mb-4">Occasion & Timeline</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <p className="text-muted-foreground">Occasion</p>
                        <p className="font-medium">{occasions.find(o => o.value === watch('occasion'))?.label || 'Not specified'}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Required By</p>
                        <p className="font-medium">{watch('requiredBy') ? formatDate(watch('requiredBy')!) : 'Not specified'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-6 border-t border-border">
                  <Button type="button" variant="outline" onClick={handleBack}>Back</Button>
                  <Button type="submit" disabled={isLoading} className="btn-gold data-magnetic data-gold-shimmer">
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin mr-2" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-5 h-5 mr-2" />
                        Submit Request
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </form>
      </div>
    </Layout>
  );
}

export default CustomDesignPage;