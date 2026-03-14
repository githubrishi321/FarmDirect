import { useEffect, useState } from 'react';
import { getWorkerOrders, markDelivered } from '../services/orderService';
import { calcDeliveryRange } from '../utils/shippingCalc';

const STATUS_COLORS = {
    Assigned: 'bg-blue-100  text-blue-700  border-blue-200',
    Delivered: 'bg-green-100 text-green-700 border-green-200',
};

const SPEED_STYLE = {
    Express: { banner: 'bg-red-600', text: 'text-white', badge: 'bg-white/20 text-white', icon: '🔴', label: 'EXPRESS — Next Day Delivery' },
    Priority: { banner: 'bg-amber-500', text: 'text-white', badge: 'bg-white/20 text-white', icon: '🟠', label: 'PRIORITY — 2-3 Day Delivery' },
    Standard: { banner: 'bg-blue-500', text: 'text-white', badge: 'bg-white/20 text-white', icon: '🟢', label: 'Standard Delivery' },
};

const WorkerOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actionLoading, setActionLoading] = useState('');

    useEffect(() => {
        (async () => {
            try {
                const { data } = await getWorkerOrders();
                setOrders(data.data);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load orders');
            } finally { setLoading(false); }
        })();
    }, []);

    const handleDeliver = async (id) => {
        if (!window.confirm('Mark this order as Delivered?')) return;
        setActionLoading(id);
        try {
            const { data } = await markDelivered(id);
            setOrders((prev) => prev.map((o) => o._id === id ? data.data : o));
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to mark as delivered');
        } finally { setActionLoading(''); }
    };

    if (loading)
        return <div className="flex items-center justify-center h-48 text-gray-400">Loading orders...</div>;

    if (error)
        return <div className="text-red-500 text-center bg-red-50 rounded-xl p-4">⚠️ {error}</div>;

    const pending = orders.filter((o) => o.orderStatus === 'Assigned');
    const completed = orders.filter((o) => o.orderStatus === 'Delivered');

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-xl font-bold text-gray-900">My Assigned Orders</h2>
                <p className="text-sm text-gray-400 mt-0.5">
                    {pending.length} pending · {completed.length} delivered
                </p>
            </div>

            {orders.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                    <p className="text-5xl mb-3">📭</p>
                    <p className="text-gray-500 font-medium">No orders assigned yet.</p>
                    <p className="text-sm text-gray-400 mt-1">A farmer will assign you an order soon.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => {
                        const isAssigned = order.orderStatus === 'Assigned';
                        const isBusy = actionLoading === order._id;

                        return (
                            <div key={order._id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">

                                {/* ── Delivery Banner ── */}
                                {(() => {
                                    const speed = order.shippingSpeed || 'Standard';
                                    const style = SPEED_STYLE[speed] || SPEED_STYLE.Standard;
                                    const dateRange = order.orderStatus === 'Delivered'
                                        ? 'Delivered ✅'
                                        : `Deliver by: ${calcDeliveryRange(speed)}`;
                                    return (
                                        <div className={`flex items-center justify-between px-5 py-3 ${style.banner}`}>
                                            <span className={`text-xs font-bold flex items-center gap-1.5 ${style.text}`}>
                                                {style.icon} {style.label}
                                            </span>
                                            <span className={`text-xs font-bold px-3 py-1 rounded-full ${style.badge}`}>
                                                📅 {dateRange}
                                            </span>
                                        </div>
                                    );
                                })()}

                                <div className="p-5 space-y-4">
                                    {/* Top: ID + status */}
                                    <div className="flex items-start justify-between flex-wrap gap-3">
                                        <div>
                                            <p className="text-xs text-gray-400 font-mono">#{order._id.slice(-8).toUpperCase()}</p>
                                            <p className="font-bold text-gray-900 mt-0.5">
                                                👤 Customer: {order.customerId?.name}
                                                <span className="text-gray-400 font-normal text-sm ml-2">{order.customerId?.phone}</span>
                                            </p>
                                            <p className="text-xs text-gray-500 mt-0.5">
                                                🌾 Farmer: {order.farmerId?.name}
                                            </p>
                                        </div>
                                        <span className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${STATUS_COLORS[order.orderStatus] || ''}`}>
                                            {order.orderStatus}
                                        </span>
                                    </div>

                                    {/* Items */}
                                    <div className="flex flex-wrap gap-2">
                                        {order.items?.map((item, i) => (
                                            <span key={i} className="bg-gray-100 text-gray-700 text-xs font-medium px-3 py-1.5 rounded-full">
                                                {item.productId?.name || 'Product'} × {item.quantity}
                                            </span>
                                        ))}
                                    </div>

                                    {/* Delivery address */}
                                    {order.deliveryAddress && (
                                        <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
                                            <span className="text-amber-500 text-lg shrink-0">📍</span>
                                            <p className="text-sm text-amber-800 font-medium leading-snug">
                                                {order.deliveryAddress.street}, {order.deliveryAddress.city},{' '}
                                                {order.deliveryAddress.state} — {order.deliveryAddress.pincode}
                                            </p>
                                        </div>
                                    )}

                                    {/* Footer: payment + total */}
                                    <div className="flex items-center justify-between text-sm text-gray-500 pt-2 border-t border-gray-50 flex-wrap gap-2">
                                        <span>💳 {order.paymentMethod}{order.zone && <span className="ml-2 text-gray-400">· {order.zone}</span>}</span>
                                        <span className="font-bold text-gray-800 text-base">₹{order.totalAmount}</span>
                                    </div>

                                    {/* Mark as Delivered */}
                                    {isAssigned && (
                                        <div className="pt-1">
                                            <button
                                                onClick={() => handleDeliver(order._id)}
                                                disabled={isBusy}
                                                className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-2"
                                            >
                                                {isBusy ? '⏳ Marking...' : '✅ Mark as Delivered'}
                                            </button>
                                        </div>
                                    )}

                                    {order.orderStatus === 'Delivered' && (
                                        <div className="flex items-center gap-2 bg-green-50 border border-green-100 rounded-xl px-4 py-2.5">
                                            <span className="text-green-600">✅</span>
                                            <p className="text-sm text-green-700 font-semibold">Delivered successfully</p>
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

export default WorkerOrders;
