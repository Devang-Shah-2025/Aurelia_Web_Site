import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const addItemSchema = z.object({
  productId: z.string(),
  variantId: z.string(),
  quantity: z.number().int().min(1).max(10).default(1),
});

const updateItemSchema = z.object({
  variantId: z.string(),
  quantity: z.number().int().min(0).max(10),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();
    
    let cart;
    if (session?.user) {
      cart = await prisma.cart.findUnique({
        where: { userId: session.user.id },
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                  images: { where: { type: 'MAIN' }, take: 1 },
                },
              },
              variant: {
                select: {
                  id: true,
                  sku: true,
                  name: true,
                  metal: true,
                  purity: true,
                  size: true,
                  stoneType: true,
                  stoneCarat: true,
                  weightGrams: true,
                  price: true,
                  stockQty: true,
                  images: { where: { isActive: true, type: 'MAIN' }, take: 1 },
                },
              },
            },
          },
        },
      });
    } else {
      // For guest users, we'd use a session-based cart
      // This is a simplified version - in production you'd use a session ID
      cart = null;
    }

    if (!cart) {
      return NextResponse.json({
        success: true,
        data: { items: [], totalItems: 0, subtotal: 0 },
      });
    }

    const items = cart.items.map(item => ({
      id: item.id,
      quantity: item.quantity,
      price: Number(item.price),
      product: item.product,
      variant: item.variant,
    }));

    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

    return NextResponse.json({
      success: true,
      data: { items, totalItems, subtotal },
    });
  } catch (error) {
    console.error('Cart GET error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch cart' } },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    const body = await request.json();
    const { productId, variantId, quantity } = addItemSchema.parse(body);

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Please sign in to add items to cart' } },
        { status: 401 }
      );
    }

    // Verify variant exists and is in stock
    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId },
      include: { product: true },
    });

    if (!variant || !variant.isActive) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Product variant not found' } },
        { status: 404 }
      );
    }

    if (variant.stockQty < quantity) {
      return NextResponse.json(
        { success: false, error: { code: 'OUT_OF_STOCK', message: 'Not enough stock available' } },
        { status: 400 }
      );
    }

    // Get or create cart
    let cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId: session.user.id },
      });
    }

    // Check if item already in cart
    const existingItem = await prisma.cartItem.findUnique({
      where: { cartId_variantId: { cartId: cart.id, variantId } },
    });

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      if (newQuantity > 10) {
        return NextResponse.json(
          { success: false, error: { code: 'MAX_QUANTITY', message: 'Maximum 10 items per product' } },
          { status: 400 }
        );
      }

      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          variantId,
          quantity,
          price: variant.price,
        },
      });
    }

    // Return updated cart
    const updatedCart = await prisma.cart.findUnique({
      where: { id: cart.id },
      include: {
        items: {
          include: {
            product: { select: { id: true, name: true, slug: true, images: { where: { type: 'MAIN' }, take: 1 } } },
            variant: { select: { id: true, sku: true, name: true, metal: true, purity: true, size: true, price: true, stockQty: true, images: { where: { isActive: true, type: 'MAIN' }, take: 1 } } },
          },
        },
      },
    });

    const items = updatedCart!.items.map(item => ({
      id: item.id,
      quantity: item.quantity,
      price: Number(item.price),
      product: item.product,
      variant: item.variant,
    }));

    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

    return NextResponse.json({
      success: true,
      data: { items, totalItems, subtotal },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid request data', details: error.errors } },
        { status: 400 }
      );
    }
    console.error('Cart POST error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to add item to cart' } },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession();
    const body = await request.json();
    const { variantId, quantity } = updateItemSchema.parse(body);

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Please sign in to update cart' } },
        { status: 401 }
      );
    }

    const cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
    });

    if (!cart) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Cart not found' } },
        { status: 404 }
      );
    }

    if (quantity === 0) {
      await prisma.cartItem.delete({
        where: { cartId_variantId: { cartId: cart.id, variantId } },
      });
    } else {
      // Verify stock
      const variant = await prisma.productVariant.findUnique({
        where: { id: variantId },
      });

      if (!variant || variant.stockQty < quantity) {
        return NextResponse.json(
          { success: false, error: { code: 'OUT_OF_STOCK', message: 'Not enough stock available' } },
          { status: 400 }
        );
      }

      await prisma.cartItem.update({
        where: { cartId_variantId: { cartId: cart.id, variantId } },
        data: { quantity },
      });
    }

    // Return updated cart
    const updatedCart = await prisma.cart.findUnique({
      where: { id: cart.id },
      include: {
        items: {
          include: {
            product: { select: { id: true, name: true, slug: true, images: { where: { type: 'MAIN' }, take: 1 } } },
            variant: { select: { id: true, sku: true, name: true, metal: true, purity: true, size: true, price: true, stockQty: true, images: { where: { isActive: true, type: 'MAIN' }, take: 1 } } },
          },
        },
      },
    });

    const items = updatedCart!.items.map(item => ({
      id: item.id,
      quantity: item.quantity,
      price: Number(item.price),
      product: item.product,
      variant: item.variant,
    }));

    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

    return NextResponse.json({
      success: true,
      data: { items, totalItems, subtotal },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid request data', details: error.errors } },
        { status: 400 }
      );
    }
    console.error('Cart PATCH error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update cart' } },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession();
    const { searchParams } = new URL(request.url);
    const variantId = searchParams.get('variantId');

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Please sign in to manage cart' } },
        { status: 401 }
      );
    }

    if (!variantId) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Variant ID required' } },
        { status: 400 }
      );
    }

    const cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
    });

    if (!cart) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Cart not found' } },
        { status: 404 }
      );
    }

    await prisma.cartItem.delete({
      where: { cartId_variantId: { cartId: cart.id, variantId } },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Cart DELETE error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to remove item from cart' } },
      { status: 500 }
    );
  }
}