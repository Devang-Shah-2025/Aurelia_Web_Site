import { NextRequest, NextResponse } from 'next/server';
import { getProducts, getCategories, getCollections } from '@/lib/prisma';
import { z } from 'zod';

const querySchema = z.object({
  category: z.string().optional(),
  collection: z.string().optional(),
  metal: z.string().optional(),
  purity: z.string().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  sortBy: z.enum(['newest', 'price-asc', 'price-desc', 'popular', 'name-asc', 'name-desc']).optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  search: z.string().optional(),
  inStockOnly: z.coerce.boolean().optional(),
  onSaleOnly: z.coerce.boolean().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params = Object.fromEntries(searchParams.entries());
    
    const validated = querySchema.parse(params);
    
    const result = await getProducts(validated);
    
    return NextResponse.json({
      success: true,
      data: result.products,
      meta: result.meta,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid query parameters', details: error.errors } },
        { status: 400 }
      );
    }
    
    console.error('Products API error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch products' } },
      { status: 500 }
    );
  }
}