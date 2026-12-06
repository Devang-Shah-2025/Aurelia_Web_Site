import { NextRequest, NextResponse } from 'next/server';
import { getProductBySlug, getProducts } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const session = await getServerSession();
    
    const product = await getProductBySlug(slug);
    
    if (!product) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Product not found' } },
        { status: 404 }
      );
    }

    // Get related products
    const relatedResult = await getProducts({
      categoryId: product.categoryId,
      limit: 4,
      sortBy: 'popular',
    });

    // Filter out current product
    const relatedProducts = relatedResult.products.filter(p => p.id !== product.id);

    return NextResponse.json({
      success: true,
      data: {
        ...product,
        relatedProducts,
        // Add computed fields
        hasVariants: product.variants.length > 1,
        defaultVariant: product.variants.find(v => v.isDefault) || product.variants[0],
        minPrice: Math.min(...product.variants.map(v => Number(v.price))),
        maxPrice: Math.max(...product.variants.map(v => Number(v.price))),
        inStock: product.variants.some(v => v.stockQty > 0),
        totalStock: product.variants.reduce((sum, v) => sum + v.stockQty, 0),
      },
    });
  } catch (error) {
    console.error('Product detail API error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch product' } },
      { status: 500 }
    );
  }
}