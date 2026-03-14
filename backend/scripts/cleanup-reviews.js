/**
 * cleanup-reviews.js
 * Run once: node scripts/cleanup-reviews.js
 *
 * Deletes all Reviews whose referenced product no longer exists in the DB
 * (orphaned reviews from deleted products like Guava, Dragon Fruit, Tomatoes).
 * Also deletes any remaining Orders referencing non-existent products.
 */

require('dotenv').config();
const mongoose = require('mongoose');

const Product = mongoose.model('Product', new mongoose.Schema({ name: String }, { strict: false }));
const Order = mongoose.model('Order', new mongoose.Schema({ items: [{ productId: mongoose.Schema.Types.ObjectId }] }, { strict: false }));
const Review = mongoose.model('Review', new mongoose.Schema({ productId: mongoose.Schema.Types.ObjectId, orderId: mongoose.Schema.Types.ObjectId }, { strict: false }));

async function run() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB\n');

    // Get all valid product IDs still in DB
    const validProducts = await Product.find({}, { _id: 1 }).lean();
    const validProductIds = validProducts.map(p => String(p._id));
    console.log('Valid products remaining:', validProducts.length);

    // ── Find orphaned reviews (productId not in valid products) ──────────────
    const allReviews = await Review.find({}, { productId: 1, orderId: 1 }).lean();
    const orphanedReviews = allReviews.filter(r => !validProductIds.includes(String(r.productId)));

    console.log(`\nTotal reviews: ${allReviews.length}`);
    console.log(`Orphaned reviews (product deleted): ${orphanedReviews.length}`);

    if (orphanedReviews.length > 0) {
        const ids = orphanedReviews.map(r => r._id);
        const result = await Review.deleteMany({ _id: { $in: ids } });
        console.log(`Deleted ${result.deletedCount} orphaned review(s).`);
    }

    // ── Find orphaned orders (any item.productId not in valid products) ───────
    const allOrders = await Order.find({}, { items: 1 }).lean();
    const orphanedOrders = allOrders.filter(o =>
        o.items && o.items.some(item => !validProductIds.includes(String(item.productId)))
    );

    console.log(`\nTotal orders: ${allOrders.length}`);
    console.log(`Orphaned orders (ref deleted product): ${orphanedOrders.length}`);

    if (orphanedOrders.length > 0) {
        const ids = orphanedOrders.map(o => o._id);
        const result = await Order.deleteMany({ _id: { $in: ids } });
        console.log(`Deleted ${result.deletedCount} orphaned order(s).`);
    }

    await mongoose.disconnect();
    console.log('\nCleanup complete.');
}

run().catch(err => {
    console.error('Error:', err.message);
    mongoose.disconnect();
    process.exit(1);
});
