'use client';

import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { useState } from 'react';
import { Plus, Search, ChevronLeft, ChevronRight, Edit, Trash2, Eye, MoreVertical, ArrowUpDown } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';

const mockCategories = [
  { id: '1', name: 'Bridal Jewellery', slug: 'bridal', parentId: null, level: 0, productCount: 45, isActive: true, sortOrder: 1, children: [
    { id: '2', name: 'Necklaces & Sets', slug: 'necklaces-sets', parentId: '1', level: 1, productCount: 12, isActive: true, sortOrder: 1 },
    { id: '3', name: 'Earrings & Jhumkas', slug: 'earrings-jhumkas', parentId: '1', level: 1, productCount: 18, isActive: true, sortOrder: 2 },
    { id: '4', name: 'Maang Tikka & Matha Patti', slug: 'maang-tikka', parentId: '1', level: 1, productCount: 8, isActive: true, sortOrder: 3 },
  ]},
  { id: '5', name: 'Diamond Jewellery', slug: 'diamond', parentId: null, level: 0, productCount: 38, isActive: true, sortOrder: 2, children: [
    { id: '6', name: 'Diamond Rings', slug: 'diamond-rings', parentId: '5', level: 1, productCount: 15, isActive: true, sortOrder: 1 },
    { id: '7', name: 'Diamond Necklaces', slug: 'diamond-necklaces', parentId: '5', level: 1, productCount: 8, isActive: true, sortOrder: 2 },
    { id: '8', name: 'Diamond Earrings', slug: 'diamond-earrings', parentId: '5', level: 1, productCount: 12, isActive: true, sortOrder: 3 },
  ]},
  { id: '9', name: 'Gold Jewellery', slug: 'gold', parentId: null, level: 0, productCount: 52, isActive: true, sortOrder: 3, children: [
    { id: '10', name: 'Gold Chains', slug: 'gold-chains', parentId: '9', level: 1, productCount: 12, isActive: true, sortOrder: 1 },
    { id: '11', name: 'Gold Bangles', slug: 'gold-bangles', parentId: '9', level: 1, productCount: 15, isActive: true, sortOrder: 2 },
    { id: '12', name: 'Gold Rings', slug: 'gold-rings', parentId: '9', level: 1, productCount: 10, isActive: true, sortOrder: 3 },
  ]},
  { id: '13', name: 'Silver Jewellery', slug: 'silver', parentId: null, level: 0, productCount: 31, isActive: true, sortOrder: 4 },
  { id: '14', name: 'Gemstone Jewellery', slug: 'gemstone', parentId: null, level: 0, productCount: 27, isActive: true, sortOrder: 5 },
  { id: '15', name: "Men's Jewellery", slug: 'mens', parentId: null, level: 0, productCount: 18, isActive: true, sortOrder: 6 },
  { id: '16', name: 'Kids Jewellery', slug: 'kids', parentId: null, level: 0, productCount: 15, isActive: true, sortOrder: 7 },
  { id: '17', name: 'Gifting', slug: 'gifting', parentId: null, level: 0, productCount: 22, isActive: true, sortOrder: 8 },
];

