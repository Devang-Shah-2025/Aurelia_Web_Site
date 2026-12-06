import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia',
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('stripe-signature');

    if (!signature) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_SIGNATURE', message: 'Missing signature' } },
        { status: 400 }
      );
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(
        body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET!
      );
    } catch (err) {
      console.error('Stripe webhook signature verification failed:', err);
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_SIGNATURE', message: 'Invalid signature' } },
        { status: 400 }
      );
    }

    // Handle events
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentSucceeded(event.data.object as Stripe.PaymentIntent);
        break;
      case 'payment_intent.payment_failed':
        await handlePaymentFailed(event.data.object as Stripe.PaymentIntent);
        break;
      case 'charge.refunded':
        await handleRefundCreated(event.data.object as Stripe.Charge);
        break;
      case 'payment_intent.canceled':
        await handlePaymentCanceled(event.data.object as Stripe.PaymentIntent);
        break;
      default:
        console.log(`Unhandled Stripe event: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Stripe webhook error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Webhook processing failed' } },
      { status: 500 }
    );
  }
}

async function handlePaymentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  const paymentRecord = await prisma.payment.findFirst({
    where: { providerPaymentId: paymentIntent.id },
    include: { order: true },
  });

  if (!paymentRecord) {
    console.error(`Payment record not found for Stripe payment intent: ${paymentIntent.id}`);
    return;
  }

  // Update payment record
  await prisma.payment.update({
    where: { id: paymentRecord.id },
    data: {
      status: 'CAPTURED',
      method: paymentIntent.payment_method_types?.[0]?.toUpperCase(),
      capturedAt: new Date(),
      providerResponse: paymentIntent,
    },
  });

  // Update order status
  await prisma.order.update({
    where: { id: paymentRecord.orderId },
    data: { status: 'CONFIRMED' },
  });

  // Create status history
  await prisma.orderStatusHistory.create({
    data: {
      orderId: paymentRecord.orderId,
      status: 'CONFIRMED',
      note: `Payment captured via Stripe (${paymentIntent.payment_method_types?.[0]})`,
      changedBy: 'system',
    },
  });

  // Release reserved stock and decrement actual stock
  const orderItems = await prisma.orderItem.findMany({
    where: { orderId: paymentRecord.orderId },
  });

  for (const item of orderItems) {
    await prisma.productVariant.update({
      where: { id: item.variantId },
      data: {
        stockQty: { decrement: item.quantity },
        reservedQty: { decrement: item.quantity },
      },
    });
  }

  // Create invoice
  await createInvoice(paymentRecord.orderId);

  console.log(`Order ${paymentRecord.order.orderNumber} confirmed via Stripe`);
}

async function handlePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
  const paymentRecord = await prisma.payment.findFirst({
    where: { providerPaymentId: paymentIntent.id },
    include: { order: true },
  });

  if (!paymentRecord) return;

  await prisma.payment.update({
    where: { id: paymentRecord.id },
    data: {
      status: 'FAILED',
      failureReason: paymentIntent.last_payment_error?.message,
      providerResponse: paymentIntent,
    },
  });

  // Release reserved stock
  const orderItems = await prisma.orderItem.findMany({
    where: { orderId: paymentRecord.orderId },
  });

  for (const item of orderItems) {
    await prisma.productVariant.update({
      where: { id: item.variantId },
      data: { reservedQty: { decrement: item.quantity } },
    });
  }

  await prisma.order.update({
    where: { id: paymentRecord.orderId },
    data: { status: 'CANCELLED' },
  });

  await prisma.orderStatusHistory.create({
    data: {
      orderId: paymentRecord.orderId,
      status: 'CANCELLED',
      note: `Payment failed: ${paymentIntent.last_payment_error?.message}`,
      changedBy: 'system',
    },
  });
}

async function handleRefundCreated(charge: Stripe.Charge) {
  if (!charge.refunded) return;

  const paymentRecord = await prisma.payment.findFirst({
    where: { providerPaymentId: charge.payment_intent as string },
  });

  if (!paymentRecord) return;

  // Find the refund
  const refunds = await stripe.refunds.list({ charge: charge.id, limit: 1 });
  const refund = refunds.data[0];

  if (!refund) return;

  await prisma.refund.create({
    data: {
      paymentId: paymentRecord.id,
      amount: refund.amount / 100,
      reason: refund.reason || 'Customer request',
      status: refund.status === 'succeeded' ? 'PROCESSED' : 'PENDING',
      providerRefundId: refund.id,
      providerResponse: refund,
      processedAt: refund.status === 'succeeded' ? new Date() : null,
    },
  });

  await prisma.payment.update({
    where: { id: paymentRecord.id },
    data: { refundedAmount: { increment: refund.amount / 100 } },
  });
}

async function handlePaymentCanceled(paymentIntent: Stripe.PaymentIntent) {
  const paymentRecord = await prisma.payment.findFirst({
    where: { providerPaymentId: paymentIntent.id },
    include: { order: true },
  });

  if (!paymentRecord) return;

  await prisma.payment.update({
    where: { id: paymentRecord.id },
    data: { status: 'VOIDED' },
  });

  // Release reserved stock
  const orderItems = await prisma.orderItem.findMany({
    where: { orderId: paymentRecord.orderId },
  });

  for (const item of orderItems) {
    await prisma.productVariant.update({
      where: { id: item.variantId },
      data: { reservedQty: { decrement: item.quantity } },
    });
  }

  await prisma.order.update({
    where: { id: paymentRecord.orderId },
    data: { status: 'CANCELLED' },
  });

  await prisma.orderStatusHistory.create({
    data: {
      orderId: paymentRecord.orderId,
      status: 'CANCELLED',
      note: 'Payment canceled by customer',
      changedBy: 'system',
    },
  });
}

async function createInvoice(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: { include: { product: true, variant: true } },
      user: true,
    },
  });

  if (!order) return;

  const invoiceNumber = `INV-${order.orderNumber}`;
  const htmlContent = generateInvoiceHTML(order);

  await prisma.invoice.create({
    data: {
      orderId: order.id,
      invoiceNumber,
      htmlContent,
      generatedAt: new Date(),
    },
  );
}

function generateInvoiceHTML(order: any): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Invoice ${order.invoiceNumber}</title>
      <style>
        body { font-family: 'Inter', sans-serif; margin: 0; padding: 20px; color: #1a1a1a; }
        .invoice { max-width: 800px; margin: 0 auto; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 40px; }
        .logo { font-family: 'Cormorant Garamond', serif; font-size: 2rem; color: #C9A24B; }
        .details { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
        .section-title { font-weight: 600; margin-bottom: 16px; color: #0B0B0D; }
        .address { line-height: 1.8; color: #424352; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #E5E5E7; }
        th { font-weight: 600; color: #0B0B0D; }
        .totals { text-align: right; }
        .total-row { display: flex; justify-content: space-between; padding: 8px 0; }
        .grand-total { font-size: 1.25rem; font-weight: 700; color: #C9A24B; }
      </style>
    </head>
    <body>
      <div class="invoice">
        <div class="header">
          <div class="logo">AURELIA JEWELS</div>
          <div>
            <h1>Tax Invoice</h1>
            <p>Invoice #: ${order.invoiceNumber}</p>
            <p>Date: ${new Date().toLocaleDateString('en-IN')}</p>
          </div>
        </div>
        
        <div class="details">
          <div>
            <div class="section-title">Bill To</div>
            <div class="address">
              ${order.shippingAddress.firstName} ${order.shippingAddress.lastName}<br>
              ${order.shippingAddress.addressLine1}<br>
              ${order.shippingAddress.addressLine2 || ''}<br>
              ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.postalCode}<br>
              ${order.shippingAddress.country}<br>
              Phone: ${order.shippingAddress.phone}
            </div>
          </div>
          <div>
            <div class="section-title">Order Details</div>
            <div class="address">
              Order #: ${order.orderNumber}<br>
              Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}<br>
              Payment: ${order.payments[0]?.method || 'Online'}
            </div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Metal/Purity</th>
              <th>Qty</th>
              <th>Rate</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            ${order.items.map((item: any) => `
              <tr>
                <td>${item.name} (${item.sku})</td>
                <td>${item.metal}/${item.purity}</td>
                <td>${item.quantity}</td>
                <td>₹${Number(item.unitPrice).toLocaleString('en-IN')}</td>
                <td>₹${Number(item.totalPrice).toLocaleString('en-IN')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="totals">
          <div class="total-row"><span>Subtotal</span><span>₹${Number(order.subtotal).toLocaleString('en-IN')}</span></div>
          <div class="total-row"><span>Making Charges</span><span>₹${Number(order.items.reduce((s: number, i: any) => s + Number(i.makingCharges), 0)).toLocaleString('en-IN')}</span></div>
          <div class="total-row"><span>GST (3%)</span><span>₹${Number(order.taxAmount).toLocaleString('en-IN')}</span></div>
          <div class="total-row"><span>Shipping</span><span>₹${Number(order.shippingAmount).toLocaleString('en-IN')}</span></div>
          ${order.discountAmount > 0 ? `<div class="total-row"><span>Discount</span><span>-₹${Number(order.discountAmount).toLocaleString('en-IN')}</span></div>` : ''}
          <div class="total-row grand-total"><span>Total</span><span>₹${Number(order.total).toLocaleString('en-IN')}</span></div>
        </div>
      </div>
    </body>
    </html>
  `;
}