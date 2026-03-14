const Order = require('../models/orderModel');
const Product = require('../models/productModel');
const User = require('../models/userModel');
const { getIO, getSocketIdForUser } = require('../socket/socketManager');
const {
    sendOrderConfirmation,
    sendOrderAccepted,
    sendOrderDelivered,
    sendOrderCancelled,
} = require('../services/emailService');

// ─── @desc    Customer places a new order
// ─── @route   POST /api/orders
// ─── @access  Private (customer)
const placeOrder = async (req, res, next) => {
    try {
        // ── Role guard: only customers may place orders ───────────────────────
        if (req.user.role !== 'customer') {
            res.status(403);
            throw new Error(`Only customers can place orders. Your role is "${req.user.role}".`);
        }

        const {
            items, paymentMethod, deliveryAddress,
            shippingFee = 0, taxAmount = 0,
            shippingSpeed = 'Standard', zone = 'Local',
        } = req.body;

        if (!items || items.length === 0) {
            res.status(400);
            throw new Error('No order items provided');
        }

        // Fetch each product, verify it exists, and use its current DB price
        let subtotal = 0;
        let farmerId = null;
        const resolvedItems = [];

        for (const item of items) {
            const product = await Product.findById(item.productId);
            if (!product) {
                res.status(404);
                throw new Error(`Product not found: ${item.productId}`);
            }

            // All items in one order must belong to the same farmer
            if (!farmerId) {
                farmerId = product.farmerId;
            } else if (farmerId.toString() !== product.farmerId.toString()) {
                res.status(400);
                throw new Error('All items in a single order must be from the same farmer');
            }

            subtotal += product.price * item.quantity;
            resolvedItems.push({
                productId: product._id,
                quantity: item.quantity,
                price: product.price,
            });
        }

        // ── Server-side total = subtotal + shipping + tax ─────────────────
        // We trust the client's shippingFee & taxAmount but cap implausible values
        const safeShipping = Math.max(0, Number(shippingFee) || 0);
        const safeTax = Math.max(0, Number(taxAmount) || 0);
        const totalAmount = Math.round((subtotal + safeShipping + safeTax) * 100) / 100;

        const order = await Order.create({
            customerId: req.user._id,
            farmerId,
            items: resolvedItems,
            totalAmount,
            shippingFee: safeShipping,
            taxAmount: safeTax,
            shippingSpeed,
            zone,
            paymentMethod,
            deliveryAddress,
        });

        // ── Real-time: notify farmer ───────────────────────────────────────
        try {
            const farmerSocketId = getSocketIdForUser(farmerId);
            if (farmerSocketId) {
                getIO().to(farmerSocketId).emit('new_order', {
                    message: `New order received! ₹${totalAmount} — ${resolvedItems.length} item(s)`,
                    orderId: order._id,
                    totalAmount,
                });
            }
        } catch (_) { /* socket not ready — non-fatal */ }

        // ── Email: confirm order to customer (fire and forget) ────────────
        try {
            const customer = await User.findById(req.user._id).select('email name');
            if (customer?.email) {
                sendOrderConfirmation(customer.email, {
                    orderId: order._id,
                    totalAmount,
                    items: resolvedItems.map((i, idx) => ({
                        name: req.body.items[idx]?.name || 'Item',
                        quantity: i.quantity,
                        price: i.price,
                    })),
                });
            }
        } catch (_) { /* email non-fatal */ }

        res.status(201).json({ success: true, data: order });
    } catch (error) {
        next(error);
    }
};

// ─── @desc    Customer views their own order history
// ─── @route   GET /api/orders/my-orders
// ─── @access  Private (customer)
const getMyOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({ customerId: req.user._id })
            .populate('farmerId', 'name email phone')
            .populate('workerId', 'name phone')
            .populate('items.productId', 'name image category price')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: orders.length, data: orders });
    } catch (error) {
        next(error);
    }
};

// ─── @desc    Farmer views all orders for their products
// ─── @route   GET /api/orders/farmer-orders
// ─── @access  Private (farmer)
const getFarmerOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({ farmerId: req.user._id })
            .populate('customerId', 'name email phone')
            .populate('workerId', 'name phone')
            .populate('items.productId', 'name price image')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: orders.length, data: orders });
    } catch (error) {
        next(error);
    }
};

// ─── @desc    Farmer accepts an order (Pending → Accepted)
// ─── @route   PUT /api/orders/:id/accept
// ─── @access  Private (farmer)
const acceptOrder = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            res.status(404);
            throw new Error('Order not found');
        }

        if (order.farmerId.toString() !== req.user._id.toString()) {
            res.status(403);
            throw new Error('Not authorized to accept this order');
        }

        if (order.orderStatus !== 'Pending') {
            res.status(400);
            throw new Error(`Cannot accept an order with status '${order.orderStatus}'`);
        }

        order.orderStatus = 'Accepted';
        await order.save();

        // ── Email: notify customer their order was accepted ────────────────
        try {
            const customer = await User.findById(order.customerId).select('email');
            if (customer?.email) sendOrderAccepted(customer.email, { orderId: order._id });
        } catch (_) { /* email non-fatal */ }

        res.status(200).json({ success: true, data: order });
    } catch (error) {
        next(error);
    }
};

