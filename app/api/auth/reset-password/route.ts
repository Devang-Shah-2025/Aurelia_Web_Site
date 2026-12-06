import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import argon2 from 'argon2';
import crypto from 'crypto';
import { z } from 'zod';

const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: z.string().min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = resetPasswordSchema.parse(body);

    // Hash the token to compare with stored hash
    const tokenHash = crypto.createHash('sha256').update(validated.token).digest('hex');

    // Find valid token
    const verificationToken = await prisma.verificationToken.findUnique({
      where: { token: validated.token }, // We store the raw token as identifier
    });

    // Actually, we need to check by hashed token
    const tokens = await prisma.verificationToken.findMany({
      where: {
        identifier: { not: '' }, // We'll filter manually
      },
    });

    // Find token by comparing hashes
    let validToken = null;
    for (const token of tokens) {
      const hash = crypto.createHash('sha256').update(token.token).digest('hex');
      if (hash === crypto.createHash('sha256').update(validated.token).digest('hex')) {
        validToken = token;
        break;
      }
    }

    if (!validToken || validToken.expires < new Date()) {
      return NextResponse.json(
        { success: false, error: 'Invalid or expired reset token' },
        { status: 400 }
      );
    }

    // Hash new password
    const passwordHash = await argon2.hash(validated.password, {
      type: argon2.argon2id,
      memoryCost: 2 ** 16,
      timeCost: 3,
      parallelism: 1,
    });

    // Update user password
    await prisma.user.update({
      where: { id: validToken.identifier },
      data: {
        passwordHash,
      },
    });

    // Delete used token
    await prisma.verificationToken.delete({
      where: { id: validToken.id },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        userId: validToken.identifier,
        action: 'UPDATE',
        entityType: 'USER',
        entityId: validToken.identifier,
        metadata: { action: 'password_reset' },
      },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        userId: validToken.identifier,
        type: 'SYSTEM',
        title: 'Password Changed',
        message: 'Your password has been successfully reset.',
        priority: 'HIGH',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Password has been reset successfully',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid password', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Reset password error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to reset password' },
      { status: 500 }
    );
  }
}