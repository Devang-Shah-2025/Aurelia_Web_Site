'use client';

import { useState, useRef, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Image from 'next/image';
import { 
  Plus, Trash2, Image as ImageIcon, Upload, X, 
  ChevronDown, ChevronUp, Eye, Save, AlertCircle,
  Sparkles, Gem, Settings, Tag, Palette
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic, useGoldShimmer } from '@/animations/anime-toolkit';

const productSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  slug: z.string().min(2, 'Slug must be at least 2 characters').regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  shortDesc: z.string().min(10, 'Short description must be at least 10 characters'),
  description: z.string().min(50, 'Description must be at least 50 characters'),
  categoryId: z.string().min(1, 'Category is required'),
  collectionId: z.string().optional(),
  basePrice: z.number().min(1, 'Price must be greater than 0'),
  compareAtPrice: z.number().optional(),
  costPrice: z.number().optional(),
  currency: z.string().default('INR'),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isNew: z.boolean().default(false),
  isBestseller: z.boolean().default(false),
  requiresSizing: z.boolean().default(false),
  maxPerOrder: z.number().default(10),
  minOrderQty: z.number().default(1),
  weightGrams: z.number().optional(),
  materials: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  seoTitle: z.string().optional(),
  seoDesc: z.string().optional(),
  variants: z.array(z.object({
    sku: z.string().min(1, 'SKU is required'),
    name: z.string().min(1, 'Variant name is required'),
    metal: z.string().min(1, 'Metal is required'),
    purity: z.string().min(1, 'Purity is required'),
    size: z.string().optional(),
    stoneType: z.string().optional(),
    stoneQuality: z.string().optional(),
    stoneCarat: z.number().optional(),
    weightGrams: z.number().optional(),
    price: z.number().min(1, 'Price must be greater than 0'),
    compareAtPrice: z.number().optional(),
    costPrice: z.number().optional(),
    skuCode: z.string().optional(),
    barcode: z.string().optional(),
    stockQty: z.number().int().min(0, 'Stock must be 0 or greater'),
    reservedQty: z.number().int().default(0),
    lowStockThreshold: z.number().int().default(5),
    isActive: z.boolean().default(true),
    isDefault: z.boolean().default(false),
    sortOrder: z.number().int().default(0),
  })).min(1, 'At least one variant is required'),
  images: z.array(z.object({
    url: z.string().url('Valid image URL required'),
    alt: z.string().optional(),
    type: z.enum(['MAIN', 'GALLERY', 'DETAIL', 'LIFESTYLE', 'CERTIFICATE', 'MODEL_3D']).default('GALLERY'),
    sortOrder: z.number().int().default(0),
    width: z.number().optional(),
    height: z.number().optional(),
    isActive: z.boolean().default(true),
  })).optional(),
  models3d: z.array(z.object({
    url: z.string().url('Valid model URL required'),
    dracoUrl: z.string().url().optional(),
    thumbnail: z.string().url().optional(),
    filesize: z.number().optional(),
    format: z.string().default('glb'),
    lodLevel: z.number().int().default(0),
    isDefault: z.boolean().default(false),
    isActive: z.boolean().default(true),
    metadata: z.record(z.any()).optional(),
  })).optional(),
  gemstones: z.array(z.object({
    gemstoneId: z.string().min(1, 'Gemstone is required'),
    caratWeight: z.number().min(0.001, 'Carat weight must be greater than 0'),
    count: z.number().int().default(1),
    settingType: z.string().optional(),
    position: z.string().optional(),
    certificate: z.string().optional(),
    certificateUrl: z.string().url().optional(),
    isPrimary: z.boolean().default(false),
  })).optional(),
});

type ProductFormData = z.infer<typeof productSchema>;

const metalOptions = [
  { value: 'YELLOW_GOLD', label: 'Yellow Gold', color: '#C9A24B' },
  { value: 'WHITE_GOLD', label: 'White Gold', color: '#E8E8F0' },
  { value: 'ROSE_GOLD', label: 'Rose Gold', color: '#B76E79' },
  { value: 'PLATINUM', label: 'Platinum', color: '#E5E4E2' },
  { value: 'SILVER', label: 'Silver', color: '#C0C0C0' },
];

const purityOptions = [
  { value: '24K', label: '24K (999)' },
  { value: '22K', label: '22K (916)' },
  { value: '18K', label: '18K (750)' },
  { value: '14K', label: '14K (585)' },
  { value: '925', label: '925 Sterling' },
  { value: '950', label: '950 Platinum' },
];

