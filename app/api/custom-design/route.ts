import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const customDesignSchema = z.object({
  category: z.enum(['RING', 'NECKLACE', 'EARRINGS', 'BRACELET', 'PENDANT', 'BROOCH', 'ANKLET', 'OTHER']),
  description: z.string().min(50, 'Please provide a detailed description (at least 50 characters)'),
  inspirationImages: z.array(z.instanceof(File)).min(1, 'At least one inspiration image is required').max(5, 'Maximum 5 images'),
  budgetMin: z.number().min(10000, 'Minimum budget ₹10,000').optional(),
  budgetMax: z.number().min(10000).optional(),
  preferredMetal: z.enum(['YELLOW_GOLD', 'WHITE_GOLD', 'ROSE_GOLD', 'PLATINUM']).optional(),
  preferredPurity: z.enum(['14K', '18K', '22K', '24K', '925', '950']).optional(),
  preferredStones: z.array(z.string()).optional(),
  occasion: z.enum(['ENGAGEMENT', 'WEDDING', 'ANNIVERSARY', 'BIRTHDAY', 'PERSONAL', 'GIFT', 'OTHER']).optional(),
  requiredBy: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    
    // Parse form data
    const data: any = {};
    for (const [key, value] of formData.entries()) {
      if (key === 'inspirationImages') {
        // Handle file uploads
        continue;
      }
      try {
        data[key] = JSON.parse(value);
      } catch {
        data[key] = value;
      }
    }

    // Validate required fields
    const validated = z.object({
      category: z.enum(['RING', 'NECKLACE', 'EARRINGS', 'BRACELET', 'PENDANT', 'BROOCH', 'ANKLET', 'OTHER']),
      description: z.string().min(50),
      budgetMin: z.number().min(10000).optional(),
      budgetMax: z.number().min(10000).optional(),
      preferredMetal: z.enum(['YELLOW_GOLD', 'WHITE_GOLD', 'ROSE_GOLD', 'PLATINUM']).optional(),
      preferredPurity: z.enum(['14K', '18K', '22K', '24K', '925', '950']).optional(),
      preferredStones: z.array(z.string()).optional(),
      occasion: z.enum(['ENGAGEMENT', 'WEDDING', 'ANNIVERSARY', 'BIRTHDAY', 'PERSONAL', 'GIFT', 'OTHER']).optional(),
      requiredBy: z.string().optional(),
    }).parse(data);

    // Create custom design request
    const requestNumber = `CRQ-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const customRequest = await prisma.customRequest.create({
      data: {
        requestNumber,
        userId: session.user.id,
        status: 'SUBMITTED',
        category: data.category,
        description: data.description,
        inspirationImages: [], // Would be populated after file uploads
        budgetMin: data.budgetMin,
        budgetMax: data.budgetMax,
        preferredMetal: data.preferredMetal,
        preferredPurity: data.preferredPurity,
        preferredStones: data.preferredStones,
        occasion: data.occasion,
        requiredBy: data.requiredBy ? new Date(data.requiredBy) : null,
        notes: `Custom design request submitted via website`,
      },
    });

    // Handle file uploads
    const formData = await request.formData();
    const images = formData.getAll('inspirationImages') as File[];
    
    if (images.length > 0) {
      // In production, upload to cloud storage (S3, Cloudinary, etc.)
      // For now, we'll just store the file names
      const imageNames = images.map(f => f.name);
      await prisma.customRequest.update({
        where: { id: customRequest.id },
        data: { inspirationImages: imageNames },
      });
    }

    // Create notification
    await prisma.notification.create({
      data: {
        userId: session.user.id,
        type: 'CUSTOM_REQUEST_UPDATE',
        title: 'Custom Design Request Submitted',
        message: `Your custom design request ${customRequest.requestNumber} has been received. Our design team will review and contact you within 24-48 hours.`,
        data: { requestId: customRequest.id },
        actionUrl: `/account/custom-design/${customRequest.id}`,
        priority: 'NORMAL',
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        requestNumber: customRequest.requestNumber,
        id: customRequest.id,
        status: 'SUBMITTED',
      },
      message: 'Custom design request submitted successfully',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid request data', details: error.errors } },
        { status: 400 }
      );
    }
    console.error('Custom design request error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to submit custom design request' } },
      { status: 500 }
    );
  }
}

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

    const where: any = { userId: session.user.id };
    if (status) where.status = status;

    const [requests, total] = await Promise.all([
      prisma.customRequest.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          assignedDesigner: { select: { id: true, name: true, email: true } },
        },
      }),
      prisma.customRequest.count({ where }),
    });

    return NextResponse.json({
      success: true,
      data: requests,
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
    console.error('Custom design requests GET error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch custom design requests' } },
      { status: 500 }
    );
  }
}