import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const CartPage = () => {
    const { items, removeItem, updateQty, totalAmount, clearCart } = useCart();

    if (items.length === 0)
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4 text-center px-4">
                <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center text-5xl">🛒</div>
                <h2 className="text-2xl font-bold text-gray-900">Your cart is empty</h2>
                <p className="text-gray-500">Add some fresh produce and come back.</p>
                <Link to="/products" className="mt-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-3 rounded-xl transition">
                    Browse Products
                </Link>
            </div>
        );

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link to="/products" className="text-gray-400 hover:text-gray-700 transition">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </Link>
                        <h1 className="text-xl font-bold text-gray-900">Your Cart</h1>
                    </div>
                    <button
                        onClick={clearCart}
                        className="text-sm text-red-500 hover:text-red-700 font-medium transition"
                    >
                        Clear all
                    </button>
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Items list */}
                <div className="lg:col-span-2 space-y-3">
                    {items.map((item) => (
                        <div key={item._id} className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-4 items-center">
                            {/* Emoji illustration */}
                            <div className="w-16 h-16 bg-gradient-to-br from-green-50 to-emerald-100 rounded-xl flex items-center justify-center text-3xl shrink-0">
                                {item.category === 'vegetables' ? '🥦' : item.category === 'fruits' ? '🍎' : item.category === 'dairy' ? '🥛' : item.category === 'grains' ? '🌾' : '🛒'}
                            </div>

                            {/* Details */}
                            <div className="flex-1 min-w-0">
                                <h3 className="font-bold text-gray-900 truncate">{item.name}</h3>
                                <p className="text-sm text-gray-400 capitalize">{item.category}</p>
                                <p className="text-green-600 font-semibold mt-0.5">₹{item.price} / unit</p>
                            </div>

                            {/* Quantity control */}
                            <div className="flex items-center gap-2 shrink-0">
                                <button
                                    onClick={() => updateQty(item._id, item.cartQty - 1)}
                                    className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-100 hover:border-gray-300 transition font-bold"
                                >
                                    −
                                </button>
                                <span className="w-8 text-center font-bold text-gray-800">{item.cartQty}</span>
                                <button
                                    onClick={() => updateQty(item._id, item.cartQty + 1)}
                                    disabled={item.cartQty >= item.quantity}
                                    className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-100 hover:border-gray-300 transition font-bold disabled:opacity-40"
                                >
                                    +
                                </button>
                            </div>

                            {/* Line total */}
                            <div className="text-right shrink-0 min-w-[64px]">
                                <p className="font-bold text-gray-900">₹{(item.price * item.cartQty).toFixed(0)}</p>
                                <button
                                    onClick={() => removeItem(item._id)}
                                    className="text-xs text-red-400 hover:text-red-600 transition mt-0.5"
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Order summary card */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-2xl border border-gray-100 p-6 sticky top-20">
                        <h3 className="font-bold text-gray-900 text-lg mb-4">Order Summary</h3>

                        <div className="space-y-3 text-sm">
                            {items.map((item) => (
                                <div key={item._id} className="flex justify-between text-gray-600">
                                    <span className="truncate max-w-[140px]">{item.name} × {item.cartQty}</span>
                                    <span className="font-medium">₹{(item.price * item.cartQty).toFixed(0)}</span>
                                </div>
                            ))}
                        </div>

                        <div className="border-t border-gray-100 mt-4 pt-4 flex justify-between items-center">
                            <span className="font-bold text-gray-900">Total</span>
                            <span className="text-xl font-extrabold text-green-600">₹{totalAmount.toFixed(0)}</span>
                        </div>

                        <Link
                            to="/checkout"
                            className="mt-5 w-full block text-center bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl transition"
                        >
                            Proceed to Checkout →
                        </Link>
                        <Link
                            to="/products"
                            className="mt-2 w-full block text-center text-sm text-gray-500 hover:text-gray-700 transition py-2"
                        >
                            ← Continue shopping
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CartPage;
