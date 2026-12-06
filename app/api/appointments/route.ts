import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const appointmentSchema = z.object({
  type: z.enum(['CONSULTATION', 'DESIGN', 'REPAIR', 'GOLD_TESTING', 'APPRAISAL', 'VIDEO_CALL']),
  storeId: z.string().min(1, 'Store is required'),
  scheduledAt: z.string().datetime(),
  durationMinutes: z.number().int().positive().default(60),
  notes: z.string().optional(),
  products: z.array(z.string()).default([]),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status');
    const type = searchParams.get('type');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const where: any = { userId: session.user.id };
    if (status && status !== 'all') where.status = status;
    if (type && type !== 'all') where.type = type;
    if (startDate || endDate) {
      where.scheduledAt = {};
      if (startDate) where.scheduledAt.gte = new Date(startDate);
      if (endDate) where.scheduledAt.lte = new Date(endDate);
    }

    const [appointments, total] = await Promise.all([
      prisma.appointment.findMany({
        where,
        include: {
          store: { select: { id: true, name: true, city: true } },
          assignedStaff: { select: { id: true, name: true } },
        },
        orderBy: { scheduledAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.appointment.count({ where }),
    );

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
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const body = await request.json();
    const data = appointmentSchema.parse(body);

    const store = await prisma.store.findUnique({
      where: { id: data.storeId },
    });

    if (!store) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Store not found' } },
        { status: 404 }
      );
    }

    // Check for conflicting appointments
    const scheduledAt = new Date(data.scheduledAt);
    const endTime = new Date(scheduledAt.getTime() + data.durationMinutes * 60000);

    const conflictingAppointment = await prisma.appointment.findFirst({
      where: {
        storeId: data.storeId,
        scheduledAt: { lt: endTime },
        endTime: { gt: scheduledAt },
        status: { in: ['SCHEDULED', 'CONFIRMED', 'IN_PROGRESS'] },
      },
    });

    if (conflictingAppointment) {
      return NextResponse.json(
        { success: false, error: { code: 'CONFLICT', message: 'Time slot not available' } },
        { status: 409 }
      );
    }

    const appointment = await prisma.appointment.create({
      data: {
        ...data,
        userId: session.user.id,
        scheduledAt,
        status: 'SCHEDULED',
      },
      include: {
        store: { select: { id: true, name: true, city: true } },
        user: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
      },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        userId: session.user.id,
        type: 'APPOINTMENT_BOOKED',
        title: 'Appointment Confirmed',
        message: `Your ${data.type.toLowerCase()} appointment has been scheduled for ${scheduledAt.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} at ${scheduledAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}.`,
        data: { appointmentId: appointment.id },
        actionUrl: `/account/appointments/${appointment.id}`,
        priority: 'NORMAL',
      },
    });

    // Schedule reminder (would be handled by a job queue in production)
    // await scheduleReminder(appointment.id);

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
    console.error('Appointment creation error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to create appointment' } },
      { status: 500 }
    );
  }
}