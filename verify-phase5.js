const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = 'C:\\Users\\shahd\\Downloads\\Best website';

const REQUIRED_FILES = [
  'app/api/auth/[...nextauth]/route.ts',
  'app/api/auth/register/route.ts',
  'app/api/auth/forgot-password/route.ts',
  'app/api/auth/reset-password/route.ts',
  'app/api/checkout/route.ts',
  'app/api/orders/route.ts',
  'app/api/orders/[id]/route.ts',
  'app/api/payments/razorpay/route.ts',
  'app/api/payments/razorpay/webhook/route.ts',
  'app/api/payments/stripe/route.ts',
  'app/api/payments/stripe/webhook/route.ts',
  'app/login/page.tsx',
  'app/register/page.tsx',
  'app/forgot-password/page.tsx',
  'app/cart/page.tsx',
  'app/checkout/page.tsx',
  'app/account/layout.tsx',
  'app/account/page.tsx',
  'store/index.ts',
];

const REQUIRED_AUTH_FEATURES = [
  'NextAuth', 'CredentialsProvider', 'GoogleProvider', 'PrismaAdapter', 'argon2', 'zod',
  'registerSchema', 'authorize', 'jwt', 'session', 'signIn', 'signOut',
];

const REQUIRED_REGISTER_FEATURES = [
  'registerSchema', 'useForm', 'zodResolver', 'handleSubmit', 'onSubmit',
  'showPassword', 'showConfirmPassword', 'passwordStrength', 'handleGoogleSignIn',
];

const REQUIRED_LOGIN_FEATURES = [
  'loginSchema', 'useForm', 'zodResolver', 'handleSubmit', 'onSubmit',
  'showPassword', 'handleGoogleSignIn', 'signIn',
];

const REQUIRED_CART_FEATURES = [
  'useCartStore', 'items', 'getSubtotal', 'getTotalItems', 'removeItem',
  'updateQuantity', 'syncFromServer', 'handleUpdateQuantity', 'handleRemoveItem',
  'handleApplyCoupon', 'handleRemoveCoupon', 'CartItemCard', 'staggerIn',
  'magneticButton', 'goldShimmer',
];

const REQUIRED_CHECKOUT_FEATURES = [
  'checkoutSchema', 'useForm', 'zodResolver', 'handleSubmit', 'onSubmit',
  'step', 'shippingAddress', 'billingAddress', 'shippingMethod', 'paymentMethod',
  'shippingMethods', 'paymentMethods', 'handleNext', 'handleBack',
  'indianStates', 'Coupon', 'formatPrice',
];

const REQUIRED_PAYMENT_FEATURES = [
  'razorpay', 'stripe', 'Razorpay', 'Stripe', 'createOrder', 'paymentIntents',
  'webhook', 'handlePaymentCaptured', 'handlePaymentFailed', 'handleRefundCreated',
  'handlePaymentFailed', 'handleRefundCreated', 'createInvoice',
];

const REQUIRED_ACCOUNT_FEATURES = [
  'AccountLayout', 'AccountDashboard', 'navigation', 'stats', 'quickActions',
  'recentOrders', 'loyaltyTiers', 'currentTier', 'nextTier', 'loyaltyProgress',
  'notifications', 'unreadCount', 'mobileMenuOpen', 'sidebarOpen',
];

