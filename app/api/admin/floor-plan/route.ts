import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const floorPlanSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  floor: z.number().int().min(0).max(10),
  version: z.number().int().min(1).default(1),
  width: z.number().int().min(100).max(5000),
  height: z.number().int().min(100).max(5000),
  scale: z.object({
    pixelsPerMeter: z.number().positive(),
    unit: z.enum(['m', 'ft']).default('m'),
  }),
  elements: z.array(z.object({
    id: z.string(),
    type: z.enum(['wall', 'door', 'window', 'room', 'furniture', 'dimension', 'text', 'stair']),
    x: z.number(),
    y: z.number(),
    width: z.number().positive(),
    height: z.number().positive(),
    rotation: z.number().default(0),
    style: z.object({
      fill: z.string().default('#C9A24B20'),
      stroke: z.string().default('#C9A24B'),
      strokeWidth: z.number().positive().default(2),
      fillOpacity: z.number().min(0).max(1).default(0.1),
      strokeDasharray: z.string().optional(),
    }),
    label: z.string().optional(),
    labelPosition: z.object({ x: z.number(), y: z.number() }).optional(),
    metadata: z.record(z.any()).optional(),
    layer: z.number().int().default(0),
    locked: z.boolean().default(false),
    visible: z.boolean().default(true),
  }).default([]),
  backgroundImage: z.string().url().optional(),
  gridSize: z.number().int().positive().default(20),
  snapToGrid: z.boolean().default(true),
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
    const floor = searchParams.get('floor');

    const where: any = {};
    if (floor !== null && floor !== undefined) where.floor = parseInt(floor);

    const floorPlans = await prisma.floorPlan.findMany({
      where,
      orderBy: [{ floor: 'asc' }, { version: 'desc' }],
    });

    return NextResponse.json({ success: true, data: floorPlans });
  } catch (error) {
    console.error('Admin floor plan GET error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch floor plans' } },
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
    const data = floorPlanSchema.parse(body);

    // Check if floor plan for this floor and version already exists
    const existing = await prisma.floorPlan.findUnique({
      where: { floor_version: { floor: data.floor, version: data.version } },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: { code: 'CONFLICT', message: 'Floor plan for this floor and version already exists' } },
        { status: 409 }
      );
    }

    const floorPlan = await prisma.floorPlan.create({
      data: {
        ...data,
        isPublished: false,
      },
    });

    return NextResponse.json({ success: true, data: floorPlan, message: 'Floor plan created successfully' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid floor plan data', details: error.errors } },
        { status: 400 }
      );
    }
    console.error('Admin floor plan creation error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to create floor plan' } },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Admin access required' } },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { id, ...data } = floorPlanSchema.partial().parse(body);

    const floorPlan = await prisma.floorPlan.update({
      where: { id },
      data,
    });

    return NextResponse.json({ success: true, data: floorPlan, message: 'Floor plan updated successfully' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid floor plan data', details: error.errors } },
        { status: 400 }
      );
    }
    console.error('Admin floor plan update error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update floor plan' } },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Admin access required' } },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Floor plan ID is required' } },
        { status: 400 }
      );
    }

    await prisma.floorPlan.delete({ where: { id } });

    return NextResponse.json({ success: true, message: 'Floor plan deleted successfully' });
  } catch (error) {
    console.error('Admin floor plan delete error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to delete floor plan' } },
      { status: 500 }
    );
  }
}