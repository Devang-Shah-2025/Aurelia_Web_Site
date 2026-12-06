import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session?.user || !['ADMIN', 'SUPER_ADMIN', 'STAFF'].includes(session.user.role)) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Admin access required' } },
        { status: 401 }
      );
    }

    const [
      totalRevenue,
      totalOrders,
      totalCustomers,
      totalProducts,
      recentOrders,
      topProducts,
      revenueByMonth,
      ordersByStatus,
      topCategories,
      customerAcquisition,
    ] = await Promise.all([
      // Total revenue
      prisma.order.aggregate({
        where: { status: { notIn: ['CANCELLED', 'REFUNDED'] } },
        _sum: { total: true },
      }),
      
      // Total orders
      prisma.order.count(),
      
      // Total customers
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      
      // Total products
      prisma.product.count({ where: { isActive: true } }),
      
      // Recent orders
      prisma.order.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: { select: { name: true, email: true } },
          items: { select: { totalPrice: true } },
        },
      }),
      
      // Top products by revenue
      prisma.orderItem.groupBy({
        by: ['productId'],
        where: { order: { status: { notIn: ['CANCELLED', 'REFUNDED'] } } },
        _sum: { totalPrice: true, quantity: true },
        orderBy: { _sum: { totalPrice: 'desc' } },
        take: 5,
      }),
      
      // Revenue by month (last 12 months)
      prisma.$queryRaw`
        SELECT 
          DATE_TRUNC('month', "createdAt") as month,
          SUM("total") as revenue,
          COUNT(*) as orders
        FROM "Order"
        WHERE "createdAt" >= NOW() - INTERVAL '12 months'
          AND "status" NOT IN ('CANCELLED', 'REFUNDED')
        GROUP BY DATE_TRUNC('month', "createdAt")
        ORDER BY month ASC
      `,
      
      // Orders by status
      prisma.order.groupBy({
        by: ['status'],
        _count: true,
      }),
      
      // Top categories by revenue
      prisma.$queryRaw`
        SELECT c.name, c.slug, SUM(oi."totalPrice") as revenue, COUNT(oi.id) as orders
        FROM "OrderItem" oi
        JOIN "Product" p ON oi."productId" = p.id
        JOIN "Category" c ON p."categoryId" = c.id
        JOIN "Order" o ON oi."orderId" = o.id
        WHERE o.status NOT IN ('CANCELLED', 'REFUNDED')
        GROUP BY c.id, c.name, c.slug
        ORDER BY revenue DESC
        LIMIT 10
      `,
      
      // Customer acquisition (last 6 months)
      prisma.$queryRaw`
        SELECT 
          DATE_TRUNC('month', "createdAt") as month,
          COUNT(*) FILTER (WHERE "role" = 'CUSTOMER') as new_customers,
          COUNT(*) FILTER (WHERE "role" = 'CUSTOMER' AND "createdAt" < DATE_TRUNC('month', "createdAt")) as returning_customers
        FROM "User"
        WHERE "createdAt" >= NOW() - INTERVAL '6 months'
        GROUP BY DATE_TRUNC('month', "createdAt")
        ORDER BY month ASC
      `,
    ]);

    // Process top products with product details
    const topProductsWithDetails = await Promise.all(
      (topProducts as any[]).map(async (item: any) => {
        const product = await prisma.product.findUnique({
          where: { id: item.productId },
          select: { name: true, slug: true, images: { where: { type: 'MAIN' }, take: 1 } },
        });
        return {
          name: product?.name || 'Unknown',
          slug: product?.slug || '',
          image: product?.images[0]?.url || '',
          revenue: item._sum.totalPrice,
          quantity: item._sum.quantity,
        };
      })
    );

    // Format response
    return NextResponse.json({
      success: true,
      data: {
        overview: {
          totalRevenue: Number(totalRevenue._sum.total || 0),
          totalOrders: totalOrders,
          totalCustomers: totalCustomers,
          totalProducts: totalProducts,
        },
        recentOrders: recentOrders.map((order: any) => ({
          id: order.id,
          orderNumber: order.orderNumber,
          customer: order.customer?.name || 'Guest',
          total: Number(order.total),
          status: order.status,
          createdAt: order.createdAt,
        })),
        topProducts: topProductsWithDetails,
        revenueByMonth: (revenueByMonth as any[]).map((row: any) => ({
          month: row.month,
          revenue: Number(row.revenue),
          orders: Number(row.orders),
        })),
        ordersByStatus: ordersByStatus.map((row: any) => ({
          status: row.status,
          count: row._count,
        })),
        topCategories: (topCategories as any[]).map((cat: any) => ({
          name: cat.name,
          slug: cat.slug,
          revenue: Number(cat.revenue),
          orders: Number(cat.orders),
        })),
        customerAcquisition: (customerAcquisition as any[]).map((row: any) => ({
          month: row.month,
          new: Number(row.new_customers),
          returning: Number(row.returning_customers),
        }),
      },
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch admin stats' } },
      { status: 500 }
    );
  }
}