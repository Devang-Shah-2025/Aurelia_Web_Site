'use client';

import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { useState, useEffect } from 'react';
import { Plus, Search, ChevronLeft, ChevronRight, Edit, Trash2, Eye, Download, Calendar, Clock, ArrowUpRight, ArrowDownRight, DollarSign } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';

const mockGoldRates = [
  { id: '1', date: '2024-01-15', metal: 'GOLD_24K', purity: '999', buyPrice: 6350, sellPrice: 6477, source: 'API_IBJA', change24h: 25, changePercent: 0.39 },
  { id: '2', date: '2024-01-15', metal: 'GOLD_22K', purity: '916', buyPrice: 5820, sellPrice: 5936, source: 'API_IBJA', change24h: 23, changePercent: 0.39 },
  { id: '3', date: '2024-01-15', metal: 'GOLD_18K', purity: '750', buyPrice: 4760, sellPrice: 4855, source: 'API_IBJA', change24h: 19, changePercent: 0.40 },
  { id: '4', date: '2024-01-15', metal: 'GOLD_14K', purity: '585', buyPrice: 3710, sellPrice: 3784, source: 'API_IBJA', change24h: 15, changePercent: 0.40 },
  { id: '5', date: '2024-01-15', metal: 'SILVER', purity: '999', buyPrice: 78.50, sellPrice: 80.85, source: 'API_IBJA', change24h: -0.50, changePercent: -0.62 },
  { id: '6', date: '2024-01-14', metal: 'GOLD_24K', purity: '999', buyPrice: 6325, sellPrice: 6451, source: 'API_IBJA', change24h: -15, changePercent: -0.24 },
  { id: '7', date: '2024-01-14', metal: 'GOLD_22K', purity: '916', buyPrice: 5802, sellPrice: 5918, source: 'API_IBJA', change24h: -13, changePercent: -0.22 },
  { id: '8', date: '2024-01-14', metal: 'GOLD_18K', purity: '750', buyPrice: 4745, sellPrice: 4840, source: 'API_IBJA', change24h: -11, changePercent: -0.23 },
  { id: '9', date: '2024-01-14', metal: 'GOLD_14K', purity: '585', buyPrice: 3695, sellPrice: 3769, source: 'API_IBJA', change24h: -9, changePercent: -0.24 },
  { id: '10', date: '2024-01-14', metal: 'SILVER', purity: '999', buyPrice: 79.00, sellPrice: 81.35, source: 'API_IBJA', change24h: 0.30, changePercent: 0.38 },
];