export default function AdminCategories() {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});
  const [sortBy, setSortBy] = useState<'sortOrder' | 'name' | 'productCount'>('sortOrder');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [editingCategory, setEditingCategory] = useState<typeof mockCategories[0] | null>(null);
  const { animate } = useAnimeScope();

  const toggleExpand = (id: string) => {
    setExpandedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const sortedCategories = [...mockCategories].sort((a, b) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];
    if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const renderCategoryTree = (categories: typeof mockCategories, depth = 0) => (
    <tbody>
      {categories.map((category) => (
        <tr key={category.id} className="border-b border-border hover:bg-muted/50 transition-colors">
          <td className="p-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleExpand(category.id)}
                className="p-1 rounded hover:bg-accent transition-colors"
                aria-label={expandedItems[category.id] ? 'Collapse' : 'Expand'}
              >
                <ChevronRight className={cn('w-4 h-4 text-muted-foreground transition-transform', expandedItems[category.id] && 'rotate-90')} />
              </button>
              <span className="font-medium text-foreground">{'  '.repeat(category.level * 2)}{category.name}</span>
              <span className="text-caption text-muted-foreground ml-2">({category.productCount} products)</span>
            </div>
          </td>
          <td className="p-4 text-body-sm text-muted-foreground">{category.slug}</td>
          <td className="p-4 text-body-sm text-muted-foreground">{category.productCount}</td>
          <td className="p-4">
            <span className={cn(
              'inline-flex items-center gap-1 px-3 py-1 rounded-full text-caption font-medium',
              category.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
            )}>
              {category.isActive ? 'Active' : 'Inactive'}
            </span>
          </td>
          <td className="p-4 text-body-sm text-muted-foreground">{category.sortOrder}</td>
          <td className="p-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleExpand(category.id)}
                className="p-1.5 rounded hover:bg-accent transition-colors"
                aria-label={expandedItems[category.id] ? 'Collapse' : 'Expand'}
              >
                <ChevronRight className={cn('w-4 h-4 text-muted-foreground transition-transform', expandedItems[category.id] && 'rotate-90')} />
              </button>
              <button
                onClick={() => setEditingCategory(category)}
                className="p-1.5 rounded hover:bg-accent transition-colors"
                aria-label="Edit"
              >
                <Edit className="w-4 h-4 text-muted-foreground hover:text-foreground" />
              </button>
              <button
                className="p-1.5 rounded hover:bg-rose-50 text-rose-500 hover:text-rose-700 transition-colors"
                aria-label="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </td>
        </tr>
        {expandedItems[category.id] && category.children && (
          <tr>
            <td colSpan={7} className="p-0">
              <table className="w-full">
                <tbody>
                  {renderCategoryTree(category.children, 1)}
                </tbody>
              </table>
            </tr>
        )}
      ))}
    </tbody>
  );

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8" data-admin-section>
          <div>
            <h1 className="font-display text-display-sm text-foreground">Categories</h1>
            <p className="text-body text-muted-foreground">Manage product categories and hierarchy</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              <input
                type="search"
                placeholder="Search categories..."
                className="input-base pl-12 pr-4 w-64"
              />
            </div>
            <button className="btn-gold data-magnetic data-gold-shimmer">
              <Plus className="w-5 h-5 mr-2" />
              Add Category
            </button>
          </div>
        </div>

        <div className="card-base overflow-hidden" data-admin-section>
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left p-4 font-medium text-muted-foreground cursor-pointer hover:text-foreground" onClick={() => handleSort('name')}>
                  Name <ChevronUp className="w-4 h-4 inline ml-1" />
                </th>
                <th className="text-left p-4 font-medium text-muted-foreground cursor-pointer hover:text-foreground" onClick={() => handleSort('slug')}>
                  Slug <ChevronUp className="w-4 h-4 inline ml-1" />
                </th>
                <th className="text-left p-4 font-medium text-muted-foreground cursor-pointer hover:text-foreground" onClick={() => handleSort('productCount')}>
                  Products <ChevronUp className="w-4 h-4 inline ml-1" />
                </th>
                <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                <th className="text-left p-4 font-medium text-muted-foreground cursor-pointer hover:text-foreground" onClick={() => handleSort('sortOrder')}>
                  Sort Order <ChevronUp className="w-4 h-4 inline ml-1" />
                </th>
                <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {renderCategoryTree(mockCategories)}
            </tbody>
          </table>
        </div>

        {/* Add/Edit Modal */}
        {editingCategory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-onyx-900/80 backdrop-blur-sm" role="dialog" aria-modal="true">
            <div className="bg-background rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-elevation-5 animate-scale-in">
              <div className="sticky top-0 flex items-center justify-between p-4 border-b border-border bg-background/95 backdrop-blur-sm z-10">
                <h2 className="font-heading text-heading-md">{editingCategory.id ? 'Edit Category' : 'Add Category'}</h2>
                <button onClick={() => setEditingCategory(null)} className="p-2 rounded-lg hover:bg-accent transition-colors" aria-label="Close">
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>
              <form className="p-6 space-y-6" onSubmit={(e) => { e.preventDefault(); setEditingCategory(null); }}>
                <div>
                  <Label htmlFor="name" className="label-base">Name *</Label>
                  <Input id="name" defaultValue={editingCategory.name} className="input-base" required />
                </div>
                <div>
                  <Label htmlFor="slug" className="label-base">Slug *</Label>
                  <Input id="slug" defaultValue={editingCategory.slug} className="input-base" required />
                </div>
                <div>
                  <Label htmlFor="parentId" className="label-base">Parent Category</Label>
                  <Select defaultValue={editingCategory.parentId || ''} onValueChange={(v) => {}}>
                    <SelectTrigger className="input-base">
                      <SelectValue placeholder="Select parent (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">None (Top Level)</SelectItem>
                      {mockCategories.map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="sortOrder" className="label-base">Sort Order</Label>
                    <Input id="sortOrder" type="number" defaultValue={editingCategory.sortOrder} className="input-base" />
                  </div>
                  <div>
                    <Label htmlFor="isActive" className="label-base">Status</Label>
                    <Select defaultValue={editingCategory.isActive ? 'true' : 'false'} onValueChange={(v) => {}}>
                      <SelectTrigger className="input-base w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">Active</SelectItem>
                        <SelectItem value="false">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-border">
                  <button type="button" onClick={() => setEditingCategory(null)} className="btn-outline">Cancel</button>
                  <button type="submit" className="btn-primary">Save</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default AdminCategories;