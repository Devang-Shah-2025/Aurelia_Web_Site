import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import crypto from 'crypto';

const checkoutSchema = z.object({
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

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    const body = await request.json();
    const data = checkoutSchema.parse(body);

    if (!data.termsAccepted) {
      return NextResponse.json(
        { success: false, error: 'Terms and conditions must be accepted' },
        { status: 400 }
      );
    }

    // Get user's cart
    const userId = session?.user?.id;
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Please sign in to checkout' },
        { status: 401 }
      );
    }

    const cart = await prisma.cart.findUnique({
      where: { userId },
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
        { success: false, error: 'Your cart is empty' },
        { status: 400 }
      );
    }

    // Verify stock and calculate totals
    const items = cart.items;
    let subtotal = 0;
    let makingCharges = 0;
    let gstAmount = 0;

    for (const item of items) {
      // Re-verify stock
      const variant = await prisma.productVariant.findUnique({
        where: { id: item.variantId },
      });

      if (!variant || !variant.isActive || variant.stockQty < item.quantity) {
        return NextResponse.json(
          { success: false, error: `${item.variant.name} is no longer available in the requested quantity` },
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

    // Shipping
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
          userId,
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

    // Return order with payment initiation info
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
        { success: false, error: 'Invalid checkout data', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Checkout error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process checkout' },
      { status: 500 }
    );
  }
}