'use client';

import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { useState } from 'react';
import { Plus, Search, ChevronLeft, ChevronRight, Edit, Trash2, Eye, Image as ImageIcon, ArrowUp, ArrowDown } from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';

const mockBanners = [
  { id: '1', title: 'Royal Heritage Collection', subtitle: 'Inspired by the grandeur of Indian royalty', image: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=1920', mobileImage: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800', link: '/collections/royal-heritage', linkText: 'Explore Collection', position: 1, isActive: true, startDate: '2024-01-01', endDate: null, metadata: { animation: 'ken-burns', overlay: 'dark' } },
  { id: '2', title: 'Celestial Diamonds', subtitle: 'Hand-selected for exceptional brilliance', image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1920', mobileImage: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800', link: '/collections/celestial-diamonds', linkText: 'View Diamonds', position: 2, isActive: true, startDate: '2024-01-01', endDate: null, metadata: { animation: 'parallax', overlay: 'light' } },
  { id: '3', title: 'Bridal Splendor', subtitle: 'Heirloom pieces for your special day', image: 'https://images.unsplash.com/photo-1603974719598-c0e4b08b4a7e?w=1920', mobileImage: 'https://images.unsplash.com/photo-1603974719598-c0e4b08b4a7e?w=800', link: '/collections/bridal-splendor', linkText: 'Shop Bridal', position: 3, isActive: true, startDate: '2024-10-01', endDate: '2025-03-31', metadata: { animation: 'fade', overlay: 'rose' } },
];

export default function AdminBanners() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [editingBanner, setEditingBanner] = useState<typeof mockBanners[0] | null>(null);
  const { animate } = useAnimeScope();

  const itemsPerPage = 10;
  const filteredBanners = mockBanners.filter(b => {
    const matchesSearch = b.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || (statusFilter === 'active' && b.isActive) || (statusFilter === 'inactive' && !b.isActive);
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(mockBanners.length / 10);
  const currentBanners = mockBanners.slice((currentPage - 1) * 10, currentPage * 10);

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8" data-admin-section>
          <div>
            <h1 className="font-display text-display-sm text-foreground">Banners</h1>
            <p className="text-body text-muted-foreground">Manage homepage banners and promotional sections</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              <input
                type="search"
                placeholder="Search banners..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-base pl-12 pr-4 w-64"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="input-base w-auto"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <button className="btn-gold data-magnetic data-gold-shimmer">
              <Plus className="w-5 h-5 mr-2" />
              Create Banner
            </button>
          </div>
        </div>

        <div className="card-base overflow-hidden" data-admin-section>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left p-4 font-medium text-muted-foreground">Preview</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Title</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Link</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Position</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Dates</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentBanners.map((banner) => (
                  <tr key={banner.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="p-4">
                      <div className="w-24 h-12 rounded-lg overflow-hidden bg-muted relative">
                        <Image
                          src={banner.image}
                          alt={banner.title}
                          fill
                          className="object-cover"
                          sizes="96px"
                        />
                      </div>
                    </td>
                    <td className="p-4">
                      <Link href={`/admin/banners/${banner.id}`} className="font-medium text-foreground hover:text-primary transition-colors block">
                        {banner.title}
                      </Link>
                      <p className="text-body-sm text-muted-foreground truncate max-w-[200px]">{banner.subtitle}</p>
                    </td>
                    <td className="p-4 text-body-sm text-muted-foreground truncate max-w-[200px]">{banner.link}</td>
                    <td className="p-4 font-medium text-foreground">#{banner.position}</td>
                    <td className="p-4 text-body-sm text-muted-foreground">
                      {banner.startDate && new Date(banner.startDate).toLocaleDateString('en-IN')} - 
                      {banner.endDate ? new Date(banner.endDate).toLocaleDateString('en-IN') : 'No end date'}
                    </td>
                    <td className="p-4">
                      <span className={cn(
                        'inline-flex items-center gap-1 px-3 py-1 rounded-full text-caption font-medium',
                        banner.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      )}>
                        {banner.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => { /* move up */ }}
                          className="p-2 rounded-lg hover:bg-accent transition-colors"
                          aria-label="Move up"
                        >
                          <ArrowUp className="w-5 h-5 text-muted-foreground hover:text-foreground" />
                        </button>
                        <button
                          onClick={() => { /* move down */ }}
                          className="p-2 rounded-lg hover:bg-accent transition-colors"
                          aria-label="Move down"
                        >
                          <ArrowDown className="w-5 h-5 text-muted-foreground hover:text-foreground" />
                        </button>
                        <button
                          onClick={() => { /* edit */ }}
                          className="p-2 rounded-lg hover:bg-accent transition-colors"
                          aria-label="Edit"
                        >
                          <Edit className="w-5 h-5 text-muted-foreground hover:text-foreground" />
                        </button>
                        <button
                          className="p-2 rounded-lg hover:bg-rose-50 text-rose-500 hover:bg-rose-100 transition-colors"
                          aria-label="Delete"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-6">
            <p className="text-body-sm text-muted-foreground">
              Showing {(currentPage - 1) * 10 + 1} to {Math.min(currentPage * 10, mockBanners.length)} of {mockBanners.length} banners
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="btn-ghost btn-icon p-2 disabled:opacity-30"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={cn(
                      'w-10 h-10 rounded-lg text-body-sm font-medium transition-colors',
                      currentPage === page ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'
                    )}
                  >
                    {page}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage >= totalPages}
                className="btn-ghost btn-icon p-2 disabled:opacity-30"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default AdminBanners;