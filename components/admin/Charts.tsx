'use client';

import { cn } from '@/lib/utils';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, XAxis as PieXAxis
} from 'recharts';

interface ChartContainerProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}

export function ChartContainer({ title, subtitle, children, className }: ChartContainerProps) {
  return (
    <div className={cn('card-base p-6', className)}>
      <div className="mb-4">
        <h3 className="font-heading text-heading-sm text-foreground">{title}</h3>
        {subtitle && <p className="text-body-sm text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="h-64 lg:h-72">{children}</div>
    </div>
  );
}

// Revenue Chart
interface RevenueDataPoint {
  date: string;
  revenue: number;
  orders: number;
}

export function RevenueChart({ data }: { data: RevenueDataPoint[] }) {
  const colors = ['#C9A24B', '#F3E2A9'];
  
  return (
    <ChartContainer title="Revenue Overview" subtitle="Last 30 days">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#C9A24B" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#C9A24B" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="ordersGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0F3D2E" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#0F3D2E" stopOpacity={0} />
            </linearGradient>
          </defs>
          <defs>
            <linearGradient id="revenueStroke" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C9A24B" />
              <stop offset="100%" stopColor="#F3E2A9" />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#80818E', fontSize: 11 }}
            dy={10}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#80818E', fontSize: 11 }}
            tickFormatter={(value) => `₹${(value / 100000).toFixed(1)}L`}
            dx={-10}
          />
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E7" vertical={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0B0B0D',
              border: '1px solid #C9A24B40',
              borderRadius: '8px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
            }}
            formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`, '']}
            labelFormatter={(date: string) => new Date(date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
          />
          <Legend />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="url(#revenueStroke)"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#revenueGradient)"
          />
          <Line
            type="monotone"
            dataKey="orders"
            stroke="#0F3D2E"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}

// Orders Trend Chart
interface OrdersDataPoint {
  date: string;
  orders: number;
  returns: number;
}

export function OrdersChart({ data }: { data: OrdersDataPoint[] }) {
  return (
    <ChartContainer title="Orders Trend" subtitle="Orders vs Returns">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#80818E', fontSize: 11 }}
            dy={10}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#80818E', fontSize: 11 }}
            dx={-10}
          />
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E7" vertical={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0B0B0D',
              border: '1px solid #C9A24B40',
              borderRadius: '8px',
            }}
            formatter={(value: number, name: string) => [value.toLocaleString('en-IN'), name]}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="orders"
            stroke="#C9A24B"
            strokeWidth={2}
            dot={{ r: 4, strokeWidth: 2, fill: '#C9A24B' }}
            activeDot={{ r: 6, strokeWidth: 2 }}
          />
          <Line
            type="monotone"
            dataKey="returns"
            stroke="#EF4444"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={{ r: 4, strokeWidth: 2, fill: '#EF4444' }}
            activeDot={{ r: 6, strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}

// Conversion Funnel Chart
interface FunnelDataPoint {
  stage: string;
  count: number;
  rate: number;
}

export function ConversionFunnel({ data }: { data: FunnelDataPoint[] }) {
  const maxCount = Math.max(...data.map(d => d.count));
  
  return (
    <ChartContainer title="Conversion Funnel" subtitle="Visitor to Purchase Journey">
      <div className="h-full flex items-center justify-center">
        <div className="w-full max-w-md">
          {data.map((stage, index) => (
            <div key={stage.stage} className="mb-3 relative">
              <div className="flex items-center justify-between mb-1">
                <span className="text-body-sm font-medium text-foreground">{stage.stage}</span>
                <span className="text-body-sm font-medium text-primary">{stage.count.toLocaleString()} ({stage.rate.toFixed(1)}%)</span>
              </div>
              <div className="h-3 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary-700 via-primary-400 to-primary-200 rounded-full transition-all duration-500"
                  style={{ width: `${(stage.count / (data[0]?.count || 1)) * 100}%` }}
                />
              </div>
              {index < data.length - 1 && (
                <div className="flex justify-center my-2">
                  <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
                </div>
              )}
            ))}
          </div>
        </ChartContainer>
  );
}

// Top Products Chart
interface ProductPerformanceData {
  name: string;
  revenue: number;
  quantity: number;
}

export function TopProductsChart({ data }: { data: ProductPerformanceData[] }) {
  const COLORS = ['#C9A24B', '#F3E2A9', '#B76E79', '#0F3D2E', '#8B7355'];
  
  return (
    <ChartContainer title="Top Products by Revenue" subtitle="Top 5 products">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
          <YAxis
            type="category"
            dataKey="name"
            width={150}
            tick={{ fill: '#80818E', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <XAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#80818E', fontSize: 11 }}
            tickFormatter={(value) => `₹${(value / 100000).toFixed(1)}L`}
          />
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E7" horizontal={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0B0B0D',
              border: '1px solid #C9A24B40',
              borderRadius: '8px',
            }}
            formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']}
          />
          <Bar
            dataKey="revenue"
            name="Revenue"
            radius={[0, 4, 4, 0]}
            barSize={40}
            maxBarSize={50}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}

// Customer Acquisition Chart
interface AcquisitionDataPoint {
  month: string;
  new: number;
  returning: number;
}

export function CustomerAcquisitionChart({ data }: { data: AcquisitionDataPoint[] }) {
  return (
    <ChartContainer title="Customer Acquisition" subtitle="New vs Returning Customers">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="newCustomers" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0F3D2E" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#0F3D2E" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="returningCustomers" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#C9A24B" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#C9A24B" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#80818E', fontSize: 11 }}
            dy={10}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#80818E', fontSize: 11 }}
            dx={-10}
          />
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E7" vertical={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0B0B0D',
              border: '1px solid #C9A24B40',
              borderRadius: '8px',
            }}
            formatter={(value: number) => [value.toLocaleString('en-IN'), 'Customers']}
          />
          <Legend />
          <Area
            type="monotone"
            dataKey="new"
            stroke="#0F3D2E"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#newCustomers)"
          />
          <Area
            type="monotone"
            dataKey="returning"
            stroke="#C9A24B"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#returningCustomers)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}

// Category Distribution Pie Chart
interface CategoryDataPoint {
  name: string;
  value: number;
  color: string;
}

export function CategoryDistributionChart({ data }: { data: CategoryDataPoint[] }) {
  return (
    <ChartContainer title="Category Distribution" subtitle="Revenue by category">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={2}
            dataKey="value"
            nameKey="name"
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
            labelLine={false}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: '#0B0B0D',
              border: '1px solid #C9A24B40',
              borderRadius: '8px',
            }}
            formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']}
          />
        </PieChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}

export default {
  RevenueChart,
  OrdersChart,
  ConversionFunnel: ConversionFunnel,
  TopProductsChart,
  CustomerAcquisitionChart,
  CategoryDistributionChart,
};