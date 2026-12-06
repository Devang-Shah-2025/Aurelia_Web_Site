'use client';

import { useRef, useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Ruler, HelpCircle, X, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { staggerIn, magneticButton, createScope } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';

interface SizeGuideProps {
  onSizeSelect: (size: string) => void;
  currentSize?: string;
  type?: 'ring' | 'bracelet' | 'necklace' | 'chain';
}

const ringSizeChart = [
  { size: '9', diameter: 15.7, circumference: 49.3, us: '9', uk: 'R', eu: '49' },
  { size: '10', diameter: 16.0, circumference: 50.3, us: '10', uk: 'S', eu: '50' },
  { size: '11', diameter: 16.3, circumference: 51.3, us: '11', uk: 'T', eu: '51' },
  { size: '12', diameter: 16.6, circumference: 52.3, us: '12', uk: 'U', eu: '52' },
  { size: '13', diameter: 16.9, circumference: 53.3, us: '13', uk: 'V', eu: '53' },
  { size: '14', diameter: 17.2, circumference: 54.3, us: '14', uk: 'W', eu: '54' },
  { size: '15', diameter: 17.5, circumference: 55.3, us: '15', uk: 'X', eu: '55' },
  { size: '16', diameter: 17.8, circumference: 56.3, us: '16', uk: 'Y', eu: '56' },
  { size: '17', diameter: 18.1, circumference: 57.3, us: '17', uk: 'Z', eu: '57' },
  { size: '17.5', diameter: 18.3, circumference: 57.8, us: '17.5', uk: 'Z+', eu: '57.5' },
  { size: '18', diameter: 18.5, circumference: 58.3, us: '18', uk: 'Z+1', eu: '58' },
  { size: '19', diameter: 18.8, circumference: 59.3, us: '19', uk: 'Z+2', eu: '59' },
  { size: '20', diameter: 19.1, circumference: 60.3, us: '20', uk: 'Z+3', eu: '60' },
  { size: '21', diameter: 19.4, circumference: 61.3, us: '21', uk: 'Z+4', eu: '61' },
  { size: '22', diameter: 19.7, circumference: 62.3, us: '22', uk: 'Z+5', eu: '62' },
  { size: '23', diameter: 20.0, circumference: 63.3, us: '23', uk: 'Z+6', eu: '63' },
  { size: '24', diameter: 20.3, circumference: 64.3, us: '24', uk: 'Z+7', eu: '64' },
  { size: '25', diameter: 20.6, circumference: 65.3, us: '25', uk: 'Z+8', eu: '65' },
  { size: '26', diameter: 20.9, circumference: 66.3, us: '26', uk: 'Z+9', eu: '66' },
];

const braceletSizes = [
  { size: 'XS', wrist: '14-15 cm', length: '16 cm', label: 'Extra Small' },
  { size: 'S', wrist: '15-16 cm', length: '17 cm', label: 'Small' },
  { size: 'M', wrist: '16-17 cm', length: '18 cm', label: 'Medium' },
  { size: 'L', wrist: '17-18 cm', length: '19 cm', label: 'Large' },
  { size: 'XL', wrist: '18-19 cm', length: '20 cm', label: 'Extra Large' },
  { size: 'XXL', wrist: '19-20 cm', length: '21 cm', label: 'Double XL' },
];

const necklaceLengths = [
  { size: 'Choker', length: '35-40 cm', style: 'Sits at base of neck' },
  { size: 'Princess', length: '45-50 cm', style: 'Sits at collarbone' },
  { size: 'Matinee', length: '55-60 cm', style: 'Sits above bust' },
  { size: 'Opera', length: '70-85 cm', style: 'Sits at bust/chest' },
  { size: 'Rope', length: '90+ cm', style: 'Can be doubled or worn long' },
];

export function SizeGuide({ 
  onSizeSelect, 
  currentSize, 
  type = 'ring' 
}: SizeGuideProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<'chart' | 'measure' | 'existing'>('chart');
  const [measuredSize, setMeasuredSize] = useState('');
  const guideRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { animate } = useAnimeScope();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (isOpen && guideRef.current && !guideRef.current.contains(e.target as Node) && 
          triggerRef.current && !triggerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const sizes = type === 'ring' ? ringSizeChart : type === 'bracelet' ? braceletSizes : necklaceLengths;
  const current = currentSize || sizes[Math.floor(sizes.length / 2)].size;

  const handleSizeClick = (size: string) => {
    onSizeSelect(size);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={guideRef}>
      {/* Trigger Button */}
      <button
        ref={triggerRef}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-background',
          'hover:bg-accent hover:border-primary/50 transition-colors'
        )}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <Ruler className="w-4 h-4 text-muted-foreground" />
        <span className="text-body-sm font-medium text-foreground">
          {currentSize ? `Size ${currentSize}` : 'Find Your Size'}
        </span>
        <ChevronDown className={cn('w-4 h-4 text-muted-foreground transition-transform', isOpen && 'rotate-180')} />
      </button>

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-onyx-900/80 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="size-guide-title">
          <div className="bg-background rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-elevation-5 animate-scale-in">
            {/* Header */}
            <div className="sticky top-0 flex items-center justify-between p-4 border-b border-border bg-background/95 backdrop-blur-sm z-10">
              <h2 id="size-guide-title" className="font-heading text-heading-md">Find Your Perfect Size</h2>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-lg hover:bg-accent transition-colors"
                aria-label="Close size guide"
              >
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-border px-4">
              {['chart', 'measure', 'existing'].map(method => (
                <button
                  key={method}
                  onClick={() => setSelectedMethod(method)}
                  className={cn(
                    'flex-1 py-3 text-caption font-medium transition-colors',
                    selectedMethod === method
                      ? 'text-primary border-b-2 border-primary'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {method === 'chart' && 'Size Chart'}
                  {method === 'measure' && 'Measure at Home'}
                  {method === 'existing' && 'Use Existing'}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="p-4 space-y-6">
              {/* Method 1: Size Chart */}
              {selectedMethod === 'chart' && (
                <div>
                  <p className="text-body-sm text-muted-foreground mb-4">
                    Find your size using our international conversion chart. All measurements in mm.
                  </p>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-2 px-3 font-medium text-foreground">Size</th>
                          {type === 'ring' && (
                            <>
                              <th className="text-left py-2 px-3 font-medium text-foreground">Diameter (mm)</th>
                              <th className="text-left py-2 px-3 font-medium text-foreground">Circumference (mm)</th>
                              <th className="text-left py-2 px-3 font-medium text-foreground">US/Canada</th>
                              <th className="text-left py-2 px-3 font-medium text-foreground">UK/Australia</th>
                              <th className="text-left py-2 px-3 font-medium text-foreground">Europe</th>
                            </>
                          )}
                          {type === 'bracelet' && (
                            <>
                              <th className="text-left py-2 px-3 font-medium text-foreground">Wrist Size</th>
                              <th className="text-left py-2 px-3 font-medium text-foreground">Bracelet Length</th>
                              <th className="text-left py-2 px-3 font-medium text-foreground">Label</th>
                            </>
                          )}
                          {type === 'necklace' && (
                            <>
                              <th className="text-left py-2 px-3 font-medium text-foreground">Length</th>
                              <th className="text-left py-2 px-3 font-medium text-foreground">Style</th>
                            </>
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {sizes.map((size, i) => (
                          <tr key={size.size} className={cn('border-b border-border/50 hover:bg-accent/50', currentSize === size.size && 'bg-primary/5')}>
                            <td className="py-2 px-3 font-medium text-foreground">
                              <button
                                onClick={() => handleSizeClick(size.size)}
                                className={cn(
                                  'w-full text-left px-2 py-1 rounded transition-colors',
                                  currentSize === size.size 
                                    ? 'bg-primary text-primary-foreground font-semibold' 
                                    : 'hover:bg-primary/10'
                                )}
                              >
                                {type === 'ring' ? size.size : size.size}
                              </button>
                            </td>
                            {type === 'ring' && (
                              <>
                                <td className="py-2 px-3 text-muted-foreground">{size.diameter}</td>
                                <td className="py-2 px-3 text-muted-foreground">{size.circumference}</td>
                                <td className="py-2 px-3 text-muted-foreground">{size.us}</td>
                                <td className="py-2 px-3 text-muted-foreground">{size.uk}</td>
                                <td className="py-2 px-3 text-muted-foreground">{size.eu}</td>
                              </>
                            )}
                            {type === 'bracelet' && (
                              <>
                                <td className="py-2 px-3 text-muted-foreground">{size.wrist}</td>
                                <td className="py-2 px-3 text-muted-foreground">{size.length}</td>
                                <td className="py-2 px-3 text-muted-foreground">{size.label}</td>
                              </>
                            )}
                            {type === 'necklace' && (
                              <>
                                <td className="py-2 px-3 text-muted-foreground">{size.length}</td>
                                <td className="py-2 px-3 text-muted-foreground">{size.style}</td>
                              </>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Method 2: Measure at Home */}
              {selectedMethod === 'measure' && (
                <div className="space-y-6">
                  <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-primary/10 text-primary">
                        <HelpCircle className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground mb-1">What You'll Need</h4>
                        <ul className="text-body-sm text-muted-foreground space-y-1 list-disc list-inside">
                          <li>A strip of paper or string (about 6mm wide)</li>
                          <li>A ruler with millimeter markings</li>
                          <li>A pen or marker</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-muted/50 rounded-xl p-4">
                      <h4 className="font-medium text-foreground mb-3">Step 1: Prepare Your Measuring Tool</h3>
                      <p className="text-body-sm text-muted-foreground">
                        Cut a strip of paper about 6mm wide and 10cm long. If using string, make sure it's not stretchy.
                      </p>
                    </div>

                    <div className="bg-muted/50 rounded-xl p-4">
                      <h4 className="font-medium text-foreground mb-3">Step 2: Wrap Around Your Finger</h3>
                      <p className="text-body-sm text-muted-foreground mb-2">
                        Wrap the paper/string snugly around the base of your finger where the ring will sit. 
                        It should be comfortable but not loose.
                      </p>
                      <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
                        <p className="text-body-sm text-primary font-medium">⚠ Important:</p>
                        <ul className="text-body-sm text-primary/80 list-disc list-inside mt-1 space-y-1">
                          <li>Measure at the end of the day when fingers are largest</li>
                          <li>Don't measure when your hands are cold</li>
                          <li>Measure 2-3 times for accuracy</li>
                          <li>The ring should slide over your knuckle comfortably</li>
                        </ul>
                      </div>
                    </div>

                    <div className="bg-muted/50 rounded-xl p-4">
                      <h4 className="font-medium text-foreground mb-3">Step 3: Mark and Measure</h3>
                      <p className="text-body-sm text-muted-foreground mb-2">
                        Mark where the paper/string overlaps with a pen. 
                        Lay it flat and measure the distance in millimeters.
                      </p>
                      <div className="flex items-center gap-4">
                        <input
                          type="number"
                          placeholder="Enter measurement in mm"
                          value={measuredSize}
                          onChange={(e) => setMeasuredSize(e.target.value)}
                          className="flex-1 input-base"
                          min="40"
                          max="80"
                          step="0.5"
                        />
                        <span className="text-muted-foreground">mm</span>
                      </div>
                    </div>

                    {measuredSize && (
                      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="w-6 h-6 text-emerald-600" />
                          <div>
                            <p className="font-medium text-emerald-800">Your Ring Size</p>
                            <p className="text-2xl font-heading text-emerald-700">
                              {ringSizeChart.find(s => Math.abs(s.circumference - parseFloat(measuredSize)) < 0.5)?.size || 'Calculate'}
                            </p>
                            <button
                              onClick={() => handleSizeClick(ringSizeChart.find(s => Math.abs(s.circumference - parseFloat(measuredSize)) < 0.5)?.size || '')}
                              className="mt-2 btn-primary btn-sm"
                            >
                              Select This Size
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Method 3: Use Existing Ring */}
              {selectedMethod === 'existing' && (
                <div className="space-y-6">
                  <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-primary/10 text-primary">
                        <HelpCircle className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground mb-1">Use a Ring You Already Own</h4>
                        <p className="text-body-sm text-muted-foreground">
                          Place a ring that fits perfectly on the circles below to find your size.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {ringSizeChart.filter((_, i) => i % 2 === 0).slice(0, 8).map(size => (
                      <button
                        key={size.size}
                        onClick={() => handleSizeClick(size.size)}
                        className={cn(
                          'flex items-center justify-between p-4 rounded-xl border transition-all',
                          currentSize === size.size 
                            ? 'border-primary bg-primary/5' 
                            : 'border-border hover:border-primary/50 hover:bg-accent/50'
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div 
                            className="relative"
                            style={{ 
                              width: Math.max(24, (size.diameter / 21) * 40), 
                              height: Math.max(24, (size.diameter / 21) * 40) 
                            }}
                          >
                            <svg viewBox="0 0 100 100" className="w-full h-full">
                              <circle 
                                cx="50" cy="50" r="45" 
                                stroke="#c9a24b" strokeWidth="2" fill="none"
                              />
                              <circle 
                                cx="50" cy="50" r={(size.diameter / 21) * 45} 
                                stroke="#c9a24b" strokeWidth="2" fill="none" strokeDasharray="5,5"
                              />
                            </svg>
                          </div>
                          <div>
                            <p className="font-heading text-heading-sm">Size {size.size}</p>
                            <p className="text-caption text-muted-foreground">{size.diameter}mm diameter</p>
                          </div>
                        </div>
                        {currentSize === size.size && (
                          <CheckCircle className="w-6 h-6 text-primary" />
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-rose-800 mb-1">Tips for Accurate Measurement</p>
                        <ul className="text-body-sm text-rose-700 list-disc list-inside space-y-1">
                          <li>Print this page at 100% scale (check with a ruler)</li>
                          <li>Place your ring on the circles - the inner edge should match</li>
                          <li>If between sizes, choose the larger size</li>
                          <li>Wide bands fit tighter - consider sizing up 0.5-1 size</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Select */}
            <div className="px-4 pb-4">
              <h3 className="font-medium text-foreground mb-3">Quick Select</h3>
              <div className="flex flex-wrap gap-2">
                {sizes.filter((_, i) => i % (type === 'ring' ? 2 : 1) === 0).slice(0, 12).map(size => (
                  <button
                    key={size.size}
                    onClick={() => handleSizeClick(size.size)}
                    className={cn(
                      'px-3 py-2 rounded-lg text-body-sm font-medium transition-all',
                      currentSize === size.size
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted hover:bg-primary/10 text-foreground'
                    )}
                  >
                    {size.size}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Backdrop */}
        <div 
          className="fixed inset-0 bg-onyx-900/80 backdrop-blur-sm" 
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      </div>
    )}
  );
}

// Ring Sizer Component (for product page)
export function RingSizer({ currentSize, onSizeSelect }: { currentSize: string; onSizeSelect: (size: string) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [measuredSize, setMeasuredSize] = useState('');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const { animate } = useAnimeScope();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (isOpen && contentRef.current && !contentRef.current.contains(e.target as Node) && 
          triggerRef.current && !triggerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-background hover:bg-accent hover:border-primary/50 transition-colors"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <Ruler className="w-4 h-4 text-muted-foreground" />
        <span className="text-body-sm font-medium text-foreground">
          {currentSize ? `Size ${currentSize}` : 'Find Size'}
        </span>
        <ChevronDown className={cn('w-4 h-4 text-muted-foreground transition-transform', isOpen && 'rotate-180')} />
      </button>

      {isOpen && (
        <div 
          ref={contentRef}
          className="absolute right-0 top-full mt-2 w-72 bg-background border border-border rounded-xl shadow-elevation-4 p-4 z-50 animate-scale-in"
        >
          <div className="space-y-4">
            <h3 className="font-heading text-heading-sm">Find Your Ring Size</h3>
            
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-3">
              <p className="text-body-sm text-primary font-medium mb-2">Quick Measure</p>
              <input
                type="number"
                placeholder="Enter circumference in mm"
                value={measuredSize}
                onChange={(e) => setMeasuredSize(e.target.value)}
                className="w-full input-base mb-2"
                step="0.5"
                min="40"
                max="80"
              />
              {measuredSize && (
                <button
                  onClick={() => {
                    const match = ringSizeChart.find(s => Math.abs(s.circumference - parseFloat(measuredSize)) < 0.5);
                    if (match) onSizeSelect(match.size);
                  }}
                  className="btn-primary btn-sm w-full"
                >
                  Find My Size
                </button>
              )}
            </div>

            <div>
              <p className="text-caption text-muted-foreground mb-2">Or select from chart:</p>
              <div className="grid grid-cols-4 gap-1 max-h-40 overflow-y-auto">
                {ringSizeChart.map(size => (
                  <button
                    key={size.size}
                    onClick={() => onSizeSelect(size.size)}
                    className={cn(
                      'py-2 px-2 rounded text-body-sm font-medium transition-all',
                      currentSize === size.size
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted hover:bg-primary/10 text-foreground'
                    )}
                  >
                    {size.size}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="w-full btn-outline btn-sm mt-2"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Export the main component
export default SizeGuide;