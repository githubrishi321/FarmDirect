const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
    {
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            required: true,
        },
        quantity: {
            type: Number,
            required: true,
            min: [1, 'Quantity must be at least 1'],
        },
        price: {
            type: Number,
            required: true,
        },
    },
    { _id: false } // no separate _id for sub-documents
);

const orderSchema = new mongoose.Schema(
    {
        customerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        farmerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        workerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        items: {
            type: [orderItemSchema],
            required: true,
            validate: {
                validator: (arr) => arr.length > 0,
                message: 'Order must have at least one item',
            },
        },
        totalAmount: {
            type: Number,
            required: true,
            min: [0, 'Total amount cannot be negative'],
        },
        paymentMethod: {
            type: String,
            enum: ['COD', 'Online', 'UPI'],
            required: [true, 'Please select a payment method'],
        },
        orderStatus: {
            type: String,
            enum: ['Pending', 'Accepted', 'Assigned', 'Delivered', 'Cancelled'],
            default: 'Pending',
        },
        deliveryAddress: {
            street: { type: String, required: true },
            city: { type: String, required: true },
            state: { type: String, required: true },
            pincode: { type: String, required: true },
        },
        // ── Shipping & Tax ───────────────────────────────────────────────────
        shippingFee: {
            type: Number,
            default: 0,
            min: [0, 'Shipping fee cannot be negative'],
        },
        taxAmount: {
            type: Number,
            default: 0,
            min: [0, 'Tax amount cannot be negative'],
        },
        shippingSpeed: {
            type: String,
            enum: ['Standard', 'Priority', 'Express'],
            default: 'Standard',
        },
        zone: {
            type: String,
            enum: ['Local', 'Regional', 'National'],
            default: 'Local',
        },
    },
    { timestamps: true }
);

// ── Indexes for fast dashboard queries ──────────────────────────────────────
orderSchema.index({ customerId: 1, createdAt: -1 });
orderSchema.index({ farmerId: 1, createdAt: -1 });
orderSchema.index({ workerId: 1 });
orderSchema.index({ orderStatus: 1 });

module.exports = mongoose.model('Order', orderSchema);

