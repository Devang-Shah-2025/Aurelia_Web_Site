import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import argon2 from 'argon2';
import { z } from 'zod';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().regex(/^(\+91|91)?[6-9]\d{9}$/, 'Please enter a valid Indian phone number').optional().or(z.literal('')),
  password: z.string().min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
  confirmPassword: z.string(),
  terms: z.boolean().refine(val => val === true, 'You must accept the terms and conditions'),
  marketing: z.boolean().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = registerSchema.parse(body);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validated.email },
    });

    if (existingUser) {
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists' },
        { status: 400 }
      );
    }

    // Check phone if provided
    if (validated.phone) {
      const existingPhone = await prisma.user.findUnique({
        where: { phone: validated.phone },
      });

      if (existingPhone) {
        return NextResponse.json(
          { success: false, error: 'An account with this phone number already exists' },
          { status: 400 }
        );
      }
    }

    // Hash password
    const passwordHash = await argon2.hash(validated.password, {
      type: argon2.argon2id,
      memoryCost: 2 ** 16,
      timeCost: 3,
      parallelism: 1,
    });

    // Create user
    const user = await prisma.user.create({
      data: {
        name: validated.name,
        email: validated.email,
        phone: validated.phone || null,
        passwordHash,
        role: 'CUSTOMER',
        isActive: true,
        emailVerified: null, // Will be verified via email later
      },
    });

    // Create loyalty account
    await prisma.loyaltyAccount.create({
      data: {
        userId: user.id,
        tier: 'BRONZE',
        pointsBalance: 0,
        lifetimePoints: 0,
      },
    });

    // Create cart
    await prisma.cart.create({
      data: {
        userId: user.id,
      },
    });

    // Create wishlist
    await prisma.wishlist.create({
      data: {
        userId: user.id,
        name: 'My Wishlist',
      },
    });

    // Create loyalty transaction for signup bonus
    await prisma.loyaltyTransaction.create({
      data: {
        accountId: (await prisma.loyaltyAccount.findUnique({ where: { userId: user.id } }))!.id,
        type: 'BONUS',
        points: 500,
        balanceAfter: 500,
        description: 'Welcome bonus for new account',
        referenceType: 'SIGNUP',
      },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        userId: user.id,
        type: 'SYSTEM',
        title: 'Welcome to AURELIA JEWELS!',
        message: 'Welcome to the family! You\'ve received 500 bonus loyalty points as a welcome gift.',
        data: { bonusPoints: 500 },
        actionUrl: '/account/loyalty',
        priority: 'NORMAL',
      },
    );

    // Log audit
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'CREATE',
        entityType: 'USER',
        entityId: user.id,
        newData: { email: validated.email, name: validated.name },
        metadata: { source: 'registration' },
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Account created successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Registration error:', error);
    return NextResponse.json(
      { success: false, error: 'Registration failed. Please try again.' },
      { status: 500 }
    );
  }
}