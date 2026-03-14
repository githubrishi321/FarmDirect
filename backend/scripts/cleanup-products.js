/**
 * cleanup-products.js
 * Run once: node scripts/cleanup-products.js
 *
 * Removes specific products by name from the DB and cascades:
 * deletes any orders that contain those products,
 * and deletes their Cloudinary images.
 */

require('dotenv').config();
const mongoose = require('mongoose');
const cloudinary = require('cloudinary').v2;

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const Product = mongoose.model('Product', new mongoose.Schema(
    { name: String, image: String, imagePublicId: String },
    { strict: false }
));
const Order = mongoose.model('Order', new mongoose.Schema(
    { items: [{ productId: mongoose.Schema.Types.ObjectId }] },
    { strict: false }
));

// Names to remove (case-insensitive partial match)
const TARGET_NAMES = ['guava', 'dragon fruit', 'tomato'];

async function run() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB\n');

    // Build a combined regex: matches if any target name is INCLUDED in the product name
    const regex = new RegExp(TARGET_NAMES.join('|'), 'i');
    const products = await Product.find({ name: regex }).lean();

    if (products.length === 0) {
        console.log('No matching products found. Nothing deleted.');
        await mongoose.disconnect();
        return;
    }

    console.log('Products to delete:');
    products.forEach(p => console.log(' -', p.name, String(p._id)));

    const productIds = products.map(p => p._id);

    // Delete related orders
    const orders = await Order.find({ 'items.productId': { $in: productIds } }).lean();
    console.log('\nOrders referencing these products:', orders.length);
    if (orders.length > 0) {
        const orderIds = orders.map(o => o._id);
        const result = await Order.deleteMany({ _id: { $in: orderIds } });
        console.log('Deleted orders:', result.deletedCount);
    }

    // Delete Cloudinary images
    console.log('\nCleaning Cloudinary images:');
    for (const p of products) {
        const publicId = p.imagePublicId || null;
        if (publicId) {
            try {
                const r = await cloudinary.uploader.destroy(publicId);
                console.log(' - Deleted image for', p.name, ':', r.result);
            } catch (e) {
                console.log(' - Could not delete image for', p.name, ':', e.message);
            }
        } else {
            console.log(' - No Cloudinary image for', p.name);
        }
    }

    // Delete products
    const del = await Product.deleteMany({ _id: { $in: productIds } });
    console.log('\nDeleted products:', del.deletedCount);

    await mongoose.disconnect();
    console.log('\nCleanup complete.');
}

run().catch(err => {
    console.error('Error:', err.message);
    mongoose.disconnect();
    process.exit(1);
});
