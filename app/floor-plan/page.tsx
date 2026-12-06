'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { Layout } from '@/components/layout/MainLayout';
import { useShowroomStore } from '@/store';

// Dynamic import for the floor plan
const FloorPlan = dynamic(() => import('@/components/three/FloorPlan').then(m => m.FloorPlan), {
  ssr: false,
  loading: () => <FloorPlanLoading />,
});

function FloorPlanLoading() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-onyx-900">
      <div className="text-center space-y-6">
        <svg className="w-16 h-16 mx-auto text-primary animate-spin" viewBox="0 0 100 100" fill="none">
          <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2"/>
          <path d="M50 20 L50 80 M20 50 L80 50" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          <circle cx="50" cy="50" r="15" stroke="currentColor" strokeWidth="1.5"/>
          <circle cx="50" cy="50" r="5" fill="currentColor"/>
        </svg>
        <div>
          <h2 className="font-display text-heading-lg text-ivory-100">Loading Floor Plan</h2>
          <p className="text-body text-ivory-200/70 mt-2">Preparing interactive architectural plan...</p>
        </div>
        <div className="w-64 mx-auto h-1 bg-onyx-800 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary-700 via-primary-400 to-primary-200 animate-pulse" style={{ width: '60%' }} />
        </div>
      </div>
    </div>
  );
}

export default function FloorPlanPage() {
  const {
    currentFloor,
    setFloor,
    setFloorPlanZoom,
    setFloorPlanPan,
    setSelectedZone,
    setHoveredZone,
  } = useShowroomStore();

  const zones = [
    { id: 'entrance-reception', name: 'Entrance & Reception', floor: 0, icon: '🚪', color: '#C9A24B', description: 'Grand entrance with double-height glass facade' },
    { id: 'bridal-zone', name: 'Bridal Zone', floor: 0, icon: '💍', color: '#B76E79', description: 'Exclusive bridal jewellery with private viewing rooms' },
    { id: 'diamond-zone', name: 'Diamond Zone', floor: 0, icon: '💎', color: '#FFFFFF', description: 'Certified diamonds and solitaire collections' },
    { id: 'gold-zone', name: 'Gold Zone', floor: 0, icon: '🥇', color: '#C9A24B', description: 'Traditional and contemporary gold jewellery' },
    { id: 'silver-gifting-zone', name: 'Silver & Gifting', floor: 0, icon: '🎁', color: '#C0C0C0', description: 'Sterling silver, gifting collections, and kids jewellery' },
    { id: 'vip-lounge', name: 'VIP Consultation Lounge', floor: 0, icon: '🛋️', color: '#0F3D2E', description: 'Private consultation area with premium seating' },
    { id: 'custom-design-studio', name: 'Custom Design Studio', floor: 1, icon: '✏️', color: '#8B4513', description: 'Bespoke jewellery design with 3D visualization' },
    { id: 'gold-testing-repair', name: 'Gold Testing & Repair', floor: 1, icon: '🔧', color: '#6B4423', description: 'Certified gold testing and jewellery repair services' },
    { id: 'cashier-billing', name: 'Cashier & Billing', floor: 0, icon: '💳', color: '#0B0B0D', description: 'Secure billing counter with payment processing' },
    { id: 'staff-area', name: 'Staff Area', floor: 1, icon: '👥', color: '#333333', description: 'Staff-only area with inventory and break room' },
  ];

  const hotspots = [
    { id: 'maharani-set', zoneId: 'bridal-zone', name: 'Maharani Bridal Set', position2d: { x: 12, y: 42 }, type: 'PRODUCT' },
    { id: 'rani-haar', zoneId: 'bridal-zone', name: 'Rani Haar with Emeralds', position2d: { x: 18, y: 45 }, type: 'PRODUCT' },
    { id: 'celestial-solitaire', zoneId: 'diamond-zone', name: 'Celestial Solitaire Ring', position2d: { x: 52, y: 42 }, type: 'PRODUCT' },
    { id: 'tennis-bracelet', zoneId: 'diamond-zone', name: 'Diamond Tennis Bracelet', position2d: { x: 58, y: 45 }, type: 'PRODUCT' },
    { id: 'temple-necklace', zoneId: 'gold-zone', name: 'Heritage Temple Necklace', position2d: { x: 12, y: 72 }, type: 'PRODUCT' },
    { id: 'antique-jhumkas', zoneId: 'gold-zone', name: 'Antique Gold Jhumkas', position2d: { x: 18, y: 78 }, type: 'PRODUCT' },
  ];

  return (
    <Layout>
      <div className="fixed inset-0 overflow-hidden bg-onyx-900">
        <Suspense fallback={<FloorPlanLoading />}>
          <FloorPlan
            currentZone={undefined}
            currentFloor={0}
            currentPosition={[0, 0, 0]}
            onZoneClick={(zone) => console.log('Zone clicked:', zone)}
            onFloorChange={(floor) => console.log('Floor changed:', floor)}
            onPan={(pan) => console.log('Pan:', pan)}
            onZoom={(zoom) => console.log('Zoom:', zoom)}
            zones={zones}
            hotspots={hotspots}
          />
        </Suspense>
      </div>
    </Layout>
  );
}