import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const appointmentSchema = z.object({
  userId: z.string().min(1, 'User is required'),
  storeId: z.string().min(1, 'Store is required'),
  type: z.enum(['CONSULTATION', 'DESIGN', 'REPAIR', 'GOLD_TESTING', 'APPRAISAL', 'VIDEO_CALL']),
  scheduledAt: z.string().datetime(),
  durationMinutes: z.number().int().positive().default(60),
  notes: z.string().optional(),
  products: z.array(z.string()).default([]),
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
    const status = searchParams.get('status');
    const type = searchParams.get('type');
    const storeId = searchParams.get('storeId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const where: any = {};
    if (status && status !== 'all') where.status = status;
    if (type && type !== 'all') where.type = type;
    if (storeId) where.storeId = storeId;
    if (startDate || endDate) {
      where.scheduledAt = {};
      if (startDate) where.scheduledAt.gte = new Date(startDate);
      if (endDate) where.scheduledAt.lte = new Date(endDate);
    }

    const [appointments, total] = await Promise.all([
      prisma.appointment.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
          store: { select: { id: true, name: true, city: true } },
          assignedStaff: { select: { id: true, name: true } },
        },
        orderBy: { scheduledAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.appointment.count({ where }),
    });

    return NextResponse.json({
      success: true,
      data: appointments,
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
    console.error('Admin appointments GET error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch appointments' } },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user || !['ADMIN', 'SUPER_ADMIN', 'STAFF'].includes(session.user.role)) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Admin access required' } },
        { status: 401 }
      );
    }

    const body = await request.json();
    const data = appointmentSchema.parse(body);

    const appointment = await prisma.appointment.create({
      data: {
        ...data,
        scheduledAt: new Date(data.scheduledAt),
        status: 'SCHEDULED',
      },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
        store: { select: { id: true, name: true, city: true } },
      },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        userId: data.userId,
        type: 'APPOINTMENT_BOOKED',
        title: 'Appointment Confirmed',
        message: `Your ${data.type.toLowerCase()} appointment has been scheduled for ${new Date(data.scheduledAt).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`,
        data: { appointmentId: (await prisma.appointment.findFirst({ where: { userId: data.userId, scheduledAt: new Date(data.scheduledAt) } }))?.id },
        actionUrl: `/account/appointments`,
        priority: 'NORMAL',
      },
    });

    return NextResponse.json({
      success: true,
      data: appointment,
      message: 'Appointment scheduled successfully',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid appointment data', details: error.errors } },
        { status: 400 }
      );
    }
    console.error('Admin appointment creation error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to create appointment' } },
      { status: 500 }
    );
  }
}