import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('x-razorpay-signature');

    if (!signature) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_SIGNATURE', message: 'Missing signature' } },
        { status: 400 }
      );
    }

    // Verify webhook signature
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET!)
      .update(body)
      .digest('hex');

    if (signature !== expectedSignature) {
      console.error('Invalid Razorpay webhook signature');
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_SIGNATURE', message: 'Invalid signature' } },
        { status: 400 }
      );
    }

    const event = JSON.parse(body);

    // Handle different event types
    switch (event.event) {
      case 'payment.captured':
        await handlePaymentCaptured(event.payload.payment.entity);
        break;
      case 'payment.failed':
        await handlePaymentFailed(event.payload.payment.entity);
        break;
      case 'refund.created':
        await handleRefundCreated(event.payload.refund.entity);
        break;
      case 'order.paid':
        await handleOrderPaid(event.payload.order.entity);
        break;
      default:
        console.log(`Unhandled Razorpay event: ${event.event}`);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Razorpay webhook error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Webhook processing failed' } },
      { status: 500 }
    );
  }
}

async function handlePaymentCaptured(payment: any) {
  const { id: paymentId, order_id: razorpayOrderId, amount, currency, method, email, contact } = payment;

  // Find our payment record
  const paymentRecord = await prisma.payment.findFirst({
    where: { providerPaymentId: razorpayOrderId },
    include: { order: true },
  });

  if (!paymentRecord) {
    console.error(`Payment record not found for Razorpay order: ${razorpayOrderId}`);
    return;
  }

  // Update payment record
  await prisma.payment.update({
    where: { id: paymentRecord.id },
    data: {
      providerPaymentId: paymentId,
      status: 'CAPTURED',
      method: method?.toUpperCase(),
      capturedAt: new Date(),
      providerResponse: payment,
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
      note: `Payment captured via Razorpay (${method})`,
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

  console.log(`Order ${paymentRecord.order.orderNumber} confirmed via Razorpay`);
}

async function handlePaymentFailed(payment: any) {
  const { id: paymentId, order_id: razorpayOrderId, error_description } = payment;

  const paymentRecord = await prisma.payment.findFirst({
    where: { providerPaymentId: razorpayOrderId },
    include: { order: true },
  });

  if (!paymentRecord) return;

  await prisma.payment.update({
    where: { id: paymentRecord.id },
    data: {
      providerPaymentId: paymentId,
      status: 'FAILED',
      failureReason: error_description,
      providerResponse: payment,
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
      note: `Payment failed: ${error_description}`,
      changedBy: 'system',
    },
  });
}

async function handleRefundCreated(refund: any) {
  const { id: refundId, payment_id: paymentId, amount, status } = refund;

  const paymentRecord = await prisma.payment.findFirst({
    where: { providerPaymentId: paymentId },
  });

  if (!paymentRecord) return;

  await prisma.refund.create({
    data: {
      paymentId: paymentRecord.id,
      amount: amount / 100,
      reason: 'Customer request',
      status: status === 'processed' ? 'PROCESSED' : 'PENDING',
      providerRefundId: refundId,
      providerResponse: refund,
      processedAt: status === 'processed' ? new Date() : null,
    },
  });

  await prisma.payment.update({
    where: { id: paymentRecord.id },
    data: { refundedAmount: { increment: amount / 100 } },
  });
}

async function handleOrderPaid(order: any) {
  console.log(`Razorpay order paid: ${order.id}`);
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