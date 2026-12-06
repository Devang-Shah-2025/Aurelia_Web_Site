import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const productSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
  shortDesc: z.string().min(10),
  description: z.string().optional(),
  categoryId: z.string(),
  collectionId: z.string().optional(),
  basePrice: z.number().min(1),
  compareAtPrice: z.number().optional(),
  costPrice: z.number().optional(),
  currency: z.string().default('INR'),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isNew: z.boolean().default(false),
  isBestseller: z.boolean().default(false),
  requiresSizing: z.boolean().default(false),
  maxPerOrder: z.number().default(10),
  minOrderQty: z.number().default(1),
  weightGrams: z.number().optional(),
  materials: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  seoTitle: z.string().optional(),
  seoDesc: z.string().optional(),
  variants: z.array(z.object({
    sku: z.string().min(1),
    name: z.string().min(1),
    metal: z.string().min(1),
    purity: z.string().min(1),
    size: z.string().optional(),
    stoneType: z.string().optional(),
    stoneQuality: z.string().optional(),
    stoneCarat: z.number().optional(),
    weightGrams: z.number().optional(),
    price: z.number().min(1),
    compareAtPrice: z.number().optional(),
    costPrice: z.number().optional(),
    skuCode: z.string().optional(),
    barcode: z.string().optional(),
    stockQty: z.number().int().min(0),
    reservedQty: z.number().int().default(0),
    lowStockThreshold: z.number().int().default(5),
    isActive: z.boolean().default(true),
    isDefault: z.boolean().default(false),
    sortOrder: z.number().int().default(0),
  })).min(1),
  images: z.array(z.object({
    url: z.string().url(),
    alt: z.string().optional(),
    type: z.enum(['MAIN', 'GALLERY', 'DETAIL', 'LIFESTYLE', 'CERTIFICATE', 'MODEL_3D']).default('GALLERY'),
    sortOrder: z.number().int().default(0),
    width: z.number().optional(),
    height: z.number().optional(),
    isActive: z.boolean().default(true),
  })).optional(),
  models3d: z.array(z.object({
    url: z.string().url(),
    dracoUrl: z.string().url().optional(),
    thumbnail: z.string().url().optional(),
    filesize: z.number().optional(),
    format: z.string().default('glb'),
    lodLevel: z.number().int().default(0),
    isDefault: z.boolean().default(false),
    isActive: z.boolean().default(true),
    metadata: z.record(z.any()).optional(),
  })).optional(),
  gemstones: z.array(z.object({
    gemstoneId: z.string(),
    caratWeight: z.number().min(0.001),
    count: z.number().int().default(1),
    settingType: z.string().optional(),
    position: z.string().optional(),
    certificate: z.string().optional(),
    certificateUrl: z.string().url().optional(),
    isPrimary: z.boolean().default(false),
  })).optional(),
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
    const categoryId = searchParams.get('categoryId');
    const collectionId = searchParams.get('collectionId');
    const metal = searchParams.get('metal');
    const purity = searchParams.get('purity');
    const status = searchParams.get('status');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (categoryId) where.categoryId = categoryId;
    if (collectionId) where.collectionId = collectionId;
    if (metal) where.variants = { some: { metal } };
    if (purity) where.variants = { some: { purity } };
    if (status === 'active') where.isActive = true;
    if (status === 'inactive') where.isActive = false;

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: { select: { name: true, slug: true } },
          collection: { select: { name: true, slug: true } },
          variants: {
            where: { isActive: true },
            include: {
              images: { where: { isActive: true, type: 'MAIN' }, take: 1 },
            },
            orderBy: { isDefault: 'desc' },
            take: 1,
          },
          images: { where: { isActive: true, type: 'MAIN' }, take: 1 },
          _count: { select: { variants: true, reviews: true } },
        },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: products,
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
    console.error('Admin products GET error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch products' } },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Admin access required' } },
        { status: 401 }
      );
    }

    const body = await request.json();
    const data = productSchema.parse(body);

    // Check slug uniqueness
    const existingSlug = await prisma.product.findUnique({ where: { slug: data.slug } });
    if (existingSlug) {
      return NextResponse.json(
        { success: false, error: { code: 'CONFLICT', message: 'Product slug already exists' } },
        { status: 409 }
      );
    }

    // Check SKU uniqueness for variants
    const skus = data.variants.map(v => v.sku);
    const existingSkus = await prisma.productVariant.findMany({
      where: { sku: { in: skus } },
      select: { sku: true },
    });
    if (existingSkus.length > 0) {
      return NextResponse.json(
        { success: false, error: { code: 'CONFLICT', message: 'SKU already exists', details: existingSkus.map(s => s.sku) } },
        { status: 409 }
      );
    }

    // Create product in transaction
    const product = await prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          name: data.name,
          slug: data.slug,
          shortDesc: data.shortDesc,
          description: data.description,
          categoryId: data.categoryId,
          collectionId: data.collectionId,
          basePrice: data.basePrice,
          compareAtPrice: data.compareAtPrice,
          costPrice: data.costPrice,
          currency: data.currency,
          isActive: data.isActive,
          isFeatured: data.isFeatured,
          isNew: data.isNew,
          isBestseller: data.isBestseller,
          requiresSizing: data.requiresSizing,
          maxPerOrder: data.maxPerOrder,
          minOrderQty: data.minOrderQty,
          weightGrams: data.weightGrams,
          materials: data.materials,
          tags: data.tags,
          seoTitle: data.seoTitle,
          seoDesc: data.seoDesc,
          variants: {
            create: data.variants.map(v => ({
              ...v,
              costPrice: v.costPrice ?? v.price * 0.55,
            })),
          },
          images: {
            create: data.images?.map((img, i) => ({
              ...img,
              sortOrder: img.sortOrder ?? i,
            })) || [],
          },
          models3d: {
            create: data.models3d?.map((m, i) => ({
              ...m,
              sortOrder: i,
            })) || [],
          },
          gemstones: {
            create: data.gemstones?.map((g, i) => ({
              ...g,
              sortOrder: i,
            })) || [],
          },
        },
        include: {
          variants: { include: { images: true } },
          images: true,
          models3d: true,
          gemstones: { include: { gemstone: true } },
        },
      });

      // Create audit log
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: 'CREATE',
          entityType: 'PRODUCT',
          entityId: product.id,
          newData: { name: product.name, slug: product.slug },
          metadata: { source: 'admin' },
        },
      });

      return product;
    });

    return NextResponse.json({
      success: true,
      data: product,
      message: 'Product created successfully',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid product data', details: error.errors } },
        { status: 400 }
      );
    }
    console.error('Admin product creation error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to create product' } },
      { status: 500 }
    );
  }
}