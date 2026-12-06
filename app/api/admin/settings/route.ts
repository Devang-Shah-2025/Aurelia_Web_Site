import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const settingsSchema = z.object({
  // General
  siteName: z.string().min(2).optional(),
  tagline: z.string().optional(),
  description: z.string().optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().optional(),
  supportEmail: z.string().email().optional(),
  addressLine1: z.string().optional(),
  addressLine2: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().default('IN'),
  socialLinks: z.record(z.string().url()).optional(),

  // Branding
  logoLight: z.string().url().optional(),
  logoDark: z.string().url().optional(),
  favicon: z.string().url().optional(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  backgroundColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  foregroundColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  displayFont: z.string().optional(),
  bodyFont: z.string().optional(),
  baseFontSize: z.string().optional(),

  // Payments
  razorpayKeyId: z.string().optional(),
  razorpayKeySecret: z.string().optional(),
  razorpayWebhookSecret: z.string().optional(),
  stripePublishableKey: z.string().optional(),
  stripeSecretKey: z.string().optional(),
  stripeWebhookSecret: z.string().optional(),
  codEnabled: z.boolean().optional(),
  bankTransferEnabled: z.boolean().optional(),
  emiEnabled: z.boolean().optional(),

  // Shipping
  freeShippingThreshold: z.number().int().nonnegative().optional(),
  standardShippingCost: z.number().int().nonnegative().optional(),
  expressShippingCost: z.number().int().nonnegative().optional(),
  pickupEnabled: z.boolean().optional(),

  // Tax
  gstRates: z.record(z.object({
    cgst: z.number().min(0).max(100),
    sgst: z.number().min(0).max(100),
    igst: z.number().min(0).max(100),
  })).optional(),
  taxExemptExports: z.boolean().optional(),
  taxExemptSEZ: z.boolean().optional(),
  autoCalculateTCS: z.boolean().optional(),

  // Notifications
  emailNotifications: z.record(z.boolean()).optional(),
  smsNotifications: z.record(z.boolean()).optional(),
  pushNotifications: z.record(z.boolean()).optional(),

  // Security
  require2FAAdmins: z.boolean().optional(),
  require2FACustomers: z.boolean().optional(),
  enforceStrongPasswords: z.boolean().optional(),
  sessionTimeoutMinutes: z.number().int().min(5).max(1440).optional(),
  maxConcurrentSessions: z.number().int().min(1).max(20).optional(),
  invalidateOnPasswordChange: z.boolean().optional(),
  ipWhitelistEnabled: z.boolean().optional(),
  geoBlockingEnabled: z.boolean().optional(),
  auditLoggingEnabled: z.boolean().optional(),

  // SEO
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  seoKeywords: z.string().optional(),
  canonicalUrl: z.string().url().optional(),
  ogTitle: z.string().optional(),
  ogDescription: z.string().optional(),
  ogImage: z.string().url().optional(),
  twitterHandle: z.string().optional(),
  jsonLdEnabled: z.boolean().optional(),
  productSchemaEnabled: z.boolean().optional(),
  organizationSchemaEnabled: z.boolean().optional(),
  breadcrumbSchemaEnabled: z.boolean().optional(),
  sitemapEnabled: z.boolean().optional(),
  robotsEnabled: z.boolean().optional(),
  sitemapFrequency: z.enum(['hourly', 'daily', 'weekly']).optional(),

  // Localization
  defaultLanguage: z.string().optional(),
  supportedLanguages: z.array(z.string()).optional(),
  defaultCurrency: z.string().optional(),
  supportedCurrencies: z.array(z.string()).optional(),
  timezone: z.string().optional(),
  dateFormat: z.string().optional(),
  numberFormat: z.string().optional(),

  // Advanced
  apiRateLimit: z.number().int().positive().optional(),
  webhookTimeout: z.number().int().positive().optional(),
  apiEnabled: z.boolean().optional(),
  webhooksEnabled: z.boolean().optional(),
  cacheTTL: z.number().int().positive().optional(),
  staticCacheTTL: z.number().int().positive().optional(),
  cdnEnabled: z.boolean().optional,
  maintenanceMode: z.boolean().optional(),
  maintenanceMessage: z.string().optional(),
  maintenanceRetryAfter: z.number().int().positive().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Admin access required' } },
        { status: 401 }
      );
    }

    // Fetch all settings from database
    const settings = await prisma.systemConfig.findMany({
      where: { isPublic: false },
    });

    // Also fetch public settings for reference
    const publicSettings = await prisma.systemConfig.findMany({
      where: { isPublic: true },
    });

    // Combine into a single object
    const settingsObj: Record<string, any> = {};
    for (const setting of [...settings, ...publicSettings]) {
      settingsObj[setting.key] = setting.value;
    }

    return NextResponse.json({
      success: true,
      data: settingsObj,
    });
  } catch (error) {
    console.error('Admin settings GET error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch settings' } },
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
    const data = settingsSchema.parse(body);

    // Update settings in database
    const updates = Object.entries(data).map(([key, value]) =>
      prisma.systemConfig.upsert({
        where: { key },
        update: { value, updatedAt: new Date() },
        create: { key, value, isPublic: false, description: `Admin setting: ${key}` },
      })
    );

    await prisma.$transaction(updates);

    // Log audit
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'UPDATE',
        entityType: 'SYSTEM_CONFIG',
        entityId: 'bulk',
        newData: data,
        metadata: { source: 'admin_settings' },
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Settings updated successfully',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid settings data', details: error.errors } },
        { status: 400 }
      );
    }
    console.error('Admin settings update error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update settings' } },
      { status: 500 }
    );
  }
}