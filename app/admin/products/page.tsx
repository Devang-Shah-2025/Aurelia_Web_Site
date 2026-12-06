'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Plus, Search, Filter, ChevronLeft, ChevronRight, 
  MoreVertical, Edit, Trash2, Eye, Check, X,
  Filter as FilterIcon, Loader2
} from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { ProductForm } from '@/components/admin/ProductForm';

interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  compareAtPrice?: number;
  images: Array<{ url: string; alt: string }>;
  category: { name: string; slug: string };
  metal: string;
  purity: string;
  isActive: boolean;
  isFeatured: boolean;
  isNew: boolean;
  isBestseller: boolean;
  stockQty: number;
  createdAt: string;
}

const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Celestial Solitaire Ring',
    slug: 'celestial-solitaire-ring',
    sku: 'DIA-RNG-001',
    price: 850000,
    compareAtPrice: 925000,
    images: [{ url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800', alt: 'Celestial Solitaire Ring' }],
    category: { name: 'Diamond Rings', slug: 'diamond-rings' },
    metal: 'PLATINUM',
    purity: '950',
    isActive: true,
    isFeatured: true,
    isNew: true,
    isBestseller: true,
    stockQty: 2,
    createdAt: '2024-01-15',
  },
  {
    id: '2',
    name: 'Halo Diamond Pendant',
    slug: 'halo-diamond-pendant',
    sku: 'DIA-PEN-001',
    price: 185000,
    compareAtPrice: 210000,
    images: [{ url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800', alt: 'Halo Diamond Pendant' }],
    category: { name: 'Diamond Pendants', slug: 'diamond-pendants' },
    metal: 'WHITE_GOLD',
    purity: '18K',
    isActive: true,
    isFeatured: true,
    isNew: true,
    isBestseller: false,
    stockQty: 5,
    createdAt: '2024-01-10',
  },
  {
    id: '3',
    name: 'Diamond Tennis Bracelet',
    slug: 'diamond-tennis-bracelet',
    sku: 'DIA-BRC-001',
    price: 425000,
    compareAtPrice: 475000,
    images: [{ url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800', alt: 'Diamond Tennis Bracelet' }],
    category: { name: 'Diamond Bracelets', slug: 'diamond-bracelets' },
    metal: 'WHITE_GOLD',
    purity: '18K',
    isActive: true,
    isFeatured: false,
    isNew: false,
    isBestseller: true,
    stockQty: 3,
    createdAt: '2024-01-05',
  },
  {
    id: '4',
    name: 'Heritage Temple Necklace',
    slug: 'heritage-temple-necklace',
    sku: 'GLD-NEC-001',
    price: 195000,
    compareAtPrice: 220000,
    images: [{ url: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800', alt: 'Heritage Temple Necklace' }],
    category: { name: 'Temple Jewellery', slug: 'temple-jewellery' },
    metal: 'YELLOW_GOLD',
    purity: '22K',
    isActive: true,
    isFeatured: true,
    isNew: true,
    isBestseller: false,
    stockQty: 3,
    createdAt: '2024-01-08',
  },
];

export default function AdminProducts() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<typeof mockProducts[0] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const productsRef = useRef<HTMLDivElement>(null);
  const { animate } = useAnimeScope();

  const productsPerPage = 10;
  const filteredProducts = mockProducts.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && p.isActive) || 
      (statusFilter === 'inactive' && !p.isActive);
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredProducts.length / 10);
  const currentProducts = filteredProducts.slice((currentPage - 1) * 10, currentPage * 10);

  const handleEdit = (product: typeof mockProducts[0]) => {
    setEditingProduct(product);
    // In real app, would open modal or navigate to edit page
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    // In real app, would call API
  };

  const handleCreateNew = () => {
    setEditingProduct(null);
  };

  const handleSubmit = async (data: any) => {
    // In real app, would call API
    console.log('Saving product:', data);
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8" data-admin-section>
          <div>
            <h1 className="font-display text-display-sm text-foreground">Products</h1>
            <p className="text-body text-muted-foreground">Manage your product catalog</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              <input
                type="search"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-base pl-12 pr-4 w-64"
                placeholder="Search products..."
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="input-base w-auto hidden sm:block"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <Link
              href="/admin/products/new"
              className="btn-gold data-magnetic data-gold-shimmer hidden sm:inline-flex"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Product
            </Link>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 mb-6" data-admin-section>
          <div className="relative">
            <FilterIcon className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="input-base pl-10 w-48"
            >
              <option value="">All Categories</option>
              <option value="bridal">Bridal Jewellery</option>
              <option value="diamond">Diamond Jewellery</option>
              <option value="gold">Gold Jewellery</option>
              <option value="silver">Silver Jewellery</option>
              <option value="gemstone">Gemstone Jewellery</option>
              <option value="mens">Men's Jewellery</option>
              <option value="kids">Kids Jewellery</option>
              <option value="gifting">Gifting</option>
            </select>
          </div>
        </div>

        {/* Products Table */}
        <div className="card-base overflow-hidden" data-admin-section>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left p-4 font-medium text-muted-foreground">Product</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">SKU</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Category</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Price</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Stock</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Featured</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentProducts.map((product) => (
                  <tr key={product.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="p-4">
                      <Link href={`/admin/products/${product.id}`} className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted">
                          <Image
                            src={product.images[0]?.url}
                            alt={product.name}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        </div>
                        <div>
                          <p className="font-medium text-foreground truncate max-w-[200px]">{product.name}</p>
                          <p className="text-caption text-muted-foreground">{product.category.name}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="p-4 text-body-sm text-muted-foreground font-mono">{product.sku}</td>
                    <td className="p-4">
                      <Link href={`/admin/categories/${product.category.slug}`} className="text-body-sm text-muted-foreground hover:text-primary">
                        {product.category.name}
                      </Link>
                    </td>
                    <td className="p-4 font-medium text-foreground">{formatPrice(product.price)}</td>
                    <td className="p-4">
                      <span className={cn(
                        'inline-flex items-center gap-1 px-2 py-1 rounded text-caption font-medium',
                        product.stockQty > 10 ? 'bg-emerald-50 text-emerald-700' :
                        product.stockQty > 0 ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
                      )}>
                        {product.stockQty > 0 ? `${product.stockQty} in stock` : 'Out of stock'}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={cn(
                        'inline-flex items-center gap-1 px-3 py-1 rounded-full text-caption font-medium',
                        product.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      )}>
                        {product.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={cn(
                        'inline-flex items-center gap-1 px-3 py-1 rounded-full text-caption font-medium',
                        product.isFeatured ? 'bg-primary-50 text-primary-700' : 'bg-muted text-muted-foreground'
                      )}>
                        {product.isFeatured ? 'Featured' : 'Normal'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => { /* edit */ }}
                          className="p-2 rounded-lg hover:bg-accent transition-colors"
                          aria-label="Edit"
                        >
                          <svg className="w-5 h-5 text-muted-foreground hover:text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5.586"/></svg>
                        </button>
                        <button
                          onClick={() => { /* delete */ }}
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
              Showing {(currentPage - 1) * 10 + 1} to {Math.min(currentPage * 10, mockProducts.length)} of {mockProducts.length} products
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

export default AdminProducts;