'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  Calendar, Clock, MapPin, User, ChevronLeft, ChevronRight, 
  Plus, Search, Filter, ChevronDown, ChevronUp, MoreVertical, 
  Edit, Trash2, Eye, CheckCircle, X, Loader2, XCircle, AlertCircle,
  AlertTriangle, Clock as ClockIcon
} from 'lucide-react';
import { cn, formatDate, formatPrice } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';
import { Layout } from '@/components/layout/AccountLayout';
import { useAppointmentStore } from '@/store';

const appointmentTypes = [
  { id: 'CONSULTATION', label: 'Jewellery Consultation', duration: 60, description: 'General jewellery advice and recommendations', requiresDeposit: false },
  { id: 'DESIGN', label: 'Custom Design Session', duration: 90, description: 'Bespoke jewellery design consultation', requiresDeposit: true, depositAmount: 5000 },
  { id: 'REPAIR', label: 'Repair Assessment', duration: 30, description: 'Jewellery repair evaluation and quote', requiresDeposit: false },
  { id: 'GOLD_TESTING', label: 'Gold Purity Testing', duration: 30, description: 'Certified gold purity verification', requiresDeposit: false },
  { id: 'APPRAISAL', label: 'Jewellery Appraisal', duration: 60, description: 'Professional valuation for insurance', requiresDeposit: true, depositAmount: 2000 },
  { id: 'VIDEO_CALL', label: 'Video Consultation', duration: 45, description: 'Virtual jewellery consultation', requiresDeposit: false },
] as const;

const appointmentStatuses = [
  'SCHEDULED', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW', 'RESCHEDULED'
] as const;

