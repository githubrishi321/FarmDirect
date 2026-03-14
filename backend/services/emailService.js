const nodemailer = require('nodemailer');

// ── Create transporter once ───────────────────────────────────────────────────
// Reads SMTP settings from environment variables.
// If EMAIL_USER is not set, email sending is silently disabled (dev-friendly).
const createTransporter = () => {
    if (!process.env.EMAIL_USER) return null;

    return nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.EMAIL_PORT || '587', 10),
        secure: process.env.EMAIL_SECURE === 'true', // true for port 465, false for others
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });
};

const transporter = createTransporter();

// ── Generic send function — fails silently to never break the main flow ────
const sendMail = async ({ to, subject, html }) => {
    if (!transporter) return; // email not configured — skip
    try {
        await transporter.sendMail({
            from: `"FarmDirect 🌾" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html,
        });
    } catch (err) {
        // Email errors must NEVER crash the API
        console.error('[Email] Failed to send email:', err.message);
    }
};

// ── Shared HTML wrapper ────────────────────────────────────────────────────────
const wrap = (body) => `
<!DOCTYPE html>
<html><body style="margin:0;padding:0;background:#f9fafb;font-family:sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:32px auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;">
  <tr><td style="background:#16a34a;padding:24px 32px;">
    <h1 style="margin:0;color:#fff;font-size:22px;">🌾 FarmDirect</h1>
  </td></tr>
  <tr><td style="padding:32px;">${body}</td></tr>
  <tr><td style="background:#f3f4f6;padding:16px 32px;text-align:center;color:#9ca3af;font-size:12px;">
    © 2026 FarmDirect. Fresh produce, direct connections.
  </td></tr>
</table>
</body></html>
`;

// ─────────────────────────────────────────────────────────────────────────────
// Email templates
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Sent to the customer right after they place an order.
 */
const sendOrderConfirmation = (customerEmail, { orderId, totalAmount, items }) => {
    const itemRows = items
        .map((i) => `<li style="margin-bottom:6px;"><strong>${i.name || 'Item'}</strong> × ${i.quantity} — ₹${(i.price * i.quantity).toFixed(2)}</li>`)
        .join('');

    return sendMail({
        to: customerEmail,
        subject: `✅ Order Confirmed — FarmDirect #${orderId}`,
        html: wrap(`
          <h2 style="color:#16a34a;margin-top:0;">Your order is confirmed!</h2>
          <p style="color:#374151;">Thanks for shopping with FarmDirect. Your farmer has been notified and will prepare your order shortly.</p>
          <p style="color:#374151;"><strong>Order ID:</strong> <code style="background:#f3f4f6;padding:2px 6px;border-radius:4px;">${orderId}</code></p>
          <ul style="color:#374151;padding-left:20px;">${itemRows}</ul>
          <p style="font-size:20px;font-weight:bold;color:#16a34a;">Total: ₹${Number(totalAmount).toFixed(2)}</p>
          <p style="color:#6b7280;font-size:14px;">Estimated delivery: 2–4 business days</p>
        `),
    });
};

/**
 * Sent to the customer when the farmer accepts their order.
 */
const sendOrderAccepted = (customerEmail, { orderId }) =>
    sendMail({
        to: customerEmail,
        subject: `🌱 Order Accepted — FarmDirect #${orderId}`,
        html: wrap(`
          <h2 style="color:#16a34a;margin-top:0;">Your order has been accepted!</h2>
          <p style="color:#374151;">Great news — the farmer has accepted your order and is getting it ready for delivery.</p>
          <p style="color:#374151;"><strong>Order ID:</strong> <code style="background:#f3f4f6;padding:2px 6px;border-radius:4px;">${orderId}</code></p>
          <p style="color:#374151;">A delivery worker will be assigned soon. We'll keep you updated.</p>
        `),
    });

/**
 * Sent to the customer when their order is marked as delivered.
 */
const sendOrderDelivered = (customerEmail, { orderId }) =>
    sendMail({
        to: customerEmail,
        subject: `🎉 Order Delivered — FarmDirect #${orderId}`,
        html: wrap(`
          <h2 style="color:#16a34a;margin-top:0;">Your order has been delivered!</h2>
          <p style="color:#374151;">We hope you enjoy your fresh produce from FarmDirect! 🥦</p>
          <p style="color:#374151;"><strong>Order ID:</strong> <code style="background:#f3f4f6;padding:2px 6px;border-radius:4px;">${orderId}</code></p>
          <p style="color:#374151;">We'd love to hear your feedback — please leave a review from your order history.</p>
        `),
    });

/**
 * Sent to the customer when an order is cancelled.
 */
const sendOrderCancelled = (customerEmail, { orderId, cancelledBy }) =>
    sendMail({
        to: customerEmail,
        subject: `❌ Order Cancelled — FarmDirect #${orderId}`,
        html: wrap(`
          <h2 style="color:#dc2626;margin-top:0;">Your order has been cancelled</h2>
          <p style="color:#374151;">Your order was cancelled by the <strong>${cancelledBy}</strong>.</p>
          <p style="color:#374151;"><strong>Order ID:</strong> <code style="background:#f3f4f6;padding:2px 6px;border-radius:4px;">${orderId}</code></p>
          <p style="color:#374151;">If you didn't request this cancellation, please contact us. Stock has been restored.</p>
        `),
    });

module.exports = {
    sendOrderConfirmation,
    sendOrderAccepted,
    sendOrderDelivered,
    sendOrderCancelled,
};