const stoneTypeOptions = [
  { value: 'DIAMOND', label: 'Diamond' },
  { value: 'RUBY', label: 'Ruby' },
  { value: 'EMERALD', label: 'Emerald' },
  { value: 'SAPPHIRE', label: 'Sapphire' },
  { value: 'PEARL', label: 'Pearl' },
  { value: 'OPAL', label: 'Opal' },
  { value: 'TOPAZ', label: 'Topaz' },
  { value: 'AMETHYST', label: 'Amethyst' },
  { value: 'AQUAMARINE', label: 'Aquamarine' },
  { value: 'GARNET', label: 'Garnet' },
  { value: 'PERIDOT', label: 'Peridot' },
  { value: 'CITRINE', label: 'Citrine' },
  { value: 'TOURMALINE', label: 'Tourmaline' },
  { value: 'TANZANITE', label: 'Tanzanite' },
  { value: 'NONE', label: 'No Stone' },
];

const categoryOptions = [
  { value: 'bridal', label: 'Bridal Jewellery' },
  { value: 'diamond', label: 'Diamond Jewellery' },
  { value: 'gold', label: 'Gold Jewellery' },
  { value: 'silver', label: 'Silver Jewellery' },
  { value: 'gemstone', label: 'Gemstone Jewellery' },
  { value: 'mens', label: "Men's Jewellery" },
  { value: 'kids', label: 'Kids Jewellery' },
  { value: 'gifting', label: 'Gifting' },
];

interface ProductFormProps {
  initialData?: Partial<z.infer<typeof productSchema>>;
  onSubmit: (data: z.infer<typeof productSchema>) => Promise<void>;
  onCancel: () => void;
  isEditing?: boolean;
  isLoading?: boolean;
}

