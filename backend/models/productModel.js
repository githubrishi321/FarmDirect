const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please add a product name'],
            trim: true,
        },
        price: {
            type: Number,
            required: [true, 'Please add a price'],
            min: [0, 'Price cannot be negative'],
        },
        category: {
            type: String,
            required: [true, 'Please add a category'],
            enum: ['vegetables', 'fruits', 'grains', 'dairy', 'poultry', 'other'],
        },
        quantity: {
            type: Number,
            required: [true, 'Please add quantity'],
            min: [0, 'Quantity cannot be negative'],
        },
        description: {
            type: String,
            required: [true, 'Please add a description'],
        },
        image: {
            type: String,
            default: null,
        },
        imagePublicId: {
            type: String,
            default: null,
        },
        // Reference to the farmer (User) who owns this product
        farmerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

productSchema.index({ farmerId: 1, createdAt: -1 }); // fast farmer product list
productSchema.index({ category: 1 });                  // fast category filter

module.exports = mongoose.model('Product', productSchema);

