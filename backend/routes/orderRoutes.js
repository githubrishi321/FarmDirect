const express = require('express');
const router = express.Router();
const {
    placeOrder,
    getMyOrders,
    getFarmerOrders,
    getWorkerOrders,
    acceptOrder,
    assignWorker,
    markDelivered,
    getOrderById,
    cancelOrder,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/authMiddleware');

// ─── Static routes first (before /:id) ───────────────────────────────────────

// Customer: place order
router.post('/', protect, authorize('customer'), placeOrder);

// Customer: view their order history
router.get('/my-orders', protect, authorize('customer'), getMyOrders);

// Worker: view their assigned orders
router.get('/worker-orders', protect, authorize('worker'), getWorkerOrders);

// Farmer: view incoming orders
router.get('/farmer-orders', protect, authorize('farmer'), getFarmerOrders);

// ─── Dynamic routes ───────────────────────────────────────────────────────────

// Anyone involved can view a single order
router.get('/:id', protect, authorize('customer', 'farmer', 'worker', 'admin'), getOrderById);

// Farmer: accept order  (Pending → Accepted)
router.put('/:id/accept', protect, authorize('farmer'), acceptOrder);

// Farmer: assign delivery worker (Accepted → Assigned)
router.put('/:id/assign-worker', protect, authorize('farmer'), assignWorker);

// Worker: mark as delivered (Assigned → Delivered)
router.put('/:id/deliver', protect, authorize('worker'), markDelivered);

// Customer: cancel a Pending order | Farmer: cancel Pending or Accepted
router.put('/:id/cancel', protect, authorize('customer', 'farmer'), cancelOrder);

module.exports = router;
