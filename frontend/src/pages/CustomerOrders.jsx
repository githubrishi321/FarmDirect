import { useEffect, useState } from 'react';
import { getMyOrders, cancelOrder } from '../services/orderService';
import { checkReview } from '../services/reviewService';
import ReviewModal from '../components/ReviewModal';
import StarRating from '../components/StarRating';
import OrderStatusStepper from '../components/OrderStatusStepper';

const statusStyles = {
    Pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    Accepted: 'bg-blue-100   text-blue-700   border-blue-200',
    Assigned: 'bg-purple-100 text-purple-700 border-purple-200',
    Delivered: 'bg-green-100  text-green-700  border-green-200',
    Cancelled: 'bg-red-100    text-red-600    border-red-200',
};

const statusIcon = { Pending: '⏳', Accepted: '✅', Assigned: '🚚', Delivered: '📦', Cancelled: '❌' };

const CAT_EMOJI = { vegetables: '🥦', fruits: '🍎', dairy: '🥛', grains: '🌾', poultry: '🍗', other: '🛒' };
const CAT_BG = { vegetables: 'bg-green-100', fruits: 'bg-orange-100', dairy: 'bg-blue-100', grains: 'bg-yellow-100', poultry: 'bg-red-100', other: 'bg-gray-100' };

// Format date like: Jan 9, 2024
const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// Estimated delivery: add 7 days to order date
const estDelivery = (d) => {
    const date = new Date(d);
    date.setDate(date.getDate() + 7);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' });
};

const CustomerOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [reviewModal, setReviewModal] = useState(null);
    const [reviewedIds, setReviewedIds] = useState(new Set());

    useEffect(() => {
        const load = async () => {
            try {
                const { data } = await getMyOrders();
                const fetched = data.data;
                setOrders(fetched);

                const delivered = fetched.filter((o) => o.orderStatus === 'Delivered');
                const checks = await Promise.allSettled(delivered.map((o) => checkReview(o._id)));
                const reviewed = new Set();
                checks.forEach((result, i) => {
                    if (result.status === 'fulfilled' && result.value.data.reviewed) {
                        reviewed.add(delivered[i]._id);
                    }
                });
                setReviewedIds(reviewed);
            } catch (err) {
                console.error(err);
            } finally { setLoading(false); }
        };
        load();
    }, []);

    const handleReviewed = (orderId) =>
        setReviewedIds((prev) => new Set([...prev, orderId]));

    const handleCancel = async (orderId) => {
        if (!window.confirm('Cancel this order? This cannot be undone.')) return;
        try {
            await cancelOrder(orderId);
            setOrders((prev) =>
                prev.map((o) => o._id === orderId ? { ...o, orderStatus: 'Cancelled' } : o)
            );
        } catch (err) {
            alert(err.response?.data?.message || 'Could not cancel order');
        }
    };

    if (loading)
        return (
            <div className="flex items-center justify-center h-48 text-gray-400 text-lg">
                Loading orders...
            </div>
        );

    return (
        <div className="space-y-5">
            {reviewModal && (
                <ReviewModal
                    order={reviewModal}
                    onClose={() => setReviewModal(null)}
                    onSubmitted={handleReviewed}
                />
            )}

            {orders.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-400">
                    <p className="text-5xl mb-3">📦</p>
                    <p className="font-semibold text-gray-500 text-lg">No orders yet</p>
                    <p className="text-sm mt-1">Your placed orders will appear here.</p>
                </div>
            ) : (
                orders.map((order) => {
                    const isDelivered = order.orderStatus === 'Delivered';
                    const alreadyReviewed = reviewedIds.has(order._id);

                    return (
                        <div key={order._id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden">

                            {/* ── Order Header ── */}
                            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-gray-50 border-b border-gray-100">
                                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                                    <div>
                                        <p className="text-xs text-gray-400 font-medium">Order Placed</p>
                                        <p className="font-semibold text-gray-800">{fmtDate(order.createdAt)}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 font-medium">Subtotal</p>
                                        <p className="font-semibold text-gray-700">₹{(order.totalAmount - (order.shippingFee || 0) - (order.taxAmount || 0)).toFixed(0)}</p>
                                    </div>
                                    {(order.shippingFee > 0) && (
                                        <div>
                                            <p className="text-xs text-gray-400 font-medium">Shipping</p>
                                            <p className="font-semibold">₹{order.shippingFee}</p>
                                        </div>
                                    )}
                                    {(order.shippingFee === 0) && (
                                        <div>
                                            <p className="text-xs text-gray-400 font-medium">Shipping</p>
                                            <p className="font-semibold text-green-600">FREE</p>
                                        </div>
                                    )}
                                    {(order.taxAmount > 0) && (
                                        <div>
                                            <p className="text-xs text-gray-400 font-medium">GST Tax</p>
                                            <p className="font-semibold">₹{order.taxAmount?.toFixed(2)}</p>
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-xs text-gray-400 font-medium">Total</p>
                                        <p className="font-bold text-green-600">₹{order.totalAmount}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 font-medium">Payment</p>
                                        <p className="font-semibold">{order.paymentMethod}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 font-medium">Farmer</p>
                                        <p className="font-semibold">{order.farmerId?.name || '—'}</p>
                                    </div>
                                    {order.shippingSpeed && order.shippingSpeed !== 'Standard' && (
                                        <div>
                                            <p className="text-xs text-gray-400 font-medium">Speed</p>
                                            <p className="font-semibold text-purple-600">{order.shippingSpeed}</p>
                                        </div>
                                    )}
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-xs text-gray-400 font-mono">#{order._id.slice(-8).toUpperCase()}</span>
                                    {/* Cancel button — only for Pending orders */}
                                    {order.orderStatus === 'Pending' && (
                                        <button
                                            onClick={() => handleCancel(order._id)}
                                            className="text-xs text-red-500 hover:text-red-700 border border-red-200 hover:border-red-400 font-semibold px-3 py-1 rounded-full transition"
                                        >
                                            ✕ Cancel
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* ── Order Status Stepper ── */}
                            <div className="px-5 py-4 bg-white border-b border-gray-100">
                                <OrderStatusStepper status={order.orderStatus} />
                            </div>

                            {/* ── Product Rows ── */}
                            <div className="divide-y divide-gray-50">
                                {order.items.map((item, i) => {
                                    const product = item.productId;
                                    const cat = product?.category || 'other';
                                    const name = product?.name || 'Product';
                                    const price = product?.price ?? '—';
                                    const lineTotal = product?.price
                                        ? `₹${(product.price * item.quantity).toFixed(0)}`
                                        : '—';

                                    return (
                                        <div key={i} className="flex items-center gap-4 px-5 py-4">
                                            {/* Thumbnail */}
                                            <div className={`w-16 h-16 rounded-xl flex items-center justify-center text-3xl shrink-0 ${CAT_BG[cat] || 'bg-gray-100'}`}>
                                                {CAT_EMOJI[cat] || '🛒'}
                                            </div>

                                            {/* Name + delivery info */}
                                            <div className="flex-1 min-w-0">
                                                <p className="font-semibold text-gray-900">{name}</p>
                                                <p className="text-sm text-gray-500 mt-0.5">
                                                    Quantity: {item.quantity}
                                                    {price !== '—' && <span className="ml-2 text-gray-400">· ₹{price} each</span>}
                                                </p>
                                                {!isDelivered && (
                                                    <p className="text-sm text-green-700 font-medium mt-1">
                                                        Est. Arriving: {estDelivery(order.createdAt)}
                                                    </p>
                                                )}
                                                {isDelivered && (
                                                    <p className="text-sm text-gray-400 mt-1">Delivered ✅</p>
                                                )}
                                            </div>

                                            {/* Line total */}
                                            <div className="text-right shrink-0">
                                                <p className="font-bold text-gray-800">{lineTotal}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* ── Address row ── */}
                            {order.deliveryAddress?.city && (
                                <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 text-xs text-gray-500 flex items-center gap-1.5">
                                    <span>📍</span>
                                    <span>
                                        {order.deliveryAddress.street}, {order.deliveryAddress.city}, {order.deliveryAddress.state} — {order.deliveryAddress.pincode}
                                    </span>
                                </div>
                            )}

                            {/* ── Review Section ── */}
                            {isDelivered && (
                                <div className="px-5 py-4 border-t border-gray-100">
                                    {alreadyReviewed ? (
                                        <div className="flex items-center gap-2 text-green-600 text-sm font-medium">
                                            <span className="text-green-500 text-lg">✅</span>
                                            You've reviewed this order — thank you!
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-between flex-wrap gap-3">
                                            <div>
                                                <p className="text-sm font-semibold text-gray-700">How was your experience?</p>
                                                <div className="mt-1">
                                                    <StarRating value={0} readOnly size="sm" />
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => setReviewModal(order)}
                                                className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold px-4 py-2 rounded-xl transition"
                                            >
                                                ⭐ Rate This Order
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })
            )}
        </div>
    );
};

export default CustomerOrders;
