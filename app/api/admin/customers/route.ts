import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const updateCustomerSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  status: z.enum(['active', 'inactive']).optional(),
  loyaltyTier: z.enum(['BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'DIAMOND']).optional(),
  loyaltyPoints: z.number().int().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user || !['ADMIN', 'SUPER_ADMIN', 'STAFF'].includes(session.user.role)) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Admin access required' } },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search');
    const status = searchParams.get('status');
    const tier = searchParams.get('tier');

    const where: any = { role: 'CUSTOMER' };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (status && status !== 'all') where.status = status;
    if (tier && tier !== 'all') where.loyaltyTier = tier;

    const [customers, total] = await Promise.all([
      prisma.user.findMany({
        where,
        include: {
          loyaltyAccount: true,
          addresses: { where: { isDefault: true }, take: 1 },
          _count: { select: { orders: true, reviews: true, wishlistItems: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    // Calculate total spent for each customer
    const customersWithStats = await Promise.all(
      (customers as any[]).map(async (customer) => {
        const orders = await prisma.order.findMany({
          where: { userId: customer.id, status: { notIn: ['CANCELLED', 'REFUNDED'] } },
          select: { total: true, createdAt: true },
        });
        const totalSpent = orders.reduce((sum, o) => sum + Number(o.total), 0);
        const lastOrder = orders.length > 0 ? orders[0].createdAt : null;
        const totalOrders = orders.length;

        return {
          ...customer,
          totalSpent,
          totalOrders,
          lastOrderAt: lastOrder,
          loyaltyTier: customer.loyaltyAccount?.tier || 'BRONZE',
          loyaltyPoints: customer.loyaltyAccount?.pointsBalance || 0,
          addressCount: customer.addresses.length,
        };
      })
    );

    return NextResponse.json({
      success: true,
      data: customersWithStats,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error('Admin customers GET error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch customers' } },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Admin access required' } },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { id, ...updates } = updateCustomerSchema.parse(body);

    const customer = await prisma.user.update({
      where: { id },
      data: {
        ...updates,
        ...(updates.loyaltyTier && {
          loyaltyAccount: {
            update: { tier: updates.loyaltyTier },
          },
        }),
        ...(updates.loyaltyPoints !== undefined && {
          loyaltyAccount: {
            update: { pointsBalance: { increment: updates.loyaltyPoints } },
          },
        }),
      },
    });

    return NextResponse.json({ success: true, data: customer });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid customer data', details: error.errors } },
        { status: 400 }
      );
    }
    console.error('Admin customer update error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update customer' } },
      { status: 500 }
    );
  }
}