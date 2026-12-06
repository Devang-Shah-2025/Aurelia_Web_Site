import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const applyCouponSchema = z.object({
  code: z.string().min(1, 'Coupon code is required'),
  cartId: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    const body = await request.json();
    const { code, cartId } = applyCouponSchema.parse(body);

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!coupon) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_COUPON', message: 'Invalid coupon code' } },
        { status: 400 }
      );
    }

    if (!coupon.isActive) {
      return NextResponse.json(
        { success: false, error: { code: 'COUPON_INACTIVE', message: 'This coupon is no longer active' } },
        { status: 400 }
      );
    }

    const now = new Date();
    if (coupon.startsAt && new Date(coupon.startsAt) > now) {
      return NextResponse.json(
        { success: false, error: { code: 'COUPON_NOT_STARTED', message: 'Coupon not yet valid' } },
        { status: 400 }
      );
    }

    if (coupon.endsAt && new Date(coupon.endsAt) < now) {
      return NextResponse.json(
        { success: false, error: { code: 'COUPON_EXPIRED', message: 'Coupon has expired' } },
        { status: 400 }
      );
    }

    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      return NextResponse.json(
        { success: false, error: { code: 'COUPON_LIMIT_EXCEEDED', message: 'Coupon usage limit exceeded' } },
        { status: 400 }
      );
    }

    // Check user usage limit
    const userUsage = await prisma.couponUsage.count({
      where: { couponId: coupon.id, userId: session?.user?.id },
    });

    if (userUsage >= coupon.userUsageLimit) {
      return NextResponse.json(
        { success: false, error: { code: 'USER_LIMIT_EXCEEDED', message: 'You have already used this coupon' } },
        { status: 400 }
      );
    }

    // Check minimum order amount
    let cart;
    if (session?.user) {
      const cartData = await prisma.cart.findUnique({
        where: { userId: session.user.id },
        include: { items: { include: { variant: true } } },
      });
      cart = cartData;
    } else if (cartId) {
      cart = await prisma.cart.findUnique({
        where: { id: cartId },
        include: { items: { include: { variant: true } } },
      });
    }

    if (!cart || cart.items.length === 0) {
      return NextResponse.json(
        { success: false, error: { code: 'EMPTY_CART', message: 'Your cart is empty' } },
        { status: 400 }
      );
    }

    const subtotal = cart.items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

    if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) {
      return NextResponse.json(
        { success: false, error: { code: 'MIN_ORDER_NOT_MET', message: `Minimum order amount of ${coupon.minOrderAmount} required` } },
        { status: 400 }
      );
    }

    let discount = 0;
    if (coupon.type === 'PERCENTAGE') {
      discount = subtotal * (coupon.value / 100);
      if (coupon.maxDiscountAmount) {
        discount = Math.min(discount, coupon.maxDiscountAmount);
      }
    } else if (coupon.type === 'FIXED_AMOUNT') {
      discount = Math.min(coupon.value, subtotal);
    } else if (coupon.type === 'FREE_SHIPPING') {
      // Shipping is handled separately
      discount = 0;
    }

    return NextResponse.json({
      success: true,
      data: {
        coupon: {
          id: coupon.id,
          code: coupon.code,
          type: coupon.type,
          value: coupon.value,
        },
        discount: Math.round(discount * 100) / 100,
        newSubtotal: Math.round((subtotal - discount) * 100) / 100,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid coupon code', details: error.errors } },
        { status: 400 }
      );
    }
    console.error('Apply coupon error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to apply coupon' } },
      { status: 500 }
    );
  }
}