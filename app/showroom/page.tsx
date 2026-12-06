'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { Layout } from '@/components/layout/MainLayout';

// Dynamic import for the heavy 3D showroom
const Showroom = dynamic(() => import('@/components/three/Showroom').then(m => m.Showroom), {
  ssr: false,
  loading: () => <ShowroomLoading />,
});

function ShowroomLoading() {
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
          <h2 className="font-display text-heading-lg text-ivory-100">Loading Showroom</h2>
          <p className="text-body text-ivory-200/70 mt-2">Preparing your immersive experience...</p>
        </div>
        <div className="w-64 mx-auto h-1 bg-onyx-800 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary-700 via-primary-400 to-primary-200 animate-pulse" style={{ width: '60%' }} />
        </div>
        <p className="text-caption text-ivory-200/50">Best experienced on desktop with mouse/keyboard</p>
      </div>
    </div>
  );
}

export default function ShowroomPage() {
  return (
    <Layout>
      <div className="fixed inset-0 overflow-hidden">
        <Suspense fallback={<ShowroomLoading />}>
          <Showroom />
        </Suspense>
      </div>
    </Layout>
  );
}