import { useEffect, useState } from 'react';
import { getWorkerOrders } from '../services/orderService';
import { getWorkerSummary } from '../services/reviewService';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import StarRating from '../components/StarRating';
import { calcDeliveryRange } from '../utils/shippingCalc';

const SPEED_BADGE = {
    Express: 'bg-red-100 text-red-700',
    Priority: 'bg-amber-100 text-amber-700',
    Standard: 'bg-blue-100 text-blue-700',
};

const WorkerDashboard = () => {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deliveryRating, setDeliveryRating] = useState(null); // { delivery, count }

    useEffect(() => {
        (async () => {
            try {
                const [ordersRes, ratingRes] = await Promise.allSettled([
                    getWorkerOrders(),
                    getWorkerRatingSummary(),
                ]);
                if (ordersRes.status === 'fulfilled') setOrders(ordersRes.value.data.data);
                if (ratingRes.status === 'fulfilled' && ratingRes.value.data.summary) {
                    setDeliveryRating({ ...ratingRes.value.data.summary, count: ratingRes.value.data.count });
                }
            } catch (err) { console.error(err); }
            finally { setLoading(false); }
        })();
    }, []);

    const assigned = orders.filter((o) => o.orderStatus === 'Assigned');
    const delivered = orders.filter((o) => o.orderStatus === 'Delivered');

    if (loading)
        return <div className="flex items-center justify-center h-48 text-gray-400">Loading...</div>;

    return (
        <div className="space-y-6">
            {/* Welcome */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-500 rounded-2xl p-6 text-white">
                <p className="text-blue-100 text-sm font-medium">Welcome back,</p>
                <h2 className="text-2xl font-bold mt-1">{user?.name} 👋</h2>
                <p className="text-blue-100 text-sm mt-1">Here's your delivery overview</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Total Assigned', value: orders.length, icon: '📦', color: 'bg-gray-50   border-gray-200' },
                    { label: 'Pending', value: assigned.length, icon: '🚚', color: 'bg-blue-50  border-blue-200' },
                    { label: 'Delivered', value: delivered.length, icon: '✅', color: 'bg-green-50 border-green-200' },
                ].map((stat) => (
                    <div key={stat.label} className={`rounded-xl border p-5 ${stat.color}`}>
                        <p className="text-2xl mb-1">{stat.icon}</p>
                        <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                        <p className="text-sm text-gray-500">{stat.label}</p>
                    </div>
                ))}
                {/* Delivery Rating Card */}
                <div className="rounded-xl border bg-amber-50 border-amber-200 p-5">
                    <p className="text-2xl mb-1">⭐</p>
                    {deliveryRating ? (
                        <>
                            <StarRating value={deliveryRating.delivery} readOnly size="md" />
                            <p className="text-xs text-gray-500 mt-1">
                                Delivery · {deliveryRating.count} review{deliveryRating.count !== 1 ? 's' : ''}
                            </p>
                        </>
                    ) : (
                        <>
                            <p className="text-lg font-bold text-gray-300">—</p>
                            <p className="text-sm text-gray-400">Delivery Rating</p>
                            <p className="text-xs text-gray-300 mt-0.5">No reviews yet</p>
                        </>
                    )}
                </div>
            </div>

            {/* Pending deliveries quick view */}
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="font-semibold text-gray-700">Pending Deliveries</h3>
                    <Link to="/worker/orders" className="text-sm text-blue-600 hover:text-blue-700 font-medium">View all →</Link>
                </div>

                {assigned.length === 0 ? (
                    <div className="text-center py-10">
                        <p className="text-3xl mb-2">📭</p>
                        <p className="text-gray-400 text-sm">No pending deliveries right now.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-50">
                        {assigned.slice(0, 3).map((order) => {
                            const speed = order.shippingSpeed || 'Standard';
                            const dateRange = calcDeliveryRange(speed);
                            const badgeCls = SPEED_BADGE[speed] || SPEED_BADGE.Standard;
                            return (
                                <div key={order._id} className="px-5 py-4 flex items-center justify-between gap-4">
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-semibold text-gray-900 truncate">
                                            {order.customerId?.name}
                                        </p>
                                        {order.deliveryAddress && (
                                            <p className="text-xs text-gray-400 truncate">
                                                📍 {order.deliveryAddress.city}, {order.deliveryAddress.state}
                                            </p>
                                        )}
                                        <span className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full font-semibold text-xs ${badgeCls}`}>
                                            📅 {dateRange}
                                        </span>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="text-sm font-bold text-gray-800">₹{order.totalAmount}</p>
                                        <p className={`text-xs font-semibold mt-0.5 ${badgeCls.split(' ')[1]}`}>{speed}</p>
                                    </div>
                                </div>
                            );
                        })}
                        {assigned.length > 3 && (
                            <div className="px-5 py-3 text-center">
                                <Link to="/worker/orders" className="text-sm text-blue-600 hover:underline">
                                    +{assigned.length - 3} more orders
                                </Link>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default WorkerDashboard;
