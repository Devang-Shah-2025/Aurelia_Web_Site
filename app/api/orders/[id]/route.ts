import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const { id } = await params;

    const order = await prisma.order.findUnique({
      where: { id, userId: session.user.id },
      include: {
        items: {
          include: {
            product: { select: { name: true, slug: true, images: { where: { type: 'MAIN' }, take: 1 } } },
            variant: { select: { metal: true, purity: true, size: true, stoneType: true, stoneCarat: true } },
          },
        },
        payments: { select: { provider: true, status: true, method: true, amount: true, capturedAt: true, providerResponse: true } },
        statusHistory: { orderBy: { createdAt: 'asc' } },
        invoice: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Order not found' } },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error('Get order error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch order' } },
      { status: 500 }
    );
  }
}