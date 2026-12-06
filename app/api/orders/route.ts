import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const createOrderSchema = z.object({
  items: z.array(z.object({
    productId: z.string(),
    variantId: z.string(),
    quantity: z.number().int().min(1).max(10),
  })),
  shippingAddress: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    addressLine1: z.string().min(1),
    addressLine2: z.string().optional(),
    city: z.string().min(1),
    state: z.string().min(1),
    postalCode: z.string().regex(/^[1-9][0-9]{5}$/),
    country: z.string().default('IN'),
    phone: z.string().regex(/^(\+91|91)?[6-9]\d{9}$/),
  }),
  billingAddress: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    addressLine1: z.string().min(1),
    addressLine2: z.string().optional(),
    city: z.string().min(1),
    state: z.string().min(1),
    postalCode: z.string().regex(/^[1-9][0-9]{5}$/),
    country: z.string().default('IN'),
    phone: z.string().regex(/^(\+91|91)?[6-9]\d{9}$/),
  }),
  shippingMethod: z.string().default('standard'),
  paymentMethod: z.enum(['razorpay', 'stripe', 'cod', 'bank_transfer', 'emi']),
  couponCode: z.string().optional(),
  giftWrap: z.boolean().default(false),
  giftMessage: z.string().optional(),
  engraving: z.object({
    text: z.string().max(50).optional(),
    font: z.string().optional(),
    position: z.string().optional(),
  }).optional(),
  saveInfo: z.boolean().default(false),
  termsAccepted: z.boolean(),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status');

    const where: any = { userId: session.user.id };
    if (status) where.status = status;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          items: {
            include: {
              product: { select: { name: true, slug: true, images: { where: { type: 'MAIN' }, take: 1 } } },
              variant: { select: { metal: true, purity: true, size: true } },
            },
          },
          payments: { select: { provider: true, status: true, method: true } },
          statusHistory: { orderBy: { createdAt: 'asc' } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.order.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: orders,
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
    console.error('Get orders error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch orders' } },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const body = await request.json();
    const data = createOrderSchema.parse(body);

    if (!data.termsAccepted) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Terms and conditions must be accepted' } },
        { status: 400 }
      );
    }

    // Get user's cart
    const cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
      include: {
        items: {
          include: {
            product: true,
            variant: true,
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      return NextResponse.json(
        { success: false, error: { code: 'EMPTY_CART', message: 'Your cart is empty' } },
        { status: 400 }
      );
    }

    // Verify stock and calculate totals
    const items = cart.items;
    let subtotal = 0;
    let makingCharges = 0;
    let gstAmount = 0;

    for (const item of items) {
      const variant = await prisma.productVariant.findUnique({
        where: { id: item.variantId },
      });

      if (!variant || !variant.isActive || variant.stockQty < item.quantity) {
        return NextResponse.json(
          { success: false, error: { code: 'OUT_OF_STOCK', message: `${item.variant.name} is no longer available in the requested quantity` } },
          { status: 400 }
        );
      }

      const unitPrice = Number(item.variant.price);
      const totalPrice = unitPrice * item.quantity;
      const itemMakingCharges = item.variant.weightGrams ? Number(item.variant.weightGrams) * 500 * item.quantity : 0;
      const itemGst = totalPrice * 0.03;

      subtotal += totalPrice;
      makingCharges += itemMakingCharges;
      gstAmount += itemGst;
    }

    // Apply coupon if provided
    let discountAmount = 0;
    if (data.couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: data.couponCode },
      });

      if (coupon && coupon.isActive && new Date() >= (coupon.startsAt || new Date()) && new Date() <= (coupon.endsAt || new Date('2099-12-31'))) {
        if (coupon.type === 'PERCENTAGE') {
          discountAmount = Math.min(subtotal * (coupon.value / 100), coupon.maxDiscountAmount || subtotal);
        } else if (coupon.type === 'FIXED_AMOUNT') {
          discountAmount = Math.min(coupon.value, subtotal);
        }
      }
    }

    const shippingAmount = subtotal > 50000 ? 0 : 500;
    const total = subtotal - discountAmount + shippingAmount + gstAmount + makingCharges;

    // Generate order number and idempotency key
    const orderNumber = `AUR-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const idempotencyKey = crypto.randomBytes(16).toString('hex');

    // Create order in transaction
    const order = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: session.user.id,
          status: 'PENDING',
          subtotal,
          discountAmount,
          shippingAmount,
          taxAmount: gstAmount,
          total,
          currency: 'INR',
          shippingAddress: data.shippingAddress,
          billingAddress: data.billingAddress,
          shippingMethod: data.shippingMethod,
          notes: data.giftMessage,
          metadata: {
            couponCode: data.couponCode,
            giftWrap: data.giftWrap,
            giftMessage: data.giftMessage,
            engraving: data.engraving,
          },
          idempotencyKey,
          items: {
            create: items.map(item => ({
              productId: item.productId,
              variantId: item.variantId,
              name: item.variant.product.name,
              sku: item.variant.sku,
              metal: item.variant.metal,
              purity: item.variant.purity,
              size: item.variant.size,
              stoneType: item.variant.stoneType,
              stoneCarat: item.variant.stoneCarat,
              weightGrams: item.variant.weightGrams,
              unitPrice: item.variant.price,
              quantity: item.quantity,
              totalPrice: Number(item.variant.price) * item.quantity,
              makingCharges: item.variant.weightGrams ? Number(item.variant.weightGrams) * 500 * item.quantity : 0,
              gstAmount: Number(item.variant.price) * item.quantity * 0.03,
            })),
          },
          statusHistory: { create: { status: 'PENDING', note: 'Order placed' } },
        },
        include: { items: true },
      });

      // Create pending payment record
      await tx.payment.create({
        data: {
          orderId: order.id,
          provider: data.paymentMethod.toUpperCase() as any,
          providerPaymentId: `pending_${order.id}`,
          amount: total,
          currency: 'INR',
          status: 'PENDING',
          metadata: { paymentMethod: data.paymentMethod },
        },
      });

      // Reserve stock
      for (const item of items) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { reservedQty: { increment: item.quantity } },
        });
      }

      // Clear cart
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

      return order;
    });

    return NextResponse.json({
      success: true,
      data: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        total: Number(order.total),
        currency: order.currency,
        paymentMethod: data.paymentMethod,
        idempotencyKey,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid checkout data', details: error.errors } },
        { status: 400 }
      );
    }
    console.error('Checkout error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to process checkout' } },
      { status: 500 }
    );
  }
}