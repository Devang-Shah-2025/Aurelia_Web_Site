'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  MapPin, Phone, Mail, Clock, Navigation, Star, 
  ChevronLeft, ChevronRight, Map, Navigation2,
  Shield, Truck, RotateCcw, Crown, Heart, Sparkles,
  Filter, X, MapPin as MapPinIcon, Navigation2 as Navigation2Icon
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';
import { Layout } from '@/components/layout/MainLayout';

interface Store {
  id: string;
  name: string;
  code: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
  email: string;
  latitude: number;
  longitude: number;
  openingHours: Record<string, { open: string; close: string; closed: boolean }>;
  amenities: string[];
  images: string[];
  isActive: boolean;
  isFlagship: boolean;
  distance?: number;
}

const mockStores: any[] = [
  {
    id: '1',
    name: 'AURELIA JEWELS - Flagship',
    code: 'AUR-FLAG-001',
    addressLine1: 'Ground Floor, Luxuria Mall',
    addressLine2: 'Bandra Kurla Complex',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400051',
    country: 'IN',
    phone: '+91 22 6789 0123',
    email: 'flagship@aureliajewels.com',
    latitude: 19.0596,
    longitude: 72.8656,
    openingHours: {
      mon: { open: '10:00', close: '21:00', closed: false },
      tue: { open: '10:00', close: '21:00', closed: false },
      wed: { open: '10:00', close: '21:00', closed: false },
      thu: { open: '10:00', close: '21:00', closed: false },
      fri: { open: '10:00', close: '21:00', closed: false },
      sat: { open: '10:00', close: '21:00', closed: false },
      sun: { open: '11:00', close: '20:00', closed: false },
    },
    amenities: ['parking', 'valet', 'wifi', 'cafe', 'repair', 'custom_design', 'gold_testing', 'vip_lounge', 'private_consultation'],
    images: [
      'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=1200',
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1200',
    ],
    isActive: true,
    isFlagship: true,
  },
  {
    id: '2',
    name: 'AURELIA JEWELS - DLF Emporio',
    code: 'AUR-DLF-002',
    addressLine1: 'Level 1, DLF Emporio',
    addressLine2: 'Vasant Kunj',
    city: 'Delhi',
    state: 'Delhi',
    postalCode: '110070',
    country: 'IN',
    phone: '+91 11 4567 8901',
    email: 'delhi@aureliajewels.com',
    latitude: 28.5245,
    longitude: 77.1855,
    openingHours: {
      mon: { open: '10:00', close: '21:00', closed: false },
      tue: { open: '10:00', close: '21:00', closed: false },
      wed: { open: '10:00', close: '21:00', closed: false },
      thu: { open: '10:00', close: '21:00', closed: false },
      fri: { open: '10:00', close: '21:00', closed: false },
      sat: { open: '10:00', close: '21:00', closed: false },
      sun: { open: '11:00', close: '20:00', closed: false },
    },
    amenities: ['parking', 'wifi', 'repair', 'custom_design', 'gold_testing'],
    images: [
      'https://images.unsplash.com/photo-1599643478518-17488fbbcd72?w=1200',
    ],
    isActive: true,
    isFlagship: false,
  },
  {
    id: '3',
    name: 'AURELIA JEWELS - Phoenix Marketcity',
    code: 'AUR-PHX-003',
    addressLine1: '2nd Floor, Phoenix Marketcity',
    addressLine2: 'Whitefield',
    city: 'Bangalore',
    state: 'Karnataka',
    postalCode: '560066',
    country: 'IN',
    phone: '+91 80 6789 0123',
    email: 'bangalore@aureliajewels.com',
    latitude: 12.9698,
    longitude: 77.7499,
    openingHours: {
      mon: { open: '10:00', close: '21:00', closed: false },
      tue: { open: '10:00', close: '21:00', closed: false },
      wed: { open: '10:00', close: '21:00', closed: false },
      thu: { open: '10:00', close: '21:00', closed: false },
      fri: { open: '10:00', close: '21:00', closed: false },
      sat: { open: '10:00', close: '21:00', closed: false },
      sun: { open: '11:00', close: '20:00', closed: false },
    },
    amenities: ['parking', 'wifi', 'cafe', 'repair', 'custom_design'],
    images: [],
    isActive: true,
    isFlagship: false,
  },
];

