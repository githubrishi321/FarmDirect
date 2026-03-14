const Review = require('../models/reviewModel');
const Order = require('../models/orderModel');

// ─── @desc    Customer submits reviews for products in a delivered order
// ─── @route   POST /api/reviews
// ─── @access  Private (customer)
// Body: { orderId, reviews: [{ productId, ratings: { product, packaging, delivery }, review }] }
const submitReview = async (req, res, next) => {
    try {
        const { orderId, reviews } = req.body;

        if (!reviews || !Array.isArray(reviews) || reviews.length === 0) {
            res.status(400);
            throw new Error('Please provide at least one product review');
        }

        // Validate the order
        const order = await Order.findById(orderId);
        if (!order) {
            res.status(404);
            throw new Error('Order not found');
        }
        if (order.customerId.toString() !== req.user._id.toString()) {
            res.status(403);
            throw new Error('Not authorized to review this order');
        }
        if (order.orderStatus !== 'Delivered') {
            res.status(400);
            throw new Error('You can only review a delivered order');
        }

        // Get valid productIds from the order
        const validProductIds = order.items.map((i) => i.productId.toString());

        // Build review documents
        const docs = [];
        for (const r of reviews) {
            if (!validProductIds.includes(r.productId)) {
                res.status(400);
                throw new Error(`Product ${r.productId} is not part of this order`);
            }
            const { product, packaging, delivery } = r.ratings || {};
            if (!product || !packaging || !delivery) {
                res.status(400);
                throw new Error('Please provide all three ratings for each product');
            }
            docs.push({
                orderId,
                productId: r.productId,
                customerId: req.user._id,
                farmerId: order.farmerId,
                workerId: order.workerId || null,
                ratings: { product, packaging, delivery },
                review: r.review || '',
            });
        }

        // insertMany with ordered:false so one duplicate won't block others
        const saved = await Review.insertMany(docs, { ordered: false }).catch((err) => {
            // Ignore duplicate key errors (already reviewed)
            if (err.code === 11000) return [];
            throw err;
        });

        res.status(201).json({ success: true, count: saved.length, data: saved });
    } catch (error) {
        next(error);
    }
};

// ─── @desc    Get all reviews for a specific product (public)
// ─── @route   GET /api/reviews/product/:productId
// ─── @access  Public
const getProductReviews = async (req, res, next) => {
    try {
        const reviews = await Review.find({ productId: req.params.productId })
            .populate('customerId', 'name')
            .sort({ createdAt: -1 });

        const count = reviews.length;
        const avg = count === 0 ? null : {
            product: +(reviews.reduce((s, r) => s + r.ratings.product, 0) / count).toFixed(1),
            packaging: +(reviews.reduce((s, r) => s + r.ratings.packaging, 0) / count).toFixed(1),
            delivery: +(reviews.reduce((s, r) => s + r.ratings.delivery, 0) / count).toFixed(1),
            overall: +(reviews.reduce((s, r) =>
                s + (r.ratings.product + r.ratings.packaging + r.ratings.delivery) / 3, 0
            ) / count).toFixed(1),
        };

        res.status(200).json({ success: true, count, averages: avg, data: reviews });
    } catch (error) {
        next(error);
    }
};

// ─── @desc    Farmer: get their overall rating summary (product + packaging avg)
// ─── @route   GET /api/reviews/farmer-summary
// ─── @access  Private (farmer)
const getFarmerRatingSummary = async (req, res, next) => {
    try {
        const [agg] = await Review.aggregate([
            { $match: { farmerId: req.user._id } },
            {
                $group: {
                    _id: null,
                    count: { $sum: 1 },
                    product: { $avg: '$ratings.product' },
                    packaging: { $avg: '$ratings.packaging' },
                },
            },
        ]);

        const summary = agg
            ? {
                count: agg.count,
                product: +agg.product.toFixed(1),
                packaging: +agg.packaging.toFixed(1),
                overall: +((agg.product + agg.packaging) / 2).toFixed(1),
            }
            : null;

        res.status(200).json({ success: true, count: agg?.count ?? 0, summary });
    } catch (error) { next(error); }
};

// ─── @desc    Worker: get their delivery rating summary
// ─── @route   GET /api/reviews/worker-summary
// ─── @access  Private (worker)
const getWorkerRatingSummary = async (req, res, next) => {
    try {
        const Order = require('../models/orderModel');

        // Get all order IDs assigned to this worker
        const workerOrders = await Order.find({ workerId: req.user._id }).select('_id');
        const orderIds = workerOrders.map((o) => o._id);

        if (orderIds.length === 0) {
            return res.status(200).json({ success: true, count: 0, summary: null });
        }

        // Aggregate delivery ratings across those orders — no in-memory averaging
        const [agg] = await Review.aggregate([
            { $match: { orderId: { $in: orderIds } } },
            {
                $group: {
                    _id: null,
                    count: { $sum: 1 },
                    delivery: { $avg: '$ratings.delivery' },
                },
            },
        ]);

        const summary = agg ? { delivery: +agg.delivery.toFixed(1) } : null;
        res.status(200).json({ success: true, count: agg?.count ?? 0, summary });
    } catch (error) { next(error); }
};

// ─── @desc    Check if customer already reviewed a specific order
// ─── @route   GET /api/reviews/check/:orderId
// ─── @access  Private (customer)
const checkReview = async (req, res, next) => {
    try {
        const count = await Review.countDocuments({
            orderId: req.params.orderId,
            customerId: req.user._id,
        });
        res.status(200).json({ success: true, reviewed: count > 0 });
    } catch (error) {
        next(error);
    }
};

// ─── @desc    Get rating averages for multiple products in ONE query
// ─── @route   GET /api/reviews/batch-averages?ids=id1,id2,id3
// ─── @access  Public
const getBatchAverages = async (req, res, next) => {
    try {
        const ids = (req.query.ids || '').split(',').filter(Boolean);
        if (ids.length === 0) {
            return res.status(200).json({ success: true, data: {} });
        }

        const { Types } = require('mongoose');
        const objectIds = ids
            .filter((id) => Types.ObjectId.isValid(id))
            .map((id) => new Types.ObjectId(id));

        // Single aggregation replaces N separate queries
        const pipeline = [
            { $match: { productId: { $in: objectIds } } },
            {
                $group: {
                    _id: '$productId',
                    count: { $sum: 1 },
                    product: { $avg: '$ratings.product' },
                    packaging: { $avg: '$ratings.packaging' },
                    delivery: { $avg: '$ratings.delivery' },
                },
            },
        ];

        const rows = await Review.aggregate(pipeline);

        // Shape into { [productId]: { count, product, packaging, delivery, overall } }
        const data = {};
        for (const r of rows) {
            const overall = (r.product + r.packaging + r.delivery) / 3;
            data[r._id.toString()] = {
                count: r.count,
                product: +r.product.toFixed(1),
                packaging: +r.packaging.toFixed(1),
                delivery: +r.delivery.toFixed(1),
                overall: +overall.toFixed(1),
            };
        }

        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

module.exports = { submitReview, getProductReviews, getFarmerRatingSummary, getWorkerRatingSummary, checkReview, getBatchAverages };