// ─── @desc    Farmer assigns a delivery worker (Accepted → Assigned)
// ─── @route   PUT /api/orders/:id/assign-worker
// ─── @access  Private (farmer)
const assignWorker = async (req, res, next) => {
    try {
        const { workerId } = req.body;
        if (!workerId) {
            res.status(400);
            throw new Error('Please provide a workerId');
        }

        const order = await Order.findById(req.params.id);
        if (!order) {
            res.status(404);
            throw new Error('Order not found');
        }

        if (order.farmerId.toString() !== req.user._id.toString()) {
            res.status(403);
            throw new Error('Not authorized to assign workers for this order');
        }

        if (order.orderStatus !== 'Accepted') {
            res.status(400);
            throw new Error(`Order must be 'Accepted' before assigning a worker`);
        }

        order.workerId = workerId;
        order.orderStatus = 'Assigned';
        await order.save();

        // ── Real-time: notify worker they have been assigned ──
        try {
            const workerSocketId = getSocketIdForUser(workerId);
            if (workerSocketId) {
                getIO().to(workerSocketId).emit('worker_assigned', {
                    message: `You have been assigned a new delivery order!`,
                    orderId: order._id,
                });
            }
        } catch (_) { /* socket not ready — non-fatal */ }

        res.status(200).json({ success: true, data: order });
    } catch (error) {
        next(error);
    }
};

// ─── @desc    Worker marks order as Delivered (Assigned → Delivered)
// ─── @route   PUT /api/orders/:id/deliver
// ─── @access  Private (worker)
const markDelivered = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            res.status(404);
            throw new Error('Order not found');
        }

        // Only the assigned worker can mark it delivered
        if (!order.workerId || order.workerId.toString() !== req.user._id.toString()) {
            res.status(403);
            throw new Error('Not authorized to update delivery status for this order');
        }

        if (order.orderStatus !== 'Assigned') {
            res.status(400);
            throw new Error(`Order must be 'Assigned' before marking as delivered`);
        }

        order.orderStatus = 'Delivered';
        await order.save();

        // ── Email: notify customer their order was delivered ───────────────
        try {
            const customer = await User.findById(order.customerId).select('email');
            if (customer?.email) sendOrderDelivered(customer.email, { orderId: order._id });
        } catch (_) { /* email non-fatal */ }

        res.status(200).json({ success: true, data: order });
    } catch (error) {
        next(error);
    }
};

// ─── @desc    Worker: get orders assigned to me
// ─── @route   GET /api/orders/worker-orders
// ─── @access  Private (worker)
const getWorkerOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({ workerId: req.user._id })
            .populate('customerId', 'name phone')
            .populate('farmerId', 'name phone')
            .populate('items.productId', 'name price')
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: orders });
    } catch (error) {
        next(error);
    }
};

// ─── @desc    Get single order by ID
// ─── @route   GET /api/orders/:id
// ─── @access  Private (customer/farmer/worker involved in the order)
const getOrderById = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('customerId', 'name email phone')
            .populate('farmerId', 'name email phone')
            .populate('workerId', 'name phone')
            .populate('items.productId', 'name image price');

        if (!order) {
            res.status(404);
            throw new Error('Order not found');
        }

        const userId = req.user._id.toString();
        const isInvolved =
            order.customerId._id.toString() === userId ||
            order.farmerId._id.toString() === userId ||
            (order.workerId && order.workerId._id.toString() === userId);

        if (!isInvolved) {
            res.status(403);
            throw new Error('Not authorized to view this order');
        }

        res.status(200).json({ success: true, data: order });
    } catch (error) {
        next(error);
    }
};

// ─── @desc    Cancel an order (customer: Pending only | farmer: Pending/Accepted)
// ─── @route   PUT /api/orders/:id/cancel
// ─── @access  Private (customer, farmer)
const cancelOrder = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) { res.status(404); throw new Error('Order not found'); }

        const userId = req.user._id.toString();
        const role = req.user.role;

        // Check caller is involved
        const isCustomer = role === 'customer' && order.customerId.toString() === userId;
        const isFarmer = role === 'farmer' && order.farmerId.toString() === userId;

        if (!isCustomer && !isFarmer) {
            res.status(403); throw new Error('Not authorized to cancel this order');
        }

        // Cancellable statuses per role
        const cancellable = isCustomer ? ['Pending'] : ['Pending', 'Accepted'];
        if (!cancellable.includes(order.orderStatus)) {
            res.status(400);
            throw new Error(`Cannot cancel an order with status "${order.orderStatus}"`);
        }

        // Restore product stock quantities
        for (const item of order.items) {
            await Product.findByIdAndUpdate(item.productId, {
                $inc: { quantity: item.quantity },
            });
        }

        order.orderStatus = 'Cancelled';
        await order.save();

        // Notify the other party via socket
        const io = getIO();
        const notifyId = isCustomer ? order.farmerId : order.customerId;
        const socketId = getSocketIdForUser(notifyId.toString());
        if (socketId) {
            io.to(socketId).emit('orderCancelled', {
                orderId: order._id,
                message: `Order #${order._id} has been cancelled.`,
            });
        }

        // ── Email: notify customer of cancellation (fire and forget) ──────
        try {
            const customer = await User.findById(order.customerId).select('email');
            if (customer?.email) {
                sendOrderCancelled(customer.email, {
                    orderId: order._id,
                    cancelledBy: isCustomer ? 'customer' : 'farmer',
                });
            }
        } catch (_) { /* email non-fatal */ }

        res.status(200).json({ success: true, data: order });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    placeOrder,
    getMyOrders,
    getFarmerOrders,
    getWorkerOrders,
    acceptOrder,
    assignWorker,
    markDelivered,
    getOrderById,
    cancelOrder,
};

