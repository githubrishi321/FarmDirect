const express = require('express');
const router = express.Router();
const {
    submitReview,
    getProductReviews,
    getFarmerRatingSummary,
    getWorkerRatingSummary,
    checkReview,
    getBatchAverages,
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Customer submits reviews for an order's products
router.post('/', protect, authorize('customer'), submitReview);

// Public: batch rating averages for multiple products (single aggregation query)
router.get('/batch-averages', getBatchAverages);

// Public: get reviews + averages for a specific product
router.get('/product/:productId', getProductReviews);

// Farmer: get their overall product + packaging rating summary
router.get('/farmer-summary', protect, authorize('farmer'), getFarmerRatingSummary);

// Worker: get their delivery rating summary
router.get('/worker-summary', protect, authorize('worker'), getWorkerRatingSummary);

// Customer: check if they have already reviewed an order
router.get('/check/:orderId', protect, authorize('customer'), checkReview);

module.exports = router;
