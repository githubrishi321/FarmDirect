// ─── FarmDirect Shipping, Tax & Delivery Calculator ──────────────────────────
// Pure JS — no API calls, imported by CheckoutPage for real-time updates.

// ── GST rates by product category ──────────────────────────────────────────
export const GST_RATES = {
    vegetables: 5,
    fruits: 5,
    dairy: 5,
    grains: 5,
    poultry: 5,
    other: 12,   // processed / miscellaneous
};

// ── Zone base fees ──────────────────────────────────────────────────────────
export const ZONE_FEES = {
    Local: 30,
    Regional: 60,
    National: 100,
};

export const ZONES = Object.keys(ZONE_FEES);

// ── Speed tiers ─────────────────────────────────────────────────────────────
export const SPEEDS = [
    { key: 'Standard', label: 'Standard (5-7 days)', extra: 0, transitMin: 5, transitMax: 7 },
    { key: 'Priority', label: 'Priority (2-3 days)', extra: 40, transitMin: 2, transitMax: 3 },
    { key: 'Express', label: 'Express (Next Day)', extra: 80, transitMin: 1, transitMax: 1 },
];

// ── Free shipping threshold ─────────────────────────────────────────────────
export const FREE_THRESHOLD = 500;

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Skip weekends when adding business days */
function addBusinessDays(date, days) {
    const result = new Date(date);
    let added = 0;
    while (added < days) {
        result.setDate(result.getDate() + 1);
        const dow = result.getDay();
        if (dow !== 0 && dow !== 6) added++;
    }
    return result;
}

const FMT = { weekday: 'long', month: 'short', day: 'numeric' };
const fmt = (d) => d.toLocaleDateString('en-IN', FMT);

/**
 * Calculate delivery date range.
 * Cut-off: 15:00 IST — orders after that start processing next business day.
 */
export function calcDeliveryRange(speed) {
    const tier = SPEEDS.find((s) => s.key === speed) || SPEEDS[0];

    const now = new Date();
    const cutoff = new Date(now);
    cutoff.setHours(15, 0, 0, 0);

    // Processing starts today or next business day
    const processingStart = now > cutoff ? addBusinessDays(now, 1) : now;

    const from = addBusinessDays(processingStart, tier.transitMin);
    const to = addBusinessDays(processingStart, tier.transitMax);

    return tier.transitMin === tier.transitMax
        ? fmt(from)                       // "Next Day" — single date
        : `${fmt(from)} – ${fmt(to)}`;
}

/**
 * Calculate tax for a list of cart items.
 * items: [{ category, price, cartQty }]
 * Returns total tax amount (rounded to 2 dp) and a per-category breakdown.
 */
export function calcTax(items) {
    const breakdown = {};  // { '5%': ₹xx, '12%': ₹xx }
    let total = 0;

    for (const item of items) {
        const rate = GST_RATES[item.category] ?? 5;
        const base = item.price * item.cartQty;
        const tax = (base * rate) / 100;
        total += tax;

        const label = `${rate}% GST`;
        breakdown[label] = (breakdown[label] || 0) + tax;
    }

    // Round values
    Object.keys(breakdown).forEach((k) => {
        breakdown[k] = Math.round(breakdown[k] * 100) / 100;
    });

    return { total: Math.round(total * 100) / 100, breakdown };
}

/**
 * Main calculator — call this whenever zone/speed changes.
 *
 * @param {{ subtotal: number, zone: string, speed: string, items: Array }} params
 * @returns {{ shippingFee, taxAmount, taxBreakdown, grandTotal, deliveryRange, isFreeShipping }}
 */
export function calcShipping({ subtotal, zone, speed, items }) {
    const speedTier = SPEEDS.find((s) => s.key === speed) || SPEEDS[0];

    // Base zone fee, free if subtotal ≥ threshold
    const baseFee = ZONE_FEES[zone] ?? ZONE_FEES.Local;
    const isFreeShipping = subtotal >= FREE_THRESHOLD;
    const shippingFee = isFreeShipping ? 0 : baseFee + speedTier.extra;

    // Tax
    const { total: taxAmount, breakdown: taxBreakdown } = calcTax(items);

    const grandTotal = Math.round((subtotal + shippingFee + taxAmount) * 100) / 100;

    return {
        shippingFee,
        taxAmount,
        taxBreakdown,
        grandTotal,
        isFreeShipping,
        deliveryRange: calcDeliveryRange(speed),
    };
}
