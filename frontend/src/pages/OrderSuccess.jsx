import { Link, useLocation } from 'react-router-dom';

// Accepts order summary passed via router state from CheckoutPage
const OrderSuccess = () => {
    const { state } = useLocation();
    const order = state?.order;   // { _id, items, totalAmount, paymentMethod, createdAt } passed from CheckoutPage

    const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    const estDelivery = (d) => {
        const date = new Date(d);
        date.setDate(date.getDate() + 7);
        return fmtDate(date);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-10">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-xl p-8 max-w-lg w-full">

                {/* Header */}
                <div className="text-center mb-6">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-4 animate-bounce">
                        ✅
                    </div>
                    <h1 className="text-2xl font-extrabold text-gray-900">Order Placed Successfully!</h1>
                    <p className="text-gray-500 mt-1 text-sm">
                        Thank you for shopping with FarmDirect 🌾
                    </p>
                </div>

                {/* Order Details */}
                {order && (
                    <div className="bg-gray-50 rounded-xl border border-gray-100 divide-y divide-gray-100 mb-6">

                        {/* Order ID + date */}
                        <div className="flex justify-between items-center px-4 py-3 text-sm">
                            <span className="text-gray-500">Order ID</span>
                            <span className="font-mono font-semibold text-gray-800">
                                #{order._id?.slice(-8).toUpperCase()}
                            </span>
                        </div>
                        <div className="flex justify-between items-center px-4 py-3 text-sm">
                            <span className="text-gray-500">Placed On</span>
                            <span className="font-semibold text-gray-800">{fmtDate(order.createdAt || new Date())}</span>
                        </div>

                        {/* Items summary */}
                        {order.items?.length > 0 && (
                            <div className="px-4 py-3 text-sm">
                                <p className="text-gray-500 mb-2">Items Ordered</p>
                                <ul className="space-y-1">
                                    {order.items.slice(0, 4).map((item, i) => (
                                        <li key={i} className="flex justify-between text-gray-700">
                                            <span>{item.name || item.productId?.name || `Item ${i + 1}`} × {item.cartQty || item.quantity}</span>
                                            <span className="font-semibold">₹{((item.price || 0) * (item.cartQty || item.quantity || 1)).toFixed(0)}</span>
                                        </li>
                                    ))}
                                    {order.items.length > 4 && (
                                        <li className="text-gray-400 text-xs">+{order.items.length - 4} more items</li>
                                    )}
                                </ul>
                            </div>
                        )}

                        {/* Total */}
                        <div className="flex justify-between items-center px-4 py-3 text-sm">
                            <span className="text-gray-500">Total Paid</span>
                            <span className="font-bold text-green-600 text-base">₹{order.totalAmount}</span>
                        </div>
                        <div className="flex justify-between items-center px-4 py-3 text-sm">
                            <span className="text-gray-500">Payment</span>
                            <span className="font-semibold text-gray-800">{order.paymentMethod}</span>
                        </div>

                        {/* Estimated delivery */}
                        <div className="flex justify-between items-center px-4 py-3 text-sm">
                            <span className="text-gray-500">Est. Delivery</span>
                            <span className="font-semibold text-green-700">
                                🚚 By {estDelivery(order.createdAt || new Date())}
                            </span>
                        </div>
                    </div>
                )}

                {/* No order state (direct URL access) */}
                {!order && (
                    <p className="text-center text-gray-400 text-sm mb-6">
                        Track your order from the orders page.
                    </p>
                )}

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3">
                    <Link
                        to="/customer/orders"
                        className="flex-1 text-center bg-green-600 hover:bg-green-700 text-white font-bold px-6 py-3 rounded-xl transition"
                    >
                        📦 View My Orders
                    </Link>
                    <Link
                        to="/products"
                        className="flex-1 text-center border-2 border-gray-200 hover:border-gray-300 text-gray-700 font-bold px-6 py-3 rounded-xl transition"
                    >
                        🛒 Shop More
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default OrderSuccess;
