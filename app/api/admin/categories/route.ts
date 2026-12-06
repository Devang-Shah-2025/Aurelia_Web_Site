import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const categorySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  description: z.string().optional(),
  image: z.string().url().optional(),
  icon: z.string().optional(),
  parentId: z.string().optional().nullable(),
  level: z.number().int().min(0).default(0),
  sortOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
  seoTitle: z.string().optional(),
  seoDesc: z.string().optional(),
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
    const includeChildren = searchParams.get('includeChildren') === 'true';
    const parentId = searchParams.get('parentId');
    const isActive = searchParams.get('isActive');

    const where: any = {};
    if (parentId) where.parentId = parentId === 'null' ? null : parentId;
    if (isActive !== null) where.isActive = isActive === 'true';

    const categories = await prisma.category.findMany({
      where,
      include: {
        parent: { select: { id: true, name: true, slug: true } },
        children: includeChildren ? { include: { children: true } } : true,
        _count: { select: { products: true } },
      },
      orderBy: [{ level: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }],
    });

    return NextResponse.json({ success: true, data: categories });
  } catch (error) {
    console.error('Admin categories GET error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch categories' } },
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
    const data = categorySchema.parse(body);

    // Check slug uniqueness
    const existingSlug = await prisma.category.findUnique({ where: { slug: data.slug } });
    if (existingSlug) {
      return NextResponse.json(
        { success: false, error: { code: 'CONFLICT', message: 'Category slug already exists' } },
        { status: 409 }
      );
    }

    // Validate parent exists if provided
    if (data.parentId) {
      const parent = await prisma.category.findUnique({ where: { id: data.parentId } });
      if (!parent) {
        return NextResponse.json(
          { success: false, error: { code: 'NOT_FOUND', message: 'Parent category not found' } },
          { status: 404 }
        );
      }
      // Prevent circular reference
      if (parent.parentId === data.slug) {
        return NextResponse.json(
          { success: false, error: { code: 'INVALID_PARENT', message: 'Cannot set category as its own ancestor' } },
          { status: 400 }
        );
      }
    }

    const category = await prisma.category.create({
      data: {
        ...data,
        level: data.parentId ? (await prisma.category.findUnique({ where: { id: data.parentId } }))!.level + 1 : 0,
      },
    });

    return NextResponse.json({ success: true, data: category, message: 'Category created successfully' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid category data', details: error.errors } },
        { status: 400 }
      );
    }
    console.error('Admin category creation error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to create category' } },
      { status: 500 }
    );
  }
}