const amenitiesMap: Record<string, { icon: React.ReactNode; label: string }> = {
  parking: { icon: <Car className="w-4 h-4" />, label: 'Parking' },
  valet: { icon: <Car className="w-4 h-4" />, label: 'Valet Parking' },
  wifi: { icon: <Wifi className="w-4 h-4" />, label: 'Free WiFi' },
  cafe: { icon: <Coffee className="w-4 h-4" />, label: 'Café' },
  repair: { icon: <Tool className="w-4 h-4" />, label: 'Repair Service' },
  custom_design: { icon: <Sparkles className="w-4 h-4" />, label: 'Custom Design' },
  gold_testing: { icon: <Shield className="w-4 h-4" />, label: 'Gold Testing' },
  vip_lounge: { icon: <Crown className="w-4 h-4" />, label: 'VIP Lounge' },
  private_consultation: { icon: <UserCheck className="w-4 h-4" />, label: 'Private Consultation' },
  repair: { icon: <Tool className="w-4 h-4" />, label: 'Repair Service' },
  custom_design: { icon: <Sparkles className="w-4 h-4" />, label: 'Custom Design' },
  gold_testing: { icon: <Shield className="w-4 h-4" />, label: 'Gold Testing' },
};

export default function StoresPage() {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedStore, setSelectedStore] = useState<typeof mockStores[0] | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { animate } = useAnimeScope();

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.log('Geolocation denied or unavailable');
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }
  }, []);

  // Calculate distances if user location available
  const storesWithDistance = mockStores.map(store => {
    if (userLocation) {
      const distance = calculateDistance(
        userLocation.lat,
        userLocation.lng,
        store.latitude,
        store.longitude
      );
      return { ...store, distance: Math.round(distance * 10) / 10 };
    }
    return store;
  }).sort((a, b) => (a.distance || Infinity) - (b.distance || Infinity));

  const getCurrentDay = () => {
    const days = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    return days[new Date().getDay()];
  };

  const isOpenNow = (store: any) => {
    const day = getCurrentDay();
    const hours = store.openingHours[day];
    if (!hours || hours.closed) return false;
    
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    const [openHour, openMin] = hours.open.split(':').map(Number);
    const [closeHour, closeMin] = hours.close.split(':').map(Number);
    const openTime = openHour * 60 + openMin;
    const closeTime = closeHour * 60 + closeMin;
    
    return currentTime >= openTime && currentTime < closeTime;
  };

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="relative pt-32 pb-16 lg:pt-40 lg:pb-24 bg-gradient-to-b from-primary/5 via-background to-background overflow-hidden">
          <div className="absolute inset-0 bg-[url('/patterns/grain.png')] opacity-[0.02]" aria-hidden="true" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-gradient-to-br from-primary/10 via-transparent to-emerald/10 rounded-full blur-3xl" aria-hidden="true" />
          
          <div className="container-custom relative">
            <div className="text-center max-w-3xl mx-auto" data-reveal-section>
              <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-caption font-medium mb-4">
                <MapPin className="w-4 h-4" />
                Find Our Showrooms
              </p>
              <h1 className="font-display text-display-md lg:text-display-lg text-foreground mb-4">
                Visit Our <span className="text-gold-gradient">Showrooms</span>
              </h1>
              <p className="text-body-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                Experience the brilliance of AURELIA JEWELS in person. 
                Book a private consultation, explore our collections, or simply browse at your leisure.
              </p>
              
              {/* Search & Filter */}
              <div className="mt-8 lg:mt-12 flex flex-col sm:flex-row items-center justify-center gap-4" data-reveal-section>
                <div className="relative flex-1 max-w-md">
                  <MapPin className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="search"
                    placeholder="Search by city, area, or landmark..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="input-base pl-12 pr-4"
                    placeholder="Search by city, area, or landmark..."
                  />
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => navigator.geolocation.getCurrentPosition(
                      (pos) => { /* handle location */ },
                      () => alert('Location access denied')
                    )}
                    className="btn-outline data-magnetic flex items-center gap-2"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>Use My Location</span>
                  </button>
                  <button
                    onClick={() => setViewMode(v => v === 'list' ? 'map' : 'list')}
                    className="btn-outline data-magnetic flex items-center gap-2"
                  >
                    <Map className="w-4 h-4" />
                    <span>{viewMode === 'list' ? 'Map View' : 'List View'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stores List/Grid */}
        <section className="section lg:section-sm">
          <div className="container-custom">
            {viewMode === 'list' ? (
              // List View
              <div className="space-y-6" data-reveal-section>
                {storesWithDistance.map((store, index) => (
                  <StoreCard 
                    key={store.id} 
                    store={store} 
                    index={index}
                    isOpenNow={isOpenNow(store)}
                  />
                )}
              )} : (
                // Map View (placeholder)
                <div className="aspect-video bg-muted rounded-2xl flex items-center justify-center" data-reveal-section>
                  <div className="text-center p-8">
                    <Map className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                    <h3 className="font-heading text-heading-lg mb-2">Interactive Map</h3>
                    <p className="text-body text-muted-foreground mb-6">
                      Interactive map view coming soon. 
                      Currently showing list view with all store details.
                    </p>
                    <button 
                      onClick={() => setViewMode('list')}
                      className="btn-outline data-magnetic mt-4"
                    >
                      Back to List View
                    </button>
                  </div>
                )}
              )}
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section className="section lg:section-lg bg-muted/30">
          <div className="container-custom">
            <div className="text-center max-w-3xl mx-auto mb-16 lg:mb-24" data-reveal-section>
              <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-caption font-medium mb-4">
                <Sparkles className="w-4 h-4" />
                In-Store Services
              </p>
              <h2 className="font-display text-display-sm lg:text-display-md text-foreground">
                Experience Our <span className="text-gold-gradient">Services</span>
              </h2>
              <p className="text-body-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
                Complimentary services to enhance your visit and ensure your jewellery lasts generations.
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6" data-reveal-section>
              {[
                { icon: Shield, title: 'Gold Testing', desc: 'Free certified purity testing', color: 'bg-amber-50 text-amber-700' },
                { icon: Sparkles, title: 'Custom Design', desc: 'Bespoke jewellery creation', color: 'bg-amber-50 text-amber-700' },
                { icon: Truck, title: 'Free Shipping', desc: 'On orders above ₹50,000', color: 'bg-emerald-50 text-emerald-700' },
                { icon: Crown, title: 'Lifetime Warranty', desc: 'On all manufacturing defects', color: 'bg-primary-50 text-primary-700' },
                { icon: RotateCcw, title: 'Easy Returns', desc: '30-day return policy', color: 'bg-rose-50 text-rose-700' },
                { icon: Heart, title: 'Expert Support', desc: 'Gemologist assistance available', color: 'bg-rose-50 text-rose-700' },
                { icon: Truck, title: 'Free Shipping', desc: 'On orders above ₹50,000', color: 'bg-emerald-50 text-emerald-700' },
                { icon: RotateCcw, title: 'Easy Returns', desc: '30-day return policy', color: 'bg-rose-50 text-rose-700' },
              ].map((service, i) => (
                <div 
                  key={service.title} 
                  className="p-6 rounded-2xl bg-background border border-border hover:border-primary/50 hover:shadow-lg transition-all"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl mb-4" style={{ backgroundColor: service.color.split(' ')[0], color: service.color.split(' ')[1] }}>
                    <service.icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-heading text-heading-sm mb-2">{service.title}</h3>
                  <p className="text-body-sm text-muted-foreground">{service.desc}</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="section lg:section-lg bg-onyx-900" aria-labelledby="cta-heading">
          <div className="container-custom">
            <div className="max-w-3xl mx-auto text-center">
              <div className="space-y-6 mb-12 lg:mb-16" data-reveal="header">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 text-primary text-caption font-medium">
                  <Sparkles className="w-4 h-4" />
                  Book Your Visit
                </div>
                <h2 id="cta-heading" className="font-display text-display-md lg:text-display-lg text-ivory-100">
                  Ready to <span className="text-gold-gradient">Experience the Brilliance</span>?
                </h2>
                <p className="text-body-lg text-ivory-200/70 max-w-xl mx-auto leading-relaxed">
                  Book a private consultation, explore our collections, or visit for a complimentary gold purity test.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <Link href="/appointments" className="btn-gold btn-lg data-magnetic data-gold-shimmer inline-flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Book Appointment
                </Link>
                <Link href="/shop" className="btn-outline data-magnetic lg:inline-flex">
                  Browse Collections
                </Link>
                <Link href="/custom-design" className="btn-outline data-magnetic lg:inline-flex">
                  <Sparkles className="w-5 h-5 mr-2" />
                  Custom Design
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}

function StoreCard({ 
  store, 
  index, 
  isOpenNow 
}: { 
  store: any; 
  index: number; 
  isOpenNow: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { animate } = useAnimeScope();

  useEffect(() => {
    if (!cardRef.current) return;
    animate({
      targets: cardRef.current,
      translateY: [30, 0],
      opacity: [0, 1],
      duration: 500,
      easing: 'easeOutExpo',
      delay: index * 100,
    });
  }, [animate, index]);

  const currentDay = new Date().toLocaleDateString('en-US', { weekday: 'short', lowercase: true }).toLowerCase().slice(0, 3);
  const hours = store.openingHours[currentDay as keyof typeof store.openingHours];
  const isOpen = hours && !hours.closed;

  const formatHours = (hours: any) => {
    if (!hours || hours.closed) return 'Closed';
    return `${hours.open} - ${hours.close}`;
  };

  const formatAmenities = (amenities: string[]) => {
    return amenities.slice(0, 4).map(a => amenitiesMap[a]?.label || a).join(', ') + 
      (amenities.length > 4 ? ` +${amenities.length - 4} more` : '');
  };

  return (
    <article 
      ref={cardRef}
      className="card-hover-lift group relative"
      style={{ opacity: 0, transform: 'translateY(30px)' }}
    >
      <div className="flex lg:flex-row gap-6">
        {/* Image Gallery */}
        <div className="relative lg:w-64 flex-shrink-0">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
            <Image
              src={store.images[0] || 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800'}
              alt={store.name}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 1024px) 256px, 256px"
              priority
              placeholder="blur"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-onyx-900/80 via-transparent to-transparent" />
            
            {/* Badges */}
            <div className="absolute top-3 left-3 right-3 flex justify-between">
              <div className="flex gap-1">
                {store.isFlagship && (
                  <span className="badge badge-gold text-xs px-2 py-1">Flagship</span>
                )}
                <span className={cn(
                  'badge text-xs px-2 py-1',
                  isOpenNow ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                )}>
                  {isOpenNow ? 'Open Now' : 'Closed'}
                </span>
              </div>
              <div className="flex gap-1">
                {store.isFlagship && (
                  <span className="badge badge-gold text-xs">Flagship</span>
                )}
              </div>
            </div>
          </div>

          {/* Image Indicators */}
          {store.images.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1">
              {store.images.map((_, i) => (
                <span 
                  key={i} 
                  className={cn(
                    'w-2 h-2 rounded-full transition-colors',
                    i === 0 ? 'bg-primary' : 'bg-white/50'
                  )}
                />
              ))}
            </div>
          )}

          {/* Quick Actions */}
          <div className="absolute bottom-3 left-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button className="flex-1 btn-outline btn-sm data-magnetic flex items-center justify-center gap-1">
              <Navigation2 className="w-4 h-4" />
              <span className="hidden sm:inline">Directions</span>
            </button>
            <button className="btn-outline btn-sm data-magnetic flex items-center justify-center gap-1">
              <Phone className="w-4 h-4" />
              <span className="hidden sm:inline">Call</span>
            </button>
          </div>
        </div>

        {/* Store Details */}
        <div className="flex-1 min-w-0 p-6 lg:p-8">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                {store.isFlagship && (
                  <span className="badge badge-gold text-xs">Flagship Store</span>
                )}
                <span className="badge badge-outline text-xs">
                  {store.code}
                </span>
              </div>
              <Link href={`/stores/${store.id}`} className="block">
                <h3 className="font-display text-heading-lg lg:text-heading-xl text-foreground group-hover:text-primary transition-colors">
                  {store.name}
                </h3>
              </Link>
              <p className="text-body text-muted-foreground mt-1">{store.city}, {store.state}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={cn(
                'inline-flex items-center gap-1 px-3 py-1 rounded-full text-caption font-medium',
                isOpenNow ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
              )}>
                {isOpenNow ? (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse mr-1" />
                    Open Now
                  </>
                ) : (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1" />
                    Closed
                  </>
                )}
              </span>
              <span className="text-caption text-muted-foreground">
                {store.openingHours[new Date().toLocaleDateString('en-US', { weekday: 'short', lowercase: true }).slice(0,3)]?.closed 
                  ? 'Closed today' 
                  : `Closes at ${store.openingHours[new Date().toLocaleDateString('en-US', { weekday: 'short', lowercase: true }).slice(0,3)]?.close || 'N/A'}`
                }
              </span>
            </div>
          </div>

          {/* Address & Contact */}
          <div className="space-y-3 mb-6">
            <div className="flex items-center gap-3 text-body text-muted-foreground">
              <MapPin className="w-5 h-5 text-primary flex-shrink-0" />
              <address className="not-italic flex-1">
                <p>{store.addressLine1}</p>
                {store.addressLine2 && <p>{store.addressLine2}</p>}
                <p>{store.city}, {store.state} {store.postalCode}</p>
              </address>
            </div>
            <div className="flex items-center gap-3 text-body text-muted-foreground">
              <Phone className="w-5 h-5 text-primary flex-shrink-0" />
              <a href={`tel:${store.phone}`} className="hover:text-primary transition-colors">{store.phone}</a>
            </div>
            <div className="flex items-center gap-3 text-body text-muted-foreground">
              <Mail className="w-5 h-5 text-primary flex-shrink-0" />
              <a href={`mailto:${store.email}`} className="hover:text-primary transition-colors">{store.email}</a>
            </div>
          </div>

          {/* Hours */}
          <div className="mb-6">
            <h4 className="font-heading text-heading-sm mb-3">Opening Hours</h4>
            <div className="grid sm:grid-cols-2 gap-2 text-body-sm">
              {Object.entries(store.openingHours).map(([day, hours]) => (
                <div key={day} className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-muted/50">
                  <span className="font-medium text-foreground capitalize">{day}</span>
                  <span className={cn(
                    'font-medium',
                    hours.closed ? 'text-rose-500' : 'text-foreground'
                  )}>
                    {hours.closed ? 'Closed' : `${hours.open} - ${hours.close}`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Amenities */}
          <div className="mb-6">
            <h4 className="font-heading text-heading-sm mb-3">Amenities</h4>
            <div className="flex flex-wrap gap-2">
              {store.amenities.slice(0, 6).map((amenity) => {
                const info = amenitiesMap[amenity];
                return (
                  <span 
                    key={amenity} 
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted/50 border border-border text-caption text-muted-foreground"
                  >
                    {info?.icon && <span className="text-primary">{info.icon}</span>}
                    <span>{info?.label || amenity}</span>
                  </span>
                );
              })}
              {store.amenities.length > 6 && (
                <span className="px-3 py-1.5 rounded-full bg-primary/10 text-primary text-caption font-medium">
                  +{store.amenities.length - 6} more
                </span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3 pt-4 border-t border-border">
            <Link 
              href={`/stores/${store.id}`}
              className="btn-primary data-magnetic flex-1 sm:flex-none"
            >
              <MapPin className="w-5 h-5 mr-2" />
              View Details
            </Link>
            <Link 
              href={`https://maps.google.com/?q=${store.latitude},${store.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline data-magnetic flex-1 sm:flex-none"
            >
              <Navigation2 className="w-5 h-5 mr-2" />
              <span>Directions</span>
            </Link>
            <Link 
              href={`tel:${store.phone}`}
              className="btn-outline data-magnetic flex-1 sm:flex-none"
            >
              <Phone className="w-5 h-5 mr-2" />
              <span>Call</span>
            </Link>
          </div>
        </div>
      </article>
    );
  );
}

function StoreGrid({ 
  store, 
  index, 
  isOpenNow 
}: { 
  store: any; 
  index: number; 
  isOpenNow: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const { animate } = useAnimeScope();

  useMagnetic(cardRef, { strength: 0.05, range: 60 });

  useEffect(() => {
    if (!cardRef.current) return;
    animate({
      targets: cardRef.current,
      translateY: [30, 0],
      opacity: [0, 1],
      duration: 500,
      easing: 'easeOutExpo',
      delay: index * 100,
    });
  }, [animate, index]);

  return (
    <article 
      ref={cardRef}
      className="card-hover-lift group"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
        <Image
          src={store.images[0] || 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800'}
          alt={store.name}
          fill
          className={cn(
            'object-cover transition-transform duration-700',
            hovered && 'scale-105'
          )}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          placeholder="blur"
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-onyx-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="absolute bottom-4 left-4 right-4 p-4">
            <div className="flex items-center justify-between">
              <span className="badge badge-gold text-xs">View Details</span>
              <Navigation2 className="w-5 h-5 text-primary" />
            </div>
          </div>
        </div>

        {/* Badges */}
        <div className="absolute top-3 left-3 right-3 flex justify-between">
          <div className="flex gap-1">
            {store.isFlagship && (
              <span className="badge badge-gold text-xs">Flagship</span>
            )}
            <span className={cn(
              'badge text-xs px-2 py-1',
              isOpenNow ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
            )}>
              {isOpenNow ? 'Open Now' : 'Closed'}
            </span>
          </div>
        </div>

        {/* Image Indicators */}
        {store.images.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1">
            {store.images.map((_, i) => (
              <span 
                key={i} 
                className={cn(
                  'w-2 h-2 rounded-full transition-colors',
                  i === 0 ? 'bg-primary' : 'bg-white/50'
                )}
              />
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 lg:p-6 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            {store.isFlagship && (
              <span className="badge badge-gold text-xs mb-2">Flagship Store</span>
            )}
            <Link href={`/stores/${store.id}`} className="block">
              <h3 className="font-display text-heading-lg text-foreground group-hover:text-primary transition-colors">
                {store.name}
              </h3>
            </Link>
            <p className="text-body text-muted-foreground">{store.city}, {store.state}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={cn(
              'inline-flex items-center gap-1 px-3 py-1 rounded-full text-caption font-medium',
              isOpenNow ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
            )}>
              {isOpenNow ? 'Open Now' : 'Closed'}
            </span>
          </div>
        </div>

        {/* Address */}
        <address className="text-body text-muted-foreground not-italic space-y-1">
          <p>{store.addressLine1}</p>
          {store.addressLine2 && <p>{store.addressLine2}</p>}
          <p>{store.city}, {store.state} {store.postalCode}</p>
        </address>

        {/* Contact & Hours */}
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="flex items-center gap-2 text-body-sm text-muted-foreground">
            <Phone className="w-4 h-4 text-primary flex-shrink-0" />
            <a href={`tel:${store.phone}`} className="hover:text-primary transition-colors">{store.phone}</a>
          </div>
          <div className="flex items-center gap-2 text-body-sm text-muted-foreground">
            <Mail className="w-4 h-4 text-primary flex-shrink-0" />
            <a href={`mailto:${store.email}`} className="hover:text-primary transition-colors">{store.email}</a>
          </div>
        </div>

        {/* Hours Today */}
        <div className="pt-4 border-t border-border">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium text-foreground">Today's Hours</span>
            <span className={cn(
              'inline-flex items-center gap-1 px-2 py-1 rounded-full text-caption font-medium',
              isOpenNow ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
            )}>
              {isOpenNow ? 'Open Now' : 'Closed'}
            </span>
          </div>
          <div className="flex items-center justify-between text-body-sm">
            <span className="text-muted-foreground capitalize">{new Date().toLocaleDateString('en-US', { weekday: 'long' })}</span>
            <span className="font-medium text-foreground">
              {(() => {
                const day = new Date().toLocaleDateString('en-US', { weekday: 'short', lowercase: true }).slice(0,3);
                const hours = store.openingHours[day as keyof typeof store.openingHours];
                return hours?.closed ? 'Closed' : `${hours.open} - ${hours.close}`;
              })()}
            </span>
          </div>
        </div>

        {/* Amenities */}
        <div className="pt-4 border-t border-border">
          <h4 className="font-heading text-heading-sm mb-3">Amenities</h4>
          <div className="flex flex-wrap gap-2">
            {store.amenities.slice(0, 5).map((amenity) => {
              const info = amenitiesMap[amenity];
              return (
                <span 
                  key={amenity} 
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-muted/50 border border-border text-caption text-muted-foreground"
                >
                  {info?.icon && <span className="text-primary">{info.icon}</span>}
                  <span>{info?.label || amenity}</span>
                </span>
              );
            })}
            {store.amenities.length > 5 && (
              <span className="px-2.5 py-1.5 rounded-full bg-primary/10 text-primary text-caption font-medium">
                +{store.amenities.length - 5} more
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-4 border-t border-border">
          <Link 
            href={`/stores/${store.id}`}
            className="btn-primary flex-1 sm:flex-none data-magnetic"
          >
            <MapPin className="w-4 h-4 mr-2" />
            View Details
          </Link>
          <a 
            href={`https://maps.google.com/?q=${store.latitude},${store.longitude}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline flex-1 sm:flex-none data-magnetic"
          >
            <Navigation2 className="w-4 h-4 mr-2" />
            Directions
          </a>
          <a 
            href={`tel:${store.phone}`}
            className="btn-outline flex-1 sm:flex-none data-magnetic"
          >
            <Phone className="w-4 h-4 mr-2" />
            Call
          </a>
        </div>
      </article>
    );
  );
}

export default StoresPage;