export function ProductForm({ initialData, onSubmit, onCancel, isEditing = false, isLoading = false }: ProductFormProps) {
  const { register, handleSubmit, control, watch, setValue, formState: { errors, isSubmitting }, reset } = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      slug: '',
      shortDesc: '',
      description: '',
      categoryId: '',
      collectionId: '',
      basePrice: 0,
      currency: 'INR',
      isActive: true,
      isFeatured: false,
      isNew: false,
      isBestseller: false,
      requiresSizing: false,
      maxPerOrder: 10,
      minOrderQty: 1,
      materials: [],
      tags: [],
      currency: 'INR',
      variants: [{ 
        sku: '', name: '', metal: 'YELLOW_GOLD', purity: '18K', size: '', 
        stoneType: '', stoneQuality: '', stoneCarat: undefined, weightGrams: undefined,
        price: 0, stockQty: 1, isActive: true, isDefault: true, sortOrder: 0 
      }],
      images: [],
      models3d: [],
      gemstones: [],
      isActive: true,
      isFeatured: false,
      isNew: false,
      isBestseller: false,
      requiresSizing: false,
      maxPerOrder: 10,
      minOrderQty: 1,
    },
    defaultValues: initialData || {},
  });

  const { fields: variantFields, append: appendVariant, remove: removeVariant, move: moveVariant } = useFieldArray({
    control,
    name: 'variants',
  });

  const { fields: imageFields, append: appendImage, remove: removeImage } = useFieldArray({
    control,
    name: 'images',
  });

  const { fields: modelFields, append: appendModel, remove: removeModel } = useFieldArray({
    control,
    name: 'models3d',
  });

  const { fields: gemstoneFields, append: appendGemstone, remove: removeGemstone } = useFieldArray({
    control,
    name: 'gemstones',
  });

  const [activeTab, setActiveTab] = useState<'basic' | 'variants' | 'images' | 'models' | 'gemstones' | 'seo'>('basic');
  const [showSlugPreview, setShowSlugPreview] = useState(false);
  const { animate } = useAnimeScope();

  useEffect(() => {
    if (initialData) {
      reset(initialData as any);
    }
  }, [initialData, reset]);

  useEffect(() => {
    const name = watch('name');
    if (name && !watch('slug')) {
      const slug = name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setValue('slug', slug, { shouldValidate: true });
    }
  }, [watch, setValue]);

  const handleSubmitForm = async (data: z.infer<typeof productSchema>) => {
    await onSubmit(data);
  };

  const tabs = [
    { id: 'basic', label: 'Basic Info', icon: 'FileText' },
    { id: 'variants', label: 'Variants', icon: 'Settings' },
    { id: 'images', label: 'Images', icon: 'ImageIcon' },
    { id: 'models', label: '3D Models', icon: 'Gem' },
    { id: 'gemstones', label: 'Gemstones', icon: 'Sparkles' },
    { id: 'seo', label: 'SEO', icon: 'Settings' },
  ];

  const tabsRef = useRef<HTMLDivElement>(null);
  const { animate } = useAnimeScope();

  useEffect(() => {
    if (!tabsRef.current) return;
    const items = tabsRef.current.querySelectorAll('[data-tab]');
    staggerIn(Array.from(items), {
      startDelay: 0.1,
      staggerDelay: 0.05,
      translateY: 20,
      duration: 500,
    });
  }, []);

  return (
    <form onSubmit={handleSubmit(handleSubmitForm)} className="space-y-6" onSubmit={handleSubmitForm}>
      {/* Tab Navigation */}
      <div 
        ref={tabsRef}
        className="flex flex-wrap gap-1 bg-muted/50 rounded-xl p-1 sticky top-24 z-10"
        role="tablist"
        aria-label="Product form tabs"
      >
        {tabs.map(tab => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            id={`tab-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'tabs-gold-trigger flex items-center gap-2 whitespace-nowrap px-4 py-2 text-body-sm font-medium',
              activeTab === tab.id 
                ? 'bg-background text-primary shadow-elevation-1' 
                : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
            )}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16"/></svg>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div className="space-y-6">
        {/* Basic Info Tab */}
        <div 
          role="tabpanel" 
          id="panel-basic" 
          aria-labelledby="tab-basic"
          className={cn('animate-fade-in', activeTab !== 'basic' && 'hidden')}
          data-tab-panel
        >
          <div className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="name" className="label-base">Product Name *</Label>
                <Input
                  id="name"
                  {...register('name')}
                  placeholder="Enter product name"
                  className={cn('input-base', errors.name && 'input-error')}
                />
                {errors.name && <p className="form-field-error mt-1.5" role="alert"><AlertCircle className="w-3.5 h-3.5 inline mr-1" />{errors.name.message}</p>}
              </div>
              <div>
                <Label htmlFor="slug" className="label-base">Slug *</Label>
                <Input
                  id="slug"
                  {...register('slug')}
                  placeholder="auto-generated-from-name"
                  className={cn('input-base', errors.slug && 'input-error')}
                />
                {errors.slug && <p className="form-field-error mt-1.5" role="alert"><AlertCircle className="w-3.5 h-3.5 inline mr-1" />{errors.slug.message}</p>}
              </div>
            </div>

            <div>
              <Label htmlFor="shortDesc" className="label-base">Short Description *</Label>
              <Textarea
                id="shortDesc"
                {...register('shortDesc')}
                placeholder="Brief description for listings (max 200 chars)"
                className={cn('input-base min-h-[80px] resize-y', errors.shortDesc && 'input-error')}
                maxLength={200}
              />
              {errors.shortDesc && <p className="form-field-error mt-1.5" role="alert"><AlertCircle className="w-3.5 h-3.5 inline mr-1" />{errors.shortDesc.message}</p>}
              <p className="text-caption text-muted-foreground mt-1">{watch('shortDesc')?.length || 0}/200 characters</p>
            </div>

            <div>
              <Label htmlFor="description" className="label-base">Full Description *</Label>
              <Textarea
                id="description"
                {...register('description')}
                placeholder="Detailed product description..."
                className={cn('input-base min-h-[200px] resize-y', errors.description && 'input-error')}
              />
              {errors.description && <p className="form-field-error mt-1.5" role="alert"><AlertCircle className="w-3.5 h-3.5 inline mr-1" />{errors.description.message}</p>}
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <div>
                <Label htmlFor="categoryId" className="label-base">Category *</Label>
                <Select onValueChange={(value) => setValue('categoryId', value)} defaultValue={watch('categoryId')}>
                  <SelectTrigger className={cn('input-base', errors.categoryId && 'input-error')}>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryOptions.map(cat => (
                      <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.categoryId && <p className="form-field-error mt-1.5" role="alert"><AlertCircle className="w-3.5 h-3.5 inline mr-1" />{errors.categoryId.message}</p>}
              </div>
              <div>
                <Label htmlFor="collectionId" className="label-base">Collection</Label>
                <Select onValueChange={(value) => setValue('collectionId', value)} defaultValue={watch('collectionId')}>
                  <SelectTrigger className="input-base">
                    <SelectValue placeholder="Select collection (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {/* Collections would be fetched from API */}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="basePrice" className="label-base">Base Price (₹) *</Label>
                <Input
                  id="basePrice"
                  type="number"
                  min="1"
                  step="1"
                  {...register('basePrice', { valueAsNumber: true })}
                  className={cn('input-base', errors.basePrice && 'input-error')}
                />
                {errors.basePrice && <p className="form-field-error mt-1.5" role="alert"><AlertCircle className="w-3.5 h-3.5 inline mr-1" />{errors.basePrice.message}</p>}
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <div>
                <Label htmlFor="compareAtPrice" className="label-base">Compare At Price (₹)</Label>
                <Input
                  id="compareAtPrice"
                  type="number"
                  min="0"
                  step="1"
                  {...register('compareAtPrice', { valueAsNumber: true })}
                  className="input-base"
                />
              </div>
              <div>
                <Label htmlFor="costPrice" className="label-base">Cost Price (₹)</Label>
                <Input
                  id="costPrice"
                  type="number"
                  min="0"
                  step="1"
                  {...register('costPrice', { valueAsNumber: true })}
                  className="input-base"
                />
              </div>
              <div>
                <Label htmlFor="currency" className="label-base">Currency</Label>
                <Select onValueChange={(value) => setValue('currency', value)} defaultValue={watch('currency')}>
                  <SelectTrigger className="input-base">
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="INR">INR (₹)</SelectItem>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="EUR">EUR (€)</SelectItem>
                    <SelectItem value="GBP">GBP (£)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <div className="space-y-3">
                <Label className="font-medium text-body-sm">Status & Visibility</Label>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox {...register('isActive')} />
                    <span className="text-body-sm">Active</span>
                  </Label>
                  <Label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox {...register('isFeatured')} />
                    <span className="text-body-sm">Featured</span>
                  </Label>
                  <Label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox {...register('isNew')} />
                    <span className="text-body-sm">New Arrival</span>
                  </Label>
                  <Label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox {...register('isBestseller')} />
                    <span className="text-body-sm">Bestseller</span>
                  </Label>
                </div>
              </div>

              <div className="space-y-3">
                <Label className="font-medium text-body-sm">Inventory & Sizing</Label>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox {...register('requiresSizing')} />
                    <span className="text-body-sm">Requires Sizing</span>
                  </Label>
                  <div className="grid sm:grid-cols-2 gap-2">
                    <div>
                      <Label htmlFor="maxPerOrder" className="label-base">Max Per Order</Label>
                      <Input id="maxPerOrder" type="number" min="1" {...register('maxPerOrder', { valueAsNumber: true })} className="input-base" />
                    </div>
                    <div>
                      <Label htmlFor="minOrderQty" className="label-base">Min Order Qty</Label>
                      <Input id="minOrderQty" type="number" min="1" {...register('minOrderQty', { valueAsNumber: true })} className="input-base" />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="weightGrams" className="label-base">Weight (grams)</Label>
                    <Input id="weightGrams" type="number" step="0.001" {...register('weightGrams', { valueAsNumber: true })} className="input-base" />
                  </div>
                </div>
              </div>

              <div>
                <Label className="font-medium text-body-sm">Materials & Tags</Label>
                <div className="space-y-2">
                  <div>
                    <Label htmlFor="materials" className="label-base">Materials (comma separated)</Label>
                    <Input
                      id="materials"
                      {...register('materials', { valueAsArray: (v) => v.split(',').map(s => s.trim()).filter(Boolean) })}
                      placeholder="gold, diamond, ruby"
                      className="input-base"
                    />
                  </div>
                  <div>
                    <Label htmlFor="tags" className="label-base">Tags (comma separated)</Label>
                    <Input
                      id="tags"
                      {...register('tags', { valueAsArray: (v) => v.split(',').map(s => s.trim()).filter(Boolean) })}
                      placeholder="bridal, engagement, luxury"
                      className="input-base"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-6 border-t border-border">
              <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
              <Button type="submit" disabled={isLoading || isSubmitting} className="btn-gold data-magnetic data-gold-shimmer">
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5 mr-2" />
                    {isEditing ? 'Update Product' : 'Create Product'}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Variants Tab */}
        <div 
          role="tabpanel" 
          id="panel-variants" 
          aria-labelledby="tab-variants"
          className={cn('animate-fade-in', activeTab !== 'variants' && 'hidden')}
          data-tab-panel
        >
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading text-heading-md">Product Variants</h3>
              <Button
                type="button"
                onClick={() => appendVariant({ 
                  sku: '', name: '', metal: 'YELLOW_GOLD', purity: '18K', size: '', 
                  stoneType: '', stoneQuality: '', stoneCarat: undefined, weightGrams: undefined,
                  price: 0, stockQty: 1, isActive: true, isDefault: false, sortOrder: variantFields.length 
                })}
                variant="outline"
                className="data-magnetic"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Variant
              </Button>
            </div>

            <div className="space-y-4">
              {variantFields.map((variant, index) => (
                <div key={variant.id} className="card-base p-6 border border-border">
                  <div className="flex items-start justify-between mb-4">
                    <h4 className="font-heading text-heading-sm">Variant #{index + 1}</h4>
                    <div className="flex items-center gap-2">
                      <Checkbox 
                        checked={watch(`variants.${index}.isDefault`)} 
                        onChange={(e) => setValue(`variants.${index}.isDefault`, e.target.checked)} 
                      />
                      <span className="text-body-sm text-muted-foreground">Default</span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeVariant(index)}
                      className="text-rose-500 hover:text-rose-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="grid lg:grid-cols-4 gap-4">
                    <div>
                      <Label htmlFor={`variants.${index}.sku`} className="label-base">SKU *</Label>
                      <Input
                        {...register(`variants.${index}.sku`)}
                        placeholder="AUTO-GEN"
                        className={cn('input-base', errors.variants?.[index]?.sku && 'input-error')}
                      />
                    </div>
                    <div>
                      <Label htmlFor={`variants.${index}.name`} className="label-base">Name *</Label>
                      <Input
                        {...register(`variants.${index}.name`)}
                        placeholder="e.g., 18K Yellow Gold / Size 14"
                        className={cn('input-base', errors.variants?.[index]?.name && 'input-error')}
                      />
                    </div>
                    <div>
                      <Label className="label-base">Metal *</Label>
                      <Select
                        onValueChange={(value) => setValue(`variants.${index}.metal`, value)}
                        defaultValue={watch(`variants.${index}.metal`)}
                      >
                        <SelectTrigger className={cn('input-base', errors.variants?.[index]?.metal && 'input-error')}>
                          <SelectValue placeholder="Select metal" />
                        </SelectTrigger>
                        <SelectContent>
                          {metalOptions.map(m => (
                            <SelectItem key={m.value} value={m.value}>
                              <span className="flex items-center gap-2">
                                <span className="w-4 h-4 rounded-full" style={{ backgroundColor: m.color }} />
                                {m.label}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="label-base">Purity *</Label>
                      <Select
                        onValueChange={(value) => setValue(`variants.${index}.purity`, value)}
                        defaultValue={watch(`variants.${index}.purity`)}
                      >
                        <SelectTrigger className={cn('input-base', errors.variants?.[index]?.purity && 'input-error')}>
                          <SelectValue placeholder="Select purity" />
                        </SelectTrigger>
                        <SelectContent>
                          {purityOptions.map(p => (
                            <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid lg:grid-cols-4 gap-4">
                    <div>
                      <Label htmlFor={`variants.${index}.size`} className="label-base">Size</Label>
                      <Input
                        {...register(`variants.${index}.size`)}
                        placeholder="e.g., 14, M, 18 inch"
                        className="input-base"
                      />
                    </div>
                    <div>
                      <Label className="label-base">Stone Type</Label>
                      <Select
                        onValueChange={(value) => setValue(`variants.${index}.stoneType`, value)}
                        defaultValue={watch(`variants.${index}.stoneType`)}
                      >
                        <SelectTrigger className="input-base">
                          <SelectValue placeholder="Select stone" />
                        </SelectTrigger>
                        <SelectContent>
                          {stoneTypeOptions.map(s => (
                            <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="label-base">Stone Quality</Label>
                      <Input
                        {...register(`variants.${index}.stoneQuality`)}
                        placeholder="e.g., VVS1, VS1"
                        className="input-base"
                      />
                    </div>
                    <div>
                      <Label className="label-base">Stone Carat</Label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        {...register(`variants.${index}.stoneCarat`, { valueAsNumber: true })}
                        className="input-base"
                      />
                    </div>
                  </div>

                  <div className="grid lg:grid-cols-4 gap-4 mt-4">
                    <div>
                      <Label className="label-base">Weight (grams)</Label>
                      <Input
                        type="number"
                        step="0.001"
                        min="0"
                        {...register(`variants.${index}.weightGrams`, { valueAsNumber: true })}
                        className="input-base"
                      />
                    </div>
                    <div>
                      <Label className="label-base">Price (₹) *</Label>
                      <Input
                        type="number"
                        step="1"
                        min="1"
                        {...register(`variants.${index}.price`, { valueAsNumber: true })}
                        className={cn('input-base', errors.variants?.[index]?.price && 'input-error')}
                      />
                    </div>
                    <div>
                      <Label className="label-base">Compare At Price (₹)</Label>
                      <Input
                        type="number"
                        step="1"
                        min="0"
                        {...register(`variants.${index}.compareAtPrice`, { valueAsNumber: true })}
                        className="input-base"
                      />
                    </div>
                    <div>
                      <Label className="label-base">Stock Qty *</Label>
                      <Input
                        type="number"
                        min="0"
                        step="1"
                        {...register(`variants.${index}.stockQty`, { valueAsNumber: true })}
                        className={cn('input-base', errors.variants?.[index]?.stockQty && 'input-error')}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {variantFields.length === 0 && (
              <div className="text-center py-12 bg-muted/50 rounded-xl">
                <p className="text-muted-foreground mb-4">No variants added yet. Click "Add Variant" to create your first variant.</p>
                <Button
                  type="button"
                  onClick={() => appendVariant({ 
                    sku: '', name: '', metal: 'YELLOW_GOLD', purity: '18K', size: '', 
                    stoneType: '', stoneQuality: '', stoneCarat: undefined, weightGrams: undefined,
                    price: 0, stockQty: 1, isActive: true, isDefault: true, sortOrder: variantFields.length 
                  })}
                  className="btn-primary data-magnetic"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add First Variant
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Images Tab */}
        <div 
          role="tabpanel" 
          id="panel-images" 
          aria-labelledby="tab-images"
          className={cn('animate-fade-in', activeTab !== 'images' && 'hidden')}
          data-tab-panel
        >
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading text-heading-md">Product Images</h3>
              <Button
                type="button"
                onClick={() => appendImage({ 
                  url: '', alt: '', type: 'GALLERY', sortOrder: imageFields.length, 
                  width: undefined, height: undefined, isActive: true 
                })}
                className="data-magnetic"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Image
              </Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {imageFields.map((image, index) => (
                <div key={image.id} className="relative group">
                  <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
                    {image.url ? (
                      <Image
                        src={image.url}
                        alt={image.alt || `Image ${index + 1}`}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        sizes="200px"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-muted/50 border-2 border-dashed border-border/50 rounded-lg">
                        <Upload className="w-10 h-10 text-muted-foreground" />
                      </div>
                    )}
                    <div className="absolute top-2 right-2 flex gap-1">
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="p-1.5 rounded-full bg-rose-500/90 text-white hover:bg-rose-600 transition-colors"
                        aria-label="Delete image"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {index === 0 && (
                      <span className="absolute bottom-2 left-2 badge badge-primary text-xs">MAIN</span>
                    )}
                  </div>
                  <input
                    type="url"
                    {...register(`images.${index}.url`)}
                    className="input-base mt-2"
                    placeholder="Image URL"
                  />
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    <Select
                      onValueChange={(value) => setValue(`images.${index}.type`, value as any)}
                      defaultValue={watch(`images.${index}.type`)}
                    >
                      <SelectTrigger className="input-base">
                        <SelectValue placeholder="Type" />
                      </SelectTrigger>
                      <SelectContent>
                        {['MAIN', 'GALLERY', 'DETAIL', 'LIFESTYLE', 'CERTIFICATE', 'MODEL_3D'].map(t => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      {...register(`images.${index}.alt`)}
                      placeholder="Alt text"
                      className="input-base"
                    />
                    <Input
                      type="number"
                      {...register(`images.${index}.sortOrder`, { valueAsNumber: true })}
                      className="input-base w-20"
                      placeholder="Order"
                    />
                  </div>
                ))}
                {imageFields.length === 0 && (
                  <div className="text-center py-12 bg-muted/50 rounded-xl">
                    <ImageIcon className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground mb-4">No images added yet</p>
                    <Button
                      type="button"
                      onClick={() => appendImage({ 
                        url: '', alt: '', type: 'GALLERY', sortOrder: imageFields.length, 
                        width: undefined, height: undefined, isActive: true 
                      })}
                      className="btn-primary data-magnetic"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add First Image
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 3D Models Tab */}
        <div 
          role="tabpanel" 
          id="panel-models" 
          aria-labelledby="tab-models"
          className={cn('animate-fade-in', activeTab !== 'models' && 'hidden')}
          data-tab-panel
        >
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading text-heading-md">3D Models (.glb/.gltf)</h3>
              <Button
                type="button"
                onClick={() => appendModel({ 
                  url: '', dracoUrl: undefined, thumbnail: undefined, filesize: undefined, 
                  format: 'glb', lodLevel: 0, isDefault: false, isActive: true, metadata: {} 
                })}
                className="data-magnetic"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add 3D Model
              </Button>
            </div>

            <div className="space-y-4">
              {modelFields.map((model, index) => (
                <div key={model.id} className="card-base p-6 border border-border">
                  <div className="flex items-start justify-between mb-4">
                    <h4 className="font-heading text-heading-sm">Model #{index + 1}</h4>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeModel(index)}
                      className="text-rose-500 hover:text-rose-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="grid lg:grid-cols-4 gap-4">
                    <div>
                      <Label htmlFor={`models3d.${index}.url`} className="label-base">Model URL (.glb/.gltf) *</Label>
                      <Input
                        {...register(`models3d.${index}.url`)}
                        placeholder="https://cdn.example.com/model.glb"
                        className={cn('input-base', errors.models3d?.[index]?.url && 'input-error')}
                      />
                    </div>
                    <div>
                      <Label className="label-base">Draco Compressed URL</Label>
                      <Input
                        {...register(`models3d.${index}.dracoUrl`)}
                        placeholder="https://cdn.example.com/model.drc"
                        className="input-base"
                      />
                    </div>
                    <div>
                      <Label className="label-base">Thumbnail URL</Label>
                      <Input
                        {...register(`models3d.${index}.thumbnail`)}
                        placeholder="https://cdn.example.com/thumb.jpg"
                        className="input-base"
                      />
                    </div>
                    <div>
                      <Label className="label-base">Filesize (bytes)</Label>
                      <Input
                        type="number"
                        {...register(`models3d.${index}.filesize`, { valueAsNumber: true })}
                        className="input-base"
                      />
                    </div>

                    <div className="lg:col-span-4 grid lg:grid-cols-4 gap-4">
                      <div>
                        <Label className="label-base">Format</Label>
                        <Select
                          onValueChange={(value) => setValue(`models3d.${index}.format`, value)}
                          defaultValue={watch(`models3d.${index}.format`)}
                        >
                          <SelectTrigger className="input-base">
                            <SelectValue placeholder="Format" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="glb">GLB</SelectItem>
                            <SelectItem value="gltf">GLTF</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="label-base">LOD Level</Label>
                        <Select
                          onValueChange={(value) => setValue(`models3d.${index}.lodLevel`, Number(value))}
                          defaultValue={watch(`models3d.${index}.lodLevel`)}
                        >
                          <SelectTrigger className="input-base">
                            <SelectValue placeholder="LOD" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="0">High (0)</SelectItem>
                            <SelectItem value="1">Medium (1)</SelectItem>
                            <SelectItem value="2">Low (2)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex items-end">
                        <Label className="flex items-center gap-2 cursor-pointer">
                          <Checkbox {...register(`models3d.${index}.isDefault`)} />
                          <span className="text-body-sm">Default</span>
                        </Label>
                      </div>
                      <div className="flex items-end">
                        <Label className="flex items-center gap-2 cursor-pointer">
                          <Checkbox {...register(`models3d.${index}.isActive`)} />
                          <span className="text-body-sm">Active</span>
                        </Label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {modelFields.length === 0 && (
                <div className="text-center py-12 bg-muted/50 rounded-xl">
                  <Gem className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground mb-4">No 3D models added yet</p>
                  <Button
                    type="button"
                    onClick={() => appendModel({ 
                      url: '', format: 'glb', lodLevel: 0, isDefault: false, isActive: true, metadata: {} 
                    })}
                    className="btn-primary data-magnetic"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Model
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Gemstones Tab */}
        <div 
          role="tabpanel" 
          id="panel-gemstones" 
          aria-labelledby="tab-gemstones"
          className={cn('animate-fade-in', activeTab !== 'gemstones' && 'hidden')}
          data-tab-panel
        >
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading text-heading-md">Gemstones</h3>
              <Button
                type="button"
                onClick={() => appendGemstone({ 
                  gemstoneId: '', caratWeight: 0, count: 1, settingType: '', position: '', 
                  certificate: '', certificateUrl: '', isPrimary: false 
                })}
                className="data-magnetic"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Gemstone
              </Button>
            </div>

            <div className="space-y-4">
              {gemstoneFields.map((gemstone, index) => (
                <div key={gemstone.id} className="card-base p-6 border border-border">
                  <div className="flex items-start justify-between mb-4">
                    <h4 className="font-heading text-heading-sm">Gemstone #{index + 1}</h4>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeGemstone(index)}
                      className="text-rose-500 hover:text-rose-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="grid lg:grid-cols-4 gap-4">
                    <div>
                      <Label className="label-base">Gemstone *</Label>
                      <Select
                        onValueChange={(value) => setValue(`gemstones.${index}.gemstoneId`, value)}
                        defaultValue={watch(`gemstones.${index}.gemstoneId`)}
                      >
                        <SelectTrigger className={cn('input-base', errors.gemstones?.[index]?.gemstoneId && 'input-error')}>
                          <SelectValue placeholder="Select gemstone" />
                        </SelectTrigger>
                        <SelectContent>
                          {['DIAMOND', 'RUBY', 'EMERALD', 'SAPPHIRE', 'PEARL', 'OPAL', 'TOPAZ', 'AMETHYST', 'AQUAMARINE', 'GARNET', 'PERIDOT', 'CITRINE', 'TOURMALINE', 'TANZANITE'].map(g => (
                            <SelectItem key={g} value={g}>{g}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="label-base">Carat Weight *</Label>
                      <Input
                        type="number"
                        step="0.001"
                        min="0.001"
                        {...register(`gemstones.${index}.caratWeight`, { valueAsNumber: true })}
                        className={cn('input-base', errors.gemstones?.[index]?.caratWeight && 'input-error')}
                      />
                    </div>
                    <div>
                      <Label className="label-base">Count *</Label>
                      <Input
                        type="number"
                        min="1"
                        step="1"
                        {...register(`gemstones.${index}.count`, { valueAsNumber: true })}
                        className="input-base"
                      />
                    </div>
                    <div>
                      <Label className="label-base">Setting Type</Label>
                      <Select
                        onValueChange={(value) => setValue(`gemstones.${index}.settingType`, value)}
                        defaultValue={watch(`gemstones.${index}.settingType`)}
                      >
                        <SelectTrigger className="input-base">
                          <SelectValue placeholder="Select setting" />
                        </SelectTrigger>
                        <SelectContent>
                          {['PRONG', 'BEZEL', 'PAVE', 'CHANNEL', 'TENSION', 'INVISIBLE', 'BAR', 'FLUSH'].map(s => (
                            <SelectItem key={s} value={s}>{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="lg:col-span-4 grid lg:grid-cols-4 gap-4 mt-4">
                      <div>
                        <Label className="label-base">Position</Label>
                        <Input
                          {...register(`gemstones.${index}.position`)}
                          placeholder="e.g., CENTER, SIDE, HALO"
                          className="input-base"
                        />
                      </div>
                      <div>
                        <Label className="label-base">Certificate</Label>
                        <Input
                          {...register(`gemstones.${index}.certificate`)}
                          placeholder="e.g., GIA 1234567890"
                          className="input-base"
                        />
                      </div>
                      <div>
                        <Label className="label-base">Certificate URL</Label>
                        <Input
                          type="url"
                          {...register(`gemstones.${index}.certificateUrl`)}
                          placeholder="https://gia.edu/report/..."
                          className="input-base"
                        />
                      </div>
                      <div className="flex items-end">
                        <Label className="flex items-center gap-2 cursor-pointer">
                          <Checkbox {...register(`gemstones.${index}.isPrimary`)} />
                          <span className="text-body-sm">Primary Stone</span>
                        </Label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {gemstoneFields.length === 0 && (
                <div className="text-center py-12 bg-muted/50 rounded-xl">
                  <Sparkles className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground mb-4">No gemstones added yet</p>
                  <Button
                    type="button"
                    onClick={() => appendGemstone({ 
                      gemstoneId: '', caratWeight: 0, count: 1, settingType: '', position: '', 
                      certificate: '', certificateUrl: '', isPrimary: false 
                    })}
                    className="btn-primary data-magnetic"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Gemstone
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* SEO Tab */}
        <div 
          role="tabpanel" 
          id="panel-seo" 
          aria-labelledby="tab-seo"
          className={cn('animate-fade-in', activeTab !== 'seo' && 'hidden')}
          data-tab-panel
        >
          <div className="space-y-6 max-w-2xl">
            <div>
              <Label htmlFor="seoTitle" className="label-base">SEO Title</Label>
              <Input
                id="seoTitle"
                {...register('seoTitle')}
                placeholder="Custom SEO title (optional)"
                className="input-base"
                maxLength={60}
              />
              <p className="text-caption text-muted-foreground mt-1">Recommended: 50-60 characters</p>
            </div>

            <div>
              <Label htmlFor="seoDesc" className="label-base">SEO Description</Label>
              <Textarea
                id="seoDesc"
                {...register('seoDesc')}
                placeholder="Custom meta description (optional)"
                className="input-base min-h-[80px] resize-y"
                maxLength={160}
              />
              <p className="text-caption text-muted-foreground mt-1">Recommended: 150-160 characters</p>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-3 pt-6 border-t border-border">
          <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
          <Button type="submit" disabled={isLoading || isSubmitting} className="btn-gold data-magnetic data-gold-shimmer">
            {isLoading || isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5 mr-2" />
                {isEditing ? 'Update Product' : 'Create Product'}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default ProductForm;