import { useEffect, useState } from 'react';
import { getFarmerOrders, acceptOrder, assignWorker } from '../services/orderService';
import { getWorkers } from '../services/userService';
import { calcDeliveryRange } from '../utils/shippingCalc';
import OrderStatusStepper from '../components/OrderStatusStepper';

const STATUS_COLORS = {
    Pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    Accepted: 'bg-blue-100   text-blue-700   border-blue-200',
    Assigned: 'bg-purple-100 text-purple-700 border-purple-200',
    Delivered: 'bg-green-100  text-green-700  border-green-200',
};

// Urgency display per shipping speed
const SPEED_STYLE = {
    Express: { bar: 'bg-red-50 border-red-200', text: 'text-red-700', badge: 'bg-red-100 text-red-700 border-red-200', icon: '🔴', label: 'Express — Next Day' },
    Priority: { bar: 'bg-amber-50 border-amber-200', text: 'text-amber-700', badge: 'bg-amber-100 text-amber-700 border-amber-200', icon: '🟠', label: 'Priority — 2-3 Days' },
    Standard: { bar: 'bg-green-50 border-green-100', text: 'text-green-700', badge: 'bg-green-100 text-green-700 border-green-200', icon: '🟢', label: 'Standard' },
};

const FarmerOrders = () => {
    const [orders, setOrders] = useState([]);
    const [workers, setWorkers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Track the worker selected per order: { [orderId]: workerId }
    const [selectedWorker, setSelectedWorker] = useState({});
    // Track which order is currently being actioned
    const [actionLoading, setActionLoading] = useState('');

    useEffect(() => {
        const load = async () => {
            try {
                const [ordersRes, workersRes] = await Promise.all([
                    getFarmerOrders(),
                    getWorkers(),
                ]);
                setOrders(ordersRes.data.data);
                setWorkers(workersRes.data.data);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load data');
            } finally { setLoading(false); }
        };
        load();
    }, []);

    // Accept a Pending order
    const handleAccept = async (id) => {
        setActionLoading(id);
        try {
            await acceptOrder(id);
            setOrders((prev) => prev.map((o) => o._id === id ? { ...o, orderStatus: 'Accepted' } : o));
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to accept order');
        } finally { setActionLoading(''); }
    };

    // Assign a worker to an Accepted order
    const handleAssignWorker = async (orderId) => {
        const workerId = selectedWorker[orderId];
        if (!workerId) { alert('Please select a worker first.'); return; }
        setActionLoading(orderId);
        try {
            const { data } = await assignWorker(orderId, workerId);
            setOrders((prev) => prev.map((o) => o._id === orderId ? data.data : o));
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to assign worker');
        } finally { setActionLoading(''); }
    };

    if (loading)
        return <div className="flex items-center justify-center h-48 text-gray-400">Loading orders...</div>;

    if (error)
        return <div className="text-red-500 text-center py-10 bg-red-50 rounded-xl p-4">⚠️ {error}</div>;

    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold text-gray-900">Incoming Orders</h2>
                    <p className="text-sm text-gray-400 mt-0.5">
                        {orders.length} order{orders.length !== 1 ? 's' : ''} received
                        {workers.length > 0 && ` · ${workers.length} worker${workers.length !== 1 ? 's' : ''} available`}
                    </p>
                </div>
            </div>

            {orders.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                    <p className="text-5xl mb-3">📭</p>
                    <p className="text-gray-500 font-medium">No orders yet.</p>
                    <p className="text-sm text-gray-400 mt-1">Orders will appear here when customers place them.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => {
                        const isBusy = actionLoading === order._id;
                        const isPending = order.orderStatus === 'Pending';
                        const isAccepted = order.orderStatus === 'Accepted';

                        return (
                            <div key={order._id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">

                                {/* ── Delivery Date Banner ── */}
                                {(() => {
                                    const speed = order.shippingSpeed || 'Standard';
                                    const style = SPEED_STYLE[speed] || SPEED_STYLE.Standard;
                                    const dateRange = calcDeliveryRange(speed);
                                    return (
                                        <div className={`flex items-center justify-between px-5 py-2.5 border-b ${style.bar}`}>
                                            <span className={`text-xs font-bold flex items-center gap-1.5 ${style.text}`}>
                                                {style.icon} {style.label}
                                            </span>
                                            <span className={`text-xs font-semibold border px-2.5 py-1 rounded-full ${style.badge}`}>
                                                📅 {dateRange}
                                            </span>
                                        </div>
                                    );
                                })()}

                                <div className="p-5 space-y-4">
                                    {/* Top row: order ID + status */}
                                    <div className="flex items-start justify-between flex-wrap gap-3">
                                        <div>
                                            <p className="text-xs text-gray-400 font-mono">
                                                #{order._id.slice(-8).toUpperCase()}
                                            </p>
                                            <p className="font-bold text-gray-900 mt-0.5">
                                                👤 {order.customerId?.name}
                                                <span className="text-gray-400 font-normal text-sm ml-2">
                                                    {order.customerId?.phone}
                                                </span>
                                            </p>
                                        </div>
                                    </div>

                                    {/* ── Status Stepper (full width below header row) ── */}
                                    <div className="pt-3 border-t border-gray-50">
                                        <OrderStatusStepper status={order.orderStatus} />
                                    </div>

                                    {/* Items */}
                                    <div className="flex flex-wrap gap-2">
                                        {order.items?.map((item, i) => (
                                            <span key={i} className="bg-gray-100 text-gray-700 text-xs font-medium px-3 py-1.5 rounded-full">
                                                {item.productId?.name || 'Product'} × {item.quantity}
                                            </span>
                                        ))}
                                    </div>

                                    {/* Footer: payment + total + shipping */}
                                    <div className="flex items-center justify-between text-sm text-gray-500 pt-2 border-t border-gray-50 flex-wrap gap-2">
                                        <span>💳 {order.paymentMethod}</span>
                                        <div className="flex items-center gap-3">
                                            {order.shippingFee === 0
                                                ? <span className="text-xs text-green-600 font-semibold">🚚 Free Shipping</span>
                                                : <span className="text-xs text-gray-400">🚚 ₹{order.shippingFee} shipping</span>
                                            }
                                            <span className="font-bold text-gray-800 text-base">₹{order.totalAmount}</span>
                                        </div>
                                    </div>

                                    {/* Delivery address */}
                                    {order.deliveryAddress && (
                                        <p className="text-xs text-gray-400">
                                            📍 {order.deliveryAddress.street}, {order.deliveryAddress.city},{' '}
                                            {order.deliveryAddress.state} — {order.deliveryAddress.pincode}
                                        </p>
                                    )}

                                    {/* ── Actions ───────────────────────────────── */}

                                    {/* 1. Accept pending order */}
                                    {isPending && (
                                        <div className="pt-2 border-t border-gray-50">
                                            <button
                                                onClick={() => handleAccept(order._id)}
                                                disabled={isBusy}
                                                className="bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white text-sm font-bold px-5 py-2 rounded-xl transition"
                                            >
                                                {isBusy ? 'Accepting...' : '✅ Accept Order'}
                                            </button>
                                        </div>
                                    )}

                                    {/* 2. Assign worker to accepted order */}
                                    {isAccepted && (
                                        <div className="pt-2 border-t border-gray-50">
                                            <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">
                                                Assign Delivery Worker
                                            </p>
                                            {workers.length === 0 ? (
                                                <p className="text-sm text-red-500">
                                                    ⚠️ No workers registered yet. Ask a worker to sign up.
                                                </p>
                                            ) : (
                                                <div className="flex items-center gap-3 flex-wrap">
                                                    <select
                                                        value={selectedWorker[order._id] || ''}
                                                        onChange={(e) => setSelectedWorker((prev) => ({ ...prev, [order._id]: e.target.value }))}
                                                        className="flex-1 min-w-48 px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                                    >
                                                        <option value="">— Select a worker —</option>
                                                        {workers.map((w) => (
                                                            <option key={w._id} value={w._id}>
                                                                {w.name} · {w.phone}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <button
                                                        onClick={() => handleAssignWorker(order._id)}
                                                        disabled={isBusy || !selectedWorker[order._id]}
                                                        className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-bold px-5 py-2.5 rounded-xl transition"
                                                    >
                                                        {isBusy ? 'Assigning...' : '🚚 Assign Worker'}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* 3. Show assigned worker info */}
                                    {order.workerId && (
                                        <div className="flex items-center gap-2 bg-purple-50 border border-purple-100 rounded-xl px-4 py-2.5">
                                            <span className="text-purple-500">🚚</span>
                                            <p className="text-sm text-purple-700 font-semibold">
                                                Worker: {order.workerId?.name || 'Assigned'}
                                                {order.workerId?.phone && (
                                                    <span className="font-normal text-purple-500 ml-2">{order.workerId.phone}</span>
                                                )}
                                            </p>
                                        </div>
                                    )}
                                </div>{/* end inner p-5 */}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default FarmerOrders;
