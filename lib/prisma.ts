import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Helper functions for common operations
export async function getUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email },
    include: {
      loyaltyAccount: true,
      addresses: true,
    },
  });
}

export async function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    include: {
      loyaltyAccount: true,
      addresses: { where: { isDefault: true }, take: 1 },
    },
  });
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug, isActive: true },
    include: {
      category: true,
      collection: true,
      variants: {
        where: { isActive: true },
        include: {
          images: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } },
        },
        orderBy: { sortOrder: 'asc' },
      },
      images: { where: { isActive: true, type: 'MAIN' }, take: 1 },
      models3d: { where: { isActive: true }, orderBy: { lodLevel: 'asc' } },
      gemstones: { include: { gemstone: true } },
      reviews: {
        where: { isApproved: true },
        include: { user: { select: { name: true, image: true } } },
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
    },
  });
}

export async function getProducts({
  categoryId,
  collectionId,
  metal,
  purity,
  minPrice,
  maxPrice,
  sortBy = 'newest',
  page = 1,
  limit = 20,
  search,
  inStockOnly = false,
  onSaleOnly = false,
}: {
  categoryId?: string;
  collectionId?: string;
  metal?: string;
  purity?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'newest' | 'price-asc' | 'price-desc' | 'popular' | 'name-asc' | 'name-desc';
  page?: number;
  limit?: number;
  search?: string;
  inStockOnly?: boolean;
  onSaleOnly?: boolean;
}) {
  const where: any = {
    isActive: true,
    publishedAt: { not: null, lte: new Date() },
  };

  if (categoryId) where.categoryId = categoryId;
  if (collectionId) where.collectionId = collectionId;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
      { shortDesc: { contains: search, mode: 'insensitive' } },
      { sku: { contains: search, mode: 'insensitive' } },
    ];
  }

  // Variant filters
  if (metal || purity || inStockOnly) {
    where.variants = {
      some: {
        isActive: true,
        ...(metal && { metal }),
        ...(purity && { purity }),
        ...(inStockOnly && { stockQty: { gt: 0 } }),
      },
    };
  }

  // Price range on base price
  if (minPrice !== undefined || maxPrice !== undefined) {
    where.basePrice = {};
    if (minPrice !== undefined) where.basePrice.gte = minPrice;
    if (maxPrice !== undefined) where.basePrice.lte = maxPrice;
  }

  // On sale
  if (onSaleOnly) {
    where.compareAtPrice = { not: null, gt: 0 };
  }

  // Sorting
  let orderBy: any = { createdAt: 'desc' };
  switch (sortBy) {
    case 'price-asc':
      orderBy = { basePrice: 'asc' };
      break;
    case 'price-desc':
      orderBy = { basePrice: 'desc' };
      break;
    case 'popular':
      orderBy = { _count: { reviews: 'desc' } };
      break;
    case 'name-asc':
      orderBy = { name: 'asc' };
      break;
    case 'name-desc':
      orderBy = { name: 'desc' };
      break;
    case 'newest':
    default:
      orderBy = { publishedAt: 'desc' };
      break;
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        category: true,
        collection: true,
        variants: {
          where: { isActive: true },
          include: {
            images: { where: { isActive: true, type: 'MAIN' }, take: 1 },
          },
          orderBy: { isDefault: 'desc' },
          take: 1,
        },
        images: { where: { isActive: true, type: 'MAIN' }, take: 1 },
        _count: { select: { reviews: true } },
      },
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    products,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1,
    },
  };
}

export async function getCategories(parentId?: string) {
  return prisma.category.findMany({
    where: {
      parentId: parentId || null,
      isActive: true,
    },
    include: {
      children: {
        where: { isActive: true },
        include: { _count: { select: { products: { where: { isActive: true } } } } },
      },
      _count: { select: { products: { where: { isActive: true } } } },
    },
    orderBy: { sortOrder: 'asc' },
  });
}

export async function getCollections(featured?: boolean) {
  return prisma.collection.findMany({
    where: {
      isActive: true,
      ...(featured && { isFeatured: true }),
    },
    include: {
      _count: { select: { products: { where: { isActive: true } } } },
    },
    orderBy: { sortOrder: 'asc' },
  });
}

