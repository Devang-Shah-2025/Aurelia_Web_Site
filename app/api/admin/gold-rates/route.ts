import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const goldRateSchema = z.object({
  date: z.string().datetime(),
  metal: z.enum(['GOLD_24K', 'GOLD_22K', 'GOLD_18K', 'GOLD_14K', 'SILVER', 'PLATINUM']),
  purity: z.string(),
  buyPrice: z.number().positive(),
  sellPrice: z.number().positive(),
  source: z.enum(['MANUAL', 'API_BULLION', 'API_IBJA', 'API_MCX', 'API_LBMA']).default('MANUAL'),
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
    const metal = searchParams.get('metal');
    const purity = searchParams.get('purity');
    const source = searchParams.get('source');
    const date = searchParams.get('date');

    const where: any = {};
    if (metal) where.metal = metal;
    if (purity) where.purity = purity;
    if (source) where.source = source;
    if (date) where.date = new Date(date);

    const [goldRates, total] = await Promise.all([
      prisma.goldRate.findMany({
        where,
        orderBy: { date: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.goldRate.count({ where }),
    );

    return NextResponse.json({
      success: true,
      data: goldRates,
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
    console.error('Admin gold rates GET error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch gold rates' } },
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
    const data = z.object({
      date: z.string().datetime(),
      metal: z.enum(['GOLD_24K', 'GOLD_22K', 'GOLD_18K', 'GOLD_14K', 'SILVER', 'PLATINUM']),
      purity: z.string(),
      buyPrice: z.number().positive(),
      sellPrice: z.number().positive(),
      source: z.enum(['MANUAL', 'API_BULLION', 'API_IBJA', 'API_MCX', 'API_LBMA']).default('MANUAL'),
    }).parse(await request.json());

    // Check for duplicate
    const existing = await prisma.goldRate.findUnique({
      where: {
        date_metal_purity: {
          date: new Date(body.date),
          metal: body.metal,
          purity: body.purity,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: { code: 'CONFLICT', message: 'Gold rate for this date/metal/purity already exists' } },
        { status: 409 }
      );
    }

    const goldRate = await prisma.goldRate.create({
      data: {
        date: new Date(body.date),
        metal: body.metal,
        purity: body.purity,
        buyPrice: body.buyPrice,
        sellPrice: body.sellPrice,
        source: body.source,
      },
    });

    return NextResponse.json({
      success: true,
      data: goldRate,
      message: 'Gold rate created successfully',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid gold rate data', details: error.errors } },
        { status: 400 }
      );
    }
    console.error('Admin gold rate creation error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to create gold rate' } },
      { status: 500 }
    );
  }
}