const mockAppointments = [
  { id: '1', user: { id: '1', name: 'Priya Sharma', email: 'priya@example.com', phone: '+91 98765 43210', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100' }, store: { id: '1', name: 'AURELIA JEWELS - Flagship', city: 'Mumbai' }, type: 'CONSULTATION', status: 'CONFIRMED', scheduledAt: '2024-01-20T10:00:00Z', durationMinutes: 60, confirmedAt: '2024-01-18T10:00:00Z', notes: 'Looking for engagement ring', assignedStaff: null, products: ['1'], reminderSent: true, createdAt: '2024-01-15T10:30:00Z' },
  { id: '2', user: { id: '2', name: 'Rajesh Kumar', email: 'rajesh@example.com', phone: '+91 98765 43211', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100' }, store: { id: '2', name: 'AURELIA JEWELS - DLF Emporio', city: 'Delhi' }, type: 'DESIGN', status: 'SCHEDULED', scheduledAt: '2024-01-25T14:00:00Z', durationMinutes: 90, confirmedAt: null, notes: 'Custom navratna pendant design', assignedStaff: null, products: ['1', '2'], reminderSent: false, createdAt: '2024-01-18T10:30:00Z' },
  { id: '3', user: { id: '3', name: 'Anita Desai', email: 'anita@example.com', phone: '+91 98765 43212', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100' }, store: { id: '1', name: 'AURELIA JEWELS - Flagship', city: 'Mumbai' }, type: 'REPAIR', status: 'IN_PROGRESS', scheduledAt: '2024-01-20T11:00:00Z', durationMinutes: 45, confirmedAt: '2024-01-18T10:00:00Z', notes: 'Ring resizing and prong repair', assignedStaff: { id: '2', name: 'Sales Associate' }, products: ['3'], reminderSent: true, createdAt: '2024-01-18T10:30:00Z' },
];

const statusColors: Record<string, string> = {
  SCHEDULED: 'bg-blue-50 text-blue-700',
  CONFIRMED: 'bg-primary-50 text-primary-700',
  IN_PROGRESS: 'bg-amber-50 text-amber-700',
  COMPLETED: 'bg-emerald-50 text-emerald-700',
  CANCELLED: 'bg-rose-50 text-rose-700',
  NO_SHOW: 'bg-rose-50 text-rose-700',
  RESCHEDULED: 'bg-amber-50 text-amber-700',
};

export default function AccountAppointments() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | typeof appointmentStatuses[number]>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | typeof appointmentTypes[number]['id']>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [editingAppointment, setEditingAppointment] = useState<typeof mockAppointments[0] | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<typeof mockAppointments[0] | null>(null);
  const { animate } = useAnimeScope();
  const { setType, setStore, setDate, setTime, reset } = useAppointmentStore();

  const itemsPerPage = 10;
  const filteredAppointments = mockAppointments.filter(a => {
    const matchesSearch = a.user.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          a.user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          a.id.includes(searchQuery);
    const matchesStatus = statusFilter === 'all' || a.status === statusFilter;
    const matchesType = typeFilter === 'all' || a.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const totalPages = Math.ceil(mockAppointments.length / 10);
  const currentAppointments = mockAppointments.slice((currentPage - 1) * 10, currentPage * 10);

  const getStatusColor = (status: string) => statusColors[status] || 'bg-muted text-muted-foreground';

  const handleSort = (field: string) => {
    // Sort logic here
  };

  const openDetail = (appointment: any) => {
    setSelectedAppointment(appointment);
    setShowDetailModal(true);
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6" data-reveal-section>
          <div>
            <h1 className="font-display text-display-sm text-foreground">My Appointments</h1>
            <p className="text-body text-muted-foreground">Manage and track your appointments</p>
          </div>
          <Link href="/appointments" className="btn-gold data-magnetic">
            <Plus className="w-5 h-5 mr-2" />
            Book New Appointment
          </Link>
        </div>

        {/* Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6" data-reveal-section>
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative">
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                placeholder="Search appointments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-base pl-12 pr-4 w-64"
                placeholder="Search appointments..."
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="input-base w-auto"
            >
              <option value="all">All Status</option>
              {['SCHEDULED', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW', 'RESCHEDULED'].map(s => (
                <option key={s} value={s}>{s.replace('_', ' ')}</option>
              ))}
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as any)}
              className="input-base w-auto"
            >
              <option value="all">All Types</option>
              {['CONSULTATION', 'DESIGN', 'REPAIR', 'GOLD_TESTING', 'APPRAISAL', 'VIDEO_CALL'].map(t => (
                <option key={t} value={t}>{t.replace('_', ' ')}</option>
              ))}
            </select>
          </div>

          {/* Appointments Table */}
          <div className="card-base overflow-hidden" data-reveal-section>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="text-left p-4 font-medium text-muted-foreground">Appointment</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Customer</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Store</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Type</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Date & Time</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Duration</th>
                    <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentAppointments.map((appointment) => (
                    <tr key={appointment.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                      <td className="p-4 font-mono text-foreground">{appointment.id}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full overflow-hidden bg-muted">
                            {appointment.user.avatar ? (
                              <Image src={appointment.user.avatar} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary font-medium">
                                {appointment.user.name[0]}
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{appointment.user.name}</p>
                            <p className="text-caption text-muted-foreground truncate max-w-[150px]">{appointment.user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div>
                          <p className="font-medium text-foreground">{appointment.store.name}</p>
                          <p className="text-caption text-muted-foreground">{appointment.store.city}</p>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-caption font-medium bg-primary/10 text-primary">
                          {appointment.type.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="text-body-sm text-foreground">
                          {new Date(appointment.scheduledAt).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                        <div className="text-body-sm text-muted-foreground">{new Date(appointment.scheduledAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
                      </td>
                      <td className="p-4">
                        <span className={cn('inline-flex items-center gap-1 px-3 py-1 rounded-full text-caption font-medium', getStatusColor(appointment.status))}>
                          {appointment.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-4 text-body-sm text-muted-foreground">{appointment.durationMinutes} min</td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openDetail(appointment)}
                            className="p-2 rounded-lg hover:bg-accent transition-colors"
                            aria-label="View details"
                          >
                            <Eye className="w-5 h-5 text-muted-foreground hover:text-foreground" />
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

            {/* Mobile Navigation */}
            <div className="flex items-center justify-center gap-2 mt-8 lg:hidden">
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
                      'w-10 h-10 rounded-lg text-body-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground',
                      currentPage === page && 'bg-primary text-primary-foreground'
                    )}
                    aria-label={`Page ${page}`}
                    aria-current={currentPage === page ? 'page' : undefined}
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
    </Layout>
  );
}

export default AccountAppointments;