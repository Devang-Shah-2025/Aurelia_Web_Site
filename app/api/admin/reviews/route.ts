import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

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
    const rating = searchParams.get('rating');
    const productId = searchParams.get('productId');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    const where: any = {};
    if (status === 'approved') where.isApproved = true;
    else if (status === 'pending') where.isApproved = false;
    if (rating) where.rating = parseInt(rating);
    if (productId) where.productId = productId;

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, avatar: true } },
          product: { select: { id: true, name: true, slug: true, images: { where: { type: 'MAIN' }, take: 1 } } },
          variant: { select: { metal: true, purity: true, size: true } },
        },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.review.count({ where }),
    );

    return NextResponse.json({
      success: true,
      data: reviews,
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
    console.error('Admin reviews GET error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch reviews' } },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Admin access required' } },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { id, isApproved, isFeatured, response, rejectionReason } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Review ID is required' } },
        { status: 400 }
      );
    }

    const review = await prisma.review.findUnique({ where: { id } });
    if (!review) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Review not found' } },
        { status: 404 }
      );
    }

    const updatedReview = await prisma.review.update({
      where: { id },
      data: {
        isApproved: isApproved ?? review.isApproved,
        isFeatured: isFeatured ?? review.isFeatured,
        response: response ?? review.response,
        respondedAt: response ? new Date() : review.respondedAt,
        respondedBy: response ? session.user.id : review.respondedBy,
        rejectionReason: rejectionReason ?? review.rejectionReason,
      },
      include: {
        user: { select: { name: true, email: true } },
        product: { select: { name: true, slug: true } },
      },
    );

    // Create notification for user if approved/rejected
    if (isApproved !== undefined && isApproved !== review.isApproved) {
      await prisma.notification.create({
        data: {
          userId: review.userId,
          type: isApproved ? 'REVIEW_APPROVED' : 'REVIEW_REJECTED',
          title: isApproved ? 'Review Approved' : 'Review Rejected',
          message: isApproved
            ? `Your review for "${(await prisma.product.findUnique({ where: { id: review.productId } }))?.name}" has been approved.`
            : `Your review was rejected. ${rejectionReason || 'Please ensure your review follows our guidelines.'}`,
          data: { reviewId: id },
          actionUrl: `/product/${(await prisma.product.findUnique({ where: { id: review.productId } }))?.slug}`,
          priority: 'NORMAL',
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: updatedReview,
      message: `Review ${isApproved ? 'approved' : 'updated'} successfully`,
    });
  } catch (error) {
    console.error('Admin review update error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update review' } },
      { status: 500 }
    );
  }
}