export default function AdminGoldRates() {
  const [searchQuery, setSearchQuery] = useState('');
  const [metalFilter, setMetalFilter] = useState<string>('all');
  const [purityFilter, setPurityFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [editingRate, setEditingRate] = useState<typeof mockGoldRates[0] | null>(null);
  const [showForm, setShowForm] = useState(false);
  const { animate } = useAnimeScope();

  const metals = ['all', 'GOLD_24K', 'GOLD_22K', 'GOLD_18K', 'GOLD_14K', 'SILVER', 'PLATINUM'];
  const purities = ['all', '999', '916', '750', '585', '925', '950'];
  const sources = ['all', 'API_IBJA', 'API_BULLION', 'API_MCX', 'API_LBMA', 'MANUAL'];

  const filteredRates = mockGoldRates.filter(r => {
    const matchesSearch = r.metal.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          r.purity.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMetal = metalFilter === 'all' || r.metal === metalFilter;
    const matchesPurity = purityFilter === 'all' || r.purity === purityFilter;
    const matchesSource = sourceFilter === 'all' || r.source === sourceFilter;
    return matchesSearch && matchesMetal && matchesPurity && matchesSource;
  });

  const totalPages = Math.ceil(mockGoldRates.length / 10);
  const currentRates = mockGoldRates.slice((currentPage - 1) * 10, currentPage * 10);

  const getChangeColor = (change: number) => {
    if (change > 0) return 'text-emerald-600';
    if (change < 0) return 'text-rose-600';
    return 'text-muted-foreground';
  };

  const getChangeIcon = (change: number) => {
    if (change > 0) return <ArrowUpRight className="w-4 h-4 text-emerald-600" />;
    if (change < 0) return <ArrowDownRight className="w-4 h-4 text-rose-600" />;
    return <span className="w-4 h-4 text-muted-foreground">—</span>;
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8" data-admin-section>
          <div>
            <h1 className="font-display text-display-sm text-foreground">Gold & Silver Rates</h1>
            <p className="text-body text-muted-foreground">Manage daily gold and silver rates</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              <input
                type="search"
                placeholder="Search rates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-base pl-12 pr-4 w-64"
              />
            </div>
            <select
              value={metalFilter}
              onChange={(e) => setMetalFilter(e.target.value)}
              className="input-base w-auto"
            >
              <option value="all">All Metals</option>
              <option value="GOLD_24K">Gold 24K</option>
              <option value="GOLD_22K">Gold 22K</option>
              <option value="GOLD_18K">Gold 18K</option>
              <option value="GOLD_14K">Gold 14K</option>
              <option value="SILVER">Silver</option>
              <option value="PLATINUM">Platinum</option>
            </select>
            <select
              value={purityFilter}
              onChange={(e) => setPurityFilter(e.target.value)}
              className="input-base w-auto"
            >
              <option value="all">All Purities</option>
              <option value="999">999</option>
              <option value="916">916</option>
              <option value="750">750</option>
              <option value="585">585</option>
              <option value="925">925</option>
              <option value="950">950</option>
            </select>
            <button className="btn-gold data-magnetic data-gold-shimmer">
              <Plus className="w-5 h-5 mr-2" />
              Add Rate
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 mb-6" data-admin-section>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Calendar className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="date"
                className="input-base pl-10 w-40"
                value={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              />
              <span className="px-2 text-muted-foreground">to</span>
              <input
                type="date"
                className="input-base w-40 pl-8"
                value={dateRange.end}
                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              />
            </div>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="input-base w-auto"
            >
              <option value="all">All Sources</option>
              <option value="API_IBJA">IBJA</option>
              <option value="API_BULLION">Bullion</option>
              <option value="API_MCX">MCX</option>
              <option value="API_LBMA">LBMA</option>
              <option value="MANUAL">Manual</option>
            </select>
            <button className="btn-outline data-magnetic flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export
            </button>
            <button className="btn-outline data-magnetic flex items-center gap-2">
              <Printer className="w-4 h-4" />
              Print
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8" data-admin-section>
          <StatCard title="Gold 24K (999)" value="₹6,350/g" change="+0.39%" changeType="up" icon={<DollarSign className="w-6 h-6" />} color="#C9A24B" />
          <StatCard title="Gold 22K (916)" value="₹5,820/g" change="+0.39%" changeType="up" icon={<DollarSign className="w-6 h-6" />} color="#C9A24B" />
          <StatCard title="Gold 18K (750)" value="₹4,760/g" change="+0.30%" changeType="up" icon={<DollarSign className="w-6 h-6" />} color="#B76E79" />
          <StatCard title="Silver (999)" value="₹78.50/g" change="-0.62%" changeType="down" icon={<DollarSign className="w-6 h-6" />} color="#0F3D2E" />
        </div>

        <div className="card-base overflow-hidden" data-admin-section>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Metal</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Purity</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Buy Price</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Sell Price</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Source</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">24h Change</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">24h %</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentRates.map((rate) => (
                  <tr key={rate.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="p-4 font-mono text-body-sm">{formatDate(rate.date)}</td>
                    <td className="p-4">
                      <span className={cn(
                        'inline-flex items-center gap-1 px-2 py-1 rounded text-caption font-medium',
                        rate.metal.startsWith('GOLD') ? 'bg-amber-50 text-amber-800' :
                        rate.metal === 'SILVER' ? 'bg-gray-100 text-gray-700' :
                        'bg-gray-100 text-gray-700'
                      )}>
                        {rate.metal}
                      </span>
                    </td>
                    <td className="p-4 text-body-sm font-mono">{rate.purity}</td>
                    <td className="p-4 text-right font-mono">{formatPrice(rate.buyPrice)}</td>
                    <td className="p-4 text-right font-mono">{formatPrice(rate.sellPrice)}</td>
                    <td className="p-4">
                      <span className={cn(
                        'inline-flex items-center gap-1 px-2 py-1 rounded text-caption font-medium',
                        rate.source === 'API_IBJA' && 'bg-primary-50 text-primary-700',
                        rate.source === 'API_BULLION' && 'bg-emerald-50 text-emerald-700',
                        rate.source === 'API_MCX' && 'bg-blue-50 text-blue-700',
                        rate.source === 'API_LBMA' && 'bg-amber-50 text-amber-800',
                        'bg-muted text-muted-foreground'
                      )}>
                        {rate.source}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <span className={cn('font-mono font-medium', getChangeColor(rate.change24h))}>
                        {getChangeIcon(rate.change24h)} {rate.change24h >= 0 ? '+' : ''}{formatPrice(rate.change24h)}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <span className={cn('font-mono font-medium', getChangeColor(rate.changePercent))}>
                        {rate.changePercent >= 0 ? '+' : ''}{rate.changePercent.toFixed(2)}%
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="p-2 rounded-lg hover:bg-accent transition-colors" aria-label="Edit">
                          <Edit className="w-5 h-5 text-muted-foreground hover:text-foreground" />
                        </button>
                        <button className="p-2 rounded-lg hover:bg-rose-50 text-rose-500 hover:bg-rose-100 transition-colors" aria-label="Delete">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between mt-6">
            <p className="text-body-sm text-muted-foreground">
              Showing {(currentPage - 1) * 10 + 1} to {Math.min(currentPage * 10, mockGoldRates.length)} of {mockGoldRates.length} rates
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

export default AdminGoldRates;