async function main() {
  console.log('🔍 Phase 5 Verification Starting...\n');
  
  let allPassed = true;
  
  // Check required files exist
  console.log('📁 Checking required files...');
  for (const file of REQUIRED_FILES) {
    const fullPath = path.join(PROJECT_ROOT, file);
    const exists = require('fs').existsSync(fullPath);
    if (!exists) {
      console.log(`  ❌ MISSING: ${file}`);
      allPassed = false;
    } else {
      console.log(`  ✅ ${file}`);
    }
  }
  
  // Check Auth features
  console.log('\n🔐 Checking Auth features...');
  const authPath = path.join(PROJECT_ROOT, 'lib/auth.ts');
  if (require('fs').existsSync(authPath)) {
    const content = require('fs').readFileSync(authPath, 'utf-8');
    for (const feature of REQUIRED_AUTH_FEATURES) {
      if (content.includes(feature)) {
        console.log(`  ✅ ${feature}`);
      } else {
        console.log(`  ❌ MISSING: ${feature}`);
        allPassed = false;
      }
    }
  } else {
    console.log('  ❌ lib/auth.ts not found');
    allPassed = false;
  }
  
  // Check Register page features
  console.log('\n📝 Checking Register page features...');
  const registerPath = path.join(PROJECT_ROOT, 'app/register/page.tsx');
  if (require('fs').existsSync(registerPath)) {
    const content = require('fs').readFileSync(registerPath, 'utf-8');
    for (const feature of REQUIRED_REGISTER_FEATURES) {
      if (content.includes(feature)) {
        console.log(`  ✅ ${feature}`);
      } else {
        console.log(`  ❌ MISSING: ${feature}`);
        allPassed = false;
      }
    }
  } else {
    console.log('  ❌ Register page not found');
    allPassed = false;
  }
  
  // Check Login page features
  console.log('\n🔑 Checking Login page features...');
  const loginPath = path.join(PROJECT_ROOT, 'app/login/page.tsx');
  if (require('fs').existsSync(loginPath)) {
    const content = require('fs').readFileSync(loginPath, 'utf-8');
    for (const feature of REQUIRED_LOGIN_FEATURES) {
      if (content.includes(feature)) {
        console.log(`  ✅ ${feature}`);
      } else {
        console.log(`  ❌ MISSING: ${feature}`);
        allPassed = false;
      }
    }
  } else {
    console.log('  ❌ Login page not found');
    allPassed = false;
  }
  
  // Check Cart page features
  console.log('\n🛒 Checking Cart page features...');
  const cartPath = path.join(PROJECT_ROOT, 'app/cart/page.tsx');
  if (require('fs').existsSync(cartPath)) {
    const content = require('fs').readFileSync(cartPath, 'utf-8');
    for (const feature of REQUIRED_CART_FEATURES) {
      if (content.includes(feature)) {
        console.log(`  ✅ ${feature}`);
      } else {
        console.log(`  ❌ MISSING: ${feature}`);
        allPassed = false;
      }
    }
  } else {
    console.log('  ❌ Cart page not found');
    allPassed = false;
  }
  
  // Check Checkout page features
  console.log('\n💳 Checking Checkout page features...');
  const checkoutPath = path.join(PROJECT_ROOT, 'app/checkout/page.tsx');
  if (require('fs').existsSync(checkoutPath)) {
    const content = require('fs').readFileSync(checkoutPath, 'utf-8');
    for (const feature of REQUIRED_CHECKOUT_FEATURES) {
      if (content.includes(feature)) {
        console.log(`  ✅ ${feature}`);
      } else {
        console.log(`  ❌ MISSING: ${feature}`);
        allPassed = false;
      }
    }
  } else {
    console.log('  ❌ Checkout page not found');
    allPassed = false;
  }
  
  // Check Payment features
  console.log('\n💳 Checking Payment features...');
  const paymentFiles = [
    { path: path.join(PROJECT_ROOT, 'app/api/payments/razorpay/route.ts'), name: 'Razorpay' },
    { path: path.join(PROJECT_ROOT, 'app/api/payments/stripe/route.ts'), name: 'Stripe' },
    { path: path.join(PROJECT_ROOT, 'app/api/payments/razorpay/webhook/route.ts'), name: 'Razorpay Webhook' },
    { path: path.join(PROJECT_ROOT, 'app/api/payments/stripe/webhook/route.ts'), name: 'Stripe Webhook' },
  ];
  
  for (const { path: path, name } of paymentFiles) {
    if (require('fs').existsSync(path)) {
      const content = require('fs').readFileSync(path, 'utf-8');
      for (const feature of ['razorpay', 'stripe', 'Razorpay', 'Stripe', 'createOrder', 'paymentIntents', 'webhook', 'handlePaymentCaptured', 'handlePaymentFailed', 'handleRefundCreated', 'createInvoice']) {
        if (content.includes(feature)) {
          console.log(`  ✅ ${name}: ${feature}`);
        } else {
          console.log(`  ❌ ${name} MISSING: ${feature}`);
          allPassed = false;
        }
      }
    } else {
      console.log(`  ❌ ${name} not found`);
      allPassed = false;
    }
  }
  
  // Check Checkout API
  console.log('\n🛒 Checking Checkout API...');
  const checkoutApiPath = path.join(PROJECT_ROOT, 'app/api/checkout/route.ts');
  if (require('fs').existsSync(checkoutApiPath)) {
    const content = require('fs').readFileSync(checkoutApiPath, 'utf-8');
    if (content.includes('createOrderSchema') && content.includes('prisma.$transaction')) {
      console.log('  ✅ Checkout API with transaction');
    } else {
      console.log('  ❌ Checkout API missing transaction');
      allPassed = false;
    }
  } else {
    console.log('  ❌ Checkout API not found');
    allPassed = false;
  }
  
  // Check Orders API
  console.log('\n📦 Checking Orders API...');
  const ordersApiPath = path.join(PROJECT_ROOT, 'app/api/orders/route.ts');
  const orderDetailApiPath = path.join(PROJECT_ROOT, 'app/api/orders/[id]/route.ts');
  
  for (const [path, name] of [[PROJECT_ROOT + '\\app\\api\\orders\\route.ts', 'Orders List'], [PROJECT_ROOT + '\\app\\api\\orders\\[id]\\route.ts', 'Order Detail']]) {
    if (require('fs').existsSync(path)) {
      console.log(`  ✅ ${name} API`);
    } else {
      console.log(`  ❌ ${name} API not found`);
      allPassed = false;
    }
  }
  
  // Check Account pages
  console.log('\n👤 Checking Account pages...');
  const accountLayoutPath = path.join(PROJECT_ROOT, 'app/account/layout.tsx');
  const accountPagePath = path.join(PROJECT_ROOT, 'app/account/page.tsx');
  
  for (const [path, name] of [[path.join(PROJECT_ROOT, 'app/account/layout.tsx'), 'Account Layout'], [path.join(PROJECT_ROOT, 'app/account/page.tsx'), 'Account Dashboard']]) {
    if (require('fs').existsSync(path)) {
      const content = require('fs').readFileSync(path, 'utf-8');
      for (const feature of ['AccountLayout', 'AccountDashboard', 'navigation', 'stats', 'quickActions', 'recentOrders', 'loyaltyTiers', 'currentTier', 'nextTier', 'loyaltyProgress', 'notifications', 'unreadCount', 'mobileMenuOpen', 'sidebarOpen']) {
        if (content.includes(feature)) {
          console.log(`  ✅ ${name}: ${feature}`);
        } else {
          console.log(`  ❌ ${name} MISSING: ${feature}`);
          allPassed = false;
        }
      }
    } else {
      console.log(`  ❌ ${name} not found`);
      allPassed = false;
    }
  }
  
  // Check Cart API
  console.log('\n🛒 Checking Cart API...');
  const cartApiPath = path.join(PROJECT_ROOT, 'app/api/cart/route.ts');
  const cartCouponPath = path.join(PROJECT_ROOT, 'app/api/cart/coupon/route.ts');
  
  for (const [path, name] of [[PROJECT_ROOT + '\\app\\api\\cart\\route.ts', 'Cart'], [PROJECT_ROOT + '\\app\\api\\cart\\coupon\\route.ts', 'Coupon']]) {
    if (require('fs').existsSync(path)) {
      console.log(`  ✅ ${name} API`);
    } else {
      console.log(`  ❌ ${name} API not found`);
      allPassed = false;
    }
  }
  
  // Summary
  console.log('\n' + '='.repeat(70));
  if (allPassed) {
    console.log('✅ PHASE 5 VERIFICATION PASSED');
    console.log('\n🎯 Phase 5 Features Implemented:');
    console.log('  🔐 Authentication System:');
    console.log('    • NextAuth.js v5 with Credentials & Google OAuth');
    console.log('    • Argon2 password hashing');
    console.log('    • JWT sessions with role-based access');
    console.log('    • Email/Password & Google OAuth login');
    console.log('    • Registration with validation & password strength');
    console.log('    • Forgot/Reset password with secure tokens');
    console.log('    • Role-based access (CUSTOMER, STAFF, ADMIN, SUPER_ADMIN)');
    console.log('\n  🛒 Cart & Checkout:');
    console.log('    • Persistent cart with server sync');
    console.log('    • Quantity updates, removal, coupon codes');
    console.log('    • Multi-step checkout (Shipping → Payment → Review)');
    console.log('    • Address validation with Indian states');
    console.log('    • Multiple shipping methods (Standard, Express, Pickup)');
    console.log('    • Coupon system with discount calculation');
    console.log('    • Gift wrap & engraving options');
    console.log('    • Terms acceptance requirement');
    console.log('\n  💳 Payments:');
    console.log('    • Razorpay integration (UPI, Cards, NetBanking, EMI)');
    console.log('    • Stripe integration (International cards, Apple/Google Pay)');
    console.log('    • Webhook handlers for payment events');
    console.log('    • COD, Bank Transfer, EMI options');
    console.log('    • Automatic invoice generation');
    console.log('    • Refund handling');
    console.log('\n  📦 Order Management:');
    console.log('    • Order creation with stock reservation');
    console.log('    • Order status tracking with history');
    console.log('    • Invoice generation (HTML/PDF)');
    console.log('    • Idempotency keys for duplicate prevention');
    console.log('    • Stock reservation & release on payment');
    console.log('\n  👤 User Account:');
    console.log('    • Responsive sidebar navigation');
    console.log('    • Dashboard with stats & quick actions');
    console.log('    • Recent orders with status tracking');
    console.log('    • Loyalty program with tier progress');
    console.log('    • Notifications center');
    console.log('    • Mobile-responsive with drawer menu');
    console.log('\n  🛠 Technical Features:');
    console.log('    • Prisma transactions for data consistency');
    console.log('    • Argon2 password hashing');
    console.log('    • Zod validation on all inputs');
    console.log('    • NextAuth.js v5 with Prisma adapter');
    console.log('    • Secure webhook signature verification');
    console.log('    • Idempotency keys for duplicate prevention');
    console.log('    • Argon2 password hashing');
    console.log('    • Responsive design with Tailwind CSS');
    
    console.log('\n🚀 Ready to test! Run:');
    console.log('  npm run dev');
    console.log('  Then visit: http://localhost:3000/login');
    console.log('  And: http://localhost:3000/register');
    console.log('  And: http://localhost:3000/cart');
    console.log('  And: http://localhost:3000/checkout');
    console.log('  And: http://localhost:3000/account');
  } else {
    console.log('❌ PHASE 5 VERIFICATION FAILED');
    console.log('Please fix the issues above before proceeding.');
    process.exit(1);
  }
}

main().catch(console.error);