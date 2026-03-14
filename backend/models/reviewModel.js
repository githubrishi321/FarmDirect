const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
    {
        orderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Order',
            required: true,
        },
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            required: true,
        },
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
        ratings: {
            product: {
                type: Number,
                required: true,
                min: 1,
                max: 5,
            },
            packaging: {
                type: Number,
                required: true,
                min: 1,
                max: 5,
            },
            delivery: {
                type: Number,
                required: true,
                min: 1,
                max: 5,
            },
        },
        review: {
            type: String,
            trim: true,
            maxlength: [500, 'Review cannot exceed 500 characters'],
            default: '',
        },
    },
    { timestamps: true }
);

// One review per product per order
reviewSchema.index({ orderId: 1, productId: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);