export async function getGoldRates() {
  const rates = await prisma.goldRate.findMany({
    where: { isActive: true },
    orderBy: { date: 'desc' },
    take: 30,
  });

  const latest = rates.reduce((acc, rate) => {
    const key = `${rate.metal}_${rate.purity}`;
    if (!acc[key] || new Date(rate.date) > new Date(acc[key].date)) {
      acc[key] = rate;
    }
    return acc;
  }, {} as Record<string, typeof rates[0]>);

  return latest;
}

export async function getStores(city?: string) {
  return prisma.store.findMany({
    where: {
      isActive: true,
      ...(city && { city }),
    },
    orderBy: { isFlagship: 'desc' },
  });
}

export async function createOrder(data: {
  userId?: string;
  guestEmail?: string;
  guestPhone?: string;
  items: Array<{
    productId: string;
    variantId: string;
    quantity: number;
  }>;
  shippingAddress: any;
  billingAddress: any;
  shippingMethod: string;
  currency: string;
  notes?: string;
  idempotencyKey: string;
}) {
  return prisma.$transaction(async (tx) => {
    // Calculate totals
    const variants = await tx.productVariant.findMany({
      where: { id: { in: data.items.map(i => i.variantId) } },
      include: { product: true },
    });

    const variantMap = new Map(variants.map(v => [v.id, v]));
    let subtotal = 0;
    let makingCharges = 0;
    let gstAmount = 0;

    const orderItems = data.items.map(item => {
      const variant = variantMap.get(item.variantId)!;
      const unitPrice = variant.price;
      const totalPrice = Number(unitPrice) * item.quantity;
      const itemMakingCharges = variant.weightGrams ? Number(variant.weightGrams) * 500 * item.quantity : 0;
      const itemGst = totalPrice * 0.03;
      
      subtotal += totalPrice;
      makingCharges += itemMakingCharges;
      gstAmount += itemGst;

      return {
        productId: item.productId,
        variantId: item.variantId,
        name: variant.product.name,
        sku: variant.sku,
        metal: variant.metal,
        purity: variant.purity,
        size: variant.size,
        stoneType: variant.stoneType,
        stoneCarat: variant.stoneCarat,
        weightGrams: variant.weightGrams,
        unitPrice,
        quantity: item.quantity,
        totalPrice,
        makingCharges: itemMakingCharges,
        gstAmount: itemGst,
      };
    });

    const shippingAmount = subtotal > 50000 ? 0 : 500;
    const total = subtotal + makingCharges + gstAmount + shippingAmount;

    // Generate order number
    const orderNumber = `AUR-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

    const order = await tx.order.create({
      data: {
        orderNumber,
        userId: data.userId,
        guestEmail: data.guestEmail,
        guestPhone: data.guestPhone,
        status: 'PENDING',
        subtotal,
        shippingAmount,
        taxAmount: gstAmount,
        total,
        currency: data.currency,
        shippingAddress: data.shippingAddress,
        billingAddress: data.billingAddress,
        shippingMethod: data.shippingMethod,
        notes: data.notes,
        idempotencyKey: data.idempotencyKey,
        items: { create: orderItems },
        statusHistory: { create: { status: 'PENDING', note: 'Order placed' } },
      },
      include: { items: true },
    });

    // Reserve stock
    for (const item of data.items) {
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: { reservedQty: { increment: item.quantity } },
      });
    }

    return order;
  });
}

export async function getOrderById(id: string, userId?: string) {
  return prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: { select: { name: true, slug: true, images: { where: { type: 'MAIN' }, take: 1 } } },
          variant: true,
        },
      },
      payments: true,
      statusHistory: { orderBy: { createdAt: 'asc' } },
      invoice: true,
    },
  });
}

export async function getUserOrders(userId: string, page = 1, limit = 10) {
  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: { select: { name: true, slug: true, images: { where: { type: 'MAIN' }, take: 1 } } },
            variant: true,
          },
        },
        _count: { select: { items: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.order.count({ where: { userId } }),
  ]);

  return {
    orders,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1,
    },
  };
}

export default prisma;