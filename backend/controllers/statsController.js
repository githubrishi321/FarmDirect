const User = require('../models/userModel');
const Product = require('../models/productModel');
const Order = require('../models/orderModel');

// ─── @desc    Get platform stats (real counts)
// ─── @route   GET /api/stats
// ─── @access  Public
const getStats = async (req, res, next) => {
    try {
        const [farmers, customers, products, orders] = await Promise.all([
            User.countDocuments({ role: 'farmer' }),
            User.countDocuments({ role: 'customer' }),
            Product.countDocuments(),
            Order.countDocuments({ orderStatus: 'Delivered' }),
        ]);

        res.status(200).json({
            success: true,
            data: { farmers, customers, products, deliveredOrders: orders },
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { getStats };
