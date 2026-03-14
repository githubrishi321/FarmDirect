import { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { placeOrder } from '../services/orderService';
import { getAddresses } from '../services/userService';
import { calcShipping, SPEEDS, ZONES, ZONE_FEES, FREE_THRESHOLD } from '../utils/shippingCalc';

// ── Constants ----------------------------------------------------------------
const PAYMENT_METHODS = [
    { value: 'COD', label: '💵 Cash on Delivery' },
    { value: 'Online', label: '💳 Online Payment' },
    { value: 'UPI', label: '📱 UPI' },
];
const LABEL_ICONS = { Home: '🏠', Work: '💼', Other: '📍' };
const EMPTY_FORM = { label: 'Home', street: '', city: '', state: '', pincode: '' };
const CAT_EMOJI = { vegetables: '🥦', fruits: '🍎', dairy: '🥛', grains: '🌾', poultry: '🍗', other: '🛒' };
const CAT_BG = { vegetables: 'bg-green-100', fruits: 'bg-orange-100', dairy: 'bg-blue-100', grains: 'bg-yellow-100', poultry: 'bg-red-100', other: 'bg-gray-100' };

// ── Sub-components -----------------------------------------------------------
const AddressTile = ({ addr, selected, onSelect }) => (
    <div onClick={() => onSelect(addr)}
        className={`cursor-pointer rounded-xl border-2 p-4 transition-all ${selected ? 'border-green-500 bg-green-50' : 'border-gray-100 hover:border-gray-300 bg-white'}`}>
        <div className="flex items-start gap-3">
            <input type="radio" readOnly checked={selected} className="mt-1 accent-green-600 shrink-0" />
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-gray-800 text-sm">{LABEL_ICONS[addr.label] || '📍'} {addr.label}</span>
                    {addr.isDefault && <span className="text-xs bg-green-100 text-green-700 font-semibold px-2 py-0.5 rounded-full">Default</span>}
                </div>
                <p className="text-sm text-gray-600 mt-1">{addr.street}</p>
                <p className="text-sm text-gray-500">{addr.city}, {addr.state} — {addr.pincode}</p>
            </div>
        </div>
    </div>
);

const NewAddressForm = ({ form, onChange }) => {
    const field = (name, label, placeholder, cls = '') => (
        <div className={cls}>
            <label className="block text-xs font-semibold text-gray-500 mb-1">{label}</label>
            <input type="text" name={name} value={form[name]} onChange={onChange}
                placeholder={placeholder} required
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50
                           focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 transition" />
        </div>
    );
    return (
        <div className="border-t border-gray-100 pt-4 mt-2 space-y-3">
            <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Label</label>
                <div className="flex gap-2">
                    {['Home', 'Work', 'Other'].map((l) => (
                        <button key={l} type="button"
                            onClick={() => onChange({ target: { name: 'label', value: l } })}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${form.label === l
                                ? 'bg-green-600 text-white border-green-600'
                                : 'border-gray-200 text-gray-600 hover:border-gray-400'}`}>
                            {LABEL_ICONS[l]} {l}
                        </button>
                    ))}
                </div>
            </div>
            {field('street', 'Street Address', 'Building, street, area')}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {field('city', 'City', 'City')}
                {field('state', 'State', 'State')}
                {field('pincode', 'Pincode', '6-digit')}
            </div>
        </div>
    );
};

// Step header
const Step = ({ n, label }) => (
    <div className="flex items-center gap-2 mb-4">
        <div className="w-7 h-7 bg-green-600 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">{n}</div>
        <h2 className="font-bold text-gray-900">{label}</h2>
    </div>
);

// ── Main Page ----------------------------------------------------------------
const CheckoutPage = () => {
    const { items, totalAmount: subtotal, clearCart } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();

    // Address state
    const [savedAddresses, setSavedAddresses] = useState([]);
    const [selectedAddr, setSelectedAddr] = useState(null);
    const [useNew, setUseNew] = useState(false);
    const [newForm, setNewForm] = useState(EMPTY_FORM);

    // Shipping selector state
    const [zone, setZone] = useState('Local');
    const [speed, setSpeed] = useState('Standard');

    // Payment
    const [paymentMethod, setPaymentMethod] = useState('COD');

    // UX
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // ── Redirect if not logged in ──────────────────────────────────────────
    if (!user) return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4 text-center px-4">
            <p className="text-5xl">🔒</p>
            <h2 className="text-xl font-bold text-gray-900">Please log in to checkout</h2>
            <Link to="/login" className="bg-green-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-green-700 transition">Log In</Link>
        </div>
    );

    // ── Load saved addresses ───────────────────────────────────────────────
    useEffect(() => {
        if (user?.role !== 'customer') return;
        getAddresses().then(({ data }) => {
            setSavedAddresses(data.data);
            const def = data.data.find((a) => a.isDefault) || data.data[0];
            if (def) { setSelectedAddr(def); setUseNew(false); }
            else { setUseNew(true); }
        }).catch(() => setUseNew(true));
    }, []);

    // ── Live pricing (recalculated on every dependency change) ────────────
    const pricing = useMemo(() => calcShipping({ subtotal, zone, speed, items }), [subtotal, zone, speed, items]);

    // ── Handlers ───────────────────────────────────────────────────────────
    const handleNewFormChange = (e) =>
        setNewForm((p) => ({ ...p, [e.target.name]: e.target.value }));

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        if (items.length === 0) return;

        let deliveryAddress;
        if (useNew || !selectedAddr) {
            if (!newForm.street || !newForm.city || !newForm.state || !newForm.pincode) {
                setError('Please fill in all address fields.'); return;
            }
            deliveryAddress = { street: newForm.street, city: newForm.city, state: newForm.state, pincode: newForm.pincode };
        } else {
            deliveryAddress = { street: selectedAddr.street, city: selectedAddr.city, state: selectedAddr.state, pincode: selectedAddr.pincode };
        }

        setError(''); setLoading(true);
        try {
            const { data } = await placeOrder({
                items: items.map((i) => ({ productId: i._id, quantity: i.cartQty })),
                deliveryAddress,
                paymentMethod,
                shippingFee: pricing.shippingFee,
                taxAmount: pricing.taxAmount,
                shippingSpeed: speed,
                zone,
            });
            clearCart();
            // Pass order summary to success page so it can display real details
            navigate('/order-success', {
                state: {
                    order: {
                        ...data.data,
                        items,           // cart items with name/price already resolved
                        totalAmount: pricing.grandTotal,
                        paymentMethod,
                    },
                },
            });
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to place order. Please try again.');
        } finally { setLoading(false); }
    };

    if (items.length === 0) return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4 text-center px-4">
            <p className="text-5xl">🛒</p>
            <h2 className="text-2xl font-bold text-gray-900">Your cart is empty</h2>
            <Link to="/products" className="bg-green-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-green-700 transition">Shop Now</Link>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-3">
                    <Link to="/cart" className="text-gray-400 hover:text-gray-700 transition">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </Link>
                    <h1 className="text-xl font-bold text-gray-900">Checkout</h1>
                    <span className="text-sm text-gray-400">({items.length} item{items.length !== 1 ? 's' : ''})</span>
                </div>
            </div>

            <form onSubmit={handlePlaceOrder}>
                <div className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* ── Left column ── */}
                    <div className="lg:col-span-2 space-y-5">

                        {/* Step 1 — Delivery Address */}
                        <div className="bg-white rounded-2xl border border-gray-100 p-6">
                            <div className="flex items-center justify-between mb-4">
                                <Step n="1" label="Delivery Address" />
                                <Link to="/profile" className="text-xs text-green-600 font-semibold hover:underline">＋ Manage</Link>
                            </div>
                            {savedAddresses.length > 0 && (
                                <div className="space-y-2 mb-3">
                                    {savedAddresses.map((addr) => (
                                        <AddressTile key={addr._id} addr={addr}
                                            selected={!useNew && selectedAddr?._id === addr._id}
                                            onSelect={(a) => { setSelectedAddr(a); setUseNew(false); }} />
                                    ))}
                                </div>
                            )}
                            <button type="button"
                                onClick={() => { setUseNew((v) => !v); setSelectedAddr(null); }}
                                className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-sm font-semibold transition ${useNew
                                    ? 'border-green-500 bg-green-50 text-green-700'
                                    : 'border-dashed border-gray-300 text-gray-400 hover:border-gray-400 hover:text-gray-600'}`}>
                                <span>＋</span>
                                {savedAddresses.length > 0 ? 'Use a different / new address' : 'Add delivery address'}
                            </button>
                            {useNew && <NewAddressForm form={newForm} onChange={handleNewFormChange} />}
                        </div>

                        {/* Step 2 — Delivery Zone */}
                        <div className="bg-white rounded-2xl border border-gray-100 p-6">
                            <Step n="2" label="Delivery Zone" />
                            <p className="text-xs text-gray-400 mb-3">Choose the zone that best matches your distance from the farm.</p>
                            <div className="grid grid-cols-3 gap-3">
                                {ZONES.map((z) => (
                                    <label key={z}
                                        className={`flex flex-col items-center gap-1 p-4 border-2 rounded-xl cursor-pointer transition text-sm ${zone === z ? 'border-green-500 bg-green-50' : 'border-gray-100 hover:border-gray-300'}`}>
                                        <input type="radio" name="zone" value={z} checked={zone === z}
                                            onChange={() => setZone(z)} className="sr-only" />
                                        <span className="text-2xl">{z === 'Local' ? '🏘️' : z === 'Regional' ? '🗺️' : '🌏'}</span>
                                        <span className="font-bold text-gray-800">{z}</span>
                                        <span className="text-xs text-gray-500">
                                            {subtotal >= FREE_THRESHOLD ? 'FREE' : `₹${ZONE_FEES[z]}`}
                                        </span>
                                    </label>
                                ))}
                            </div>
                            {subtotal >= FREE_THRESHOLD && (
                                <p className="mt-3 text-xs text-green-700 bg-green-50 border border-green-100 rounded-xl px-3 py-2 flex items-center gap-1.5">
                                    🎉 <strong>Free shipping</strong> applied — your order is over ₹{FREE_THRESHOLD}!
                                </p>
                            )}
                        </div>

                        {/* Step 3 — Shipping Speed */}
                        <div className="bg-white rounded-2xl border border-gray-100 p-6">
                            <Step n="3" label="Shipping Speed" />
                            <div className="space-y-3">
                                {SPEEDS.map((s) => {
                                    const fee = pricing.isFreeShipping ? 0 : ZONE_FEES[zone] + s.extra;
                                    return (
                                        <label key={s.key}
                                            className={`flex items-center justify-between p-4 border-2 rounded-xl cursor-pointer transition ${speed === s.key ? 'border-green-500 bg-green-50' : 'border-gray-100 hover:border-gray-300'}`}>
                                            <div className="flex items-center gap-3">
                                                <input type="radio" name="speed" value={s.key} checked={speed === s.key}
                                                    onChange={() => setSpeed(s.key)} className="accent-green-600" />
                                                <div>
                                                    <p className="font-semibold text-gray-800 text-sm">{s.label}</p>
                                                    <p className="text-xs text-green-700 font-medium">
                                                        Arriving: {speed === s.key ? pricing.deliveryRange : '—'}
                                                    </p>
                                                </div>
                                            </div>
                                            <span className={`text-sm font-bold shrink-0 ${pricing.isFreeShipping ? 'text-green-600' : 'text-gray-700'}`}>
                                                {pricing.isFreeShipping ? 'FREE' : fee === 0 ? 'FREE' : `+₹${s.extra === 0 ? ZONE_FEES[zone] : s.extra}`}
                                            </span>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Step 4 — Payment */}
                        <div className="bg-white rounded-2xl border border-gray-100 p-6">
                            <Step n="4" label="Payment Method" />
                            <div className="space-y-3">
                                {PAYMENT_METHODS.map((pm) => (
                                    <label key={pm.value}
                                        className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition ${paymentMethod === pm.value ? 'border-green-500 bg-green-50' : 'border-gray-100 hover:border-gray-300'}`}>
                                        <input type="radio" name="payment" value={pm.value}
                                            checked={paymentMethod === pm.value}
                                            onChange={() => setPaymentMethod(pm.value)}
                                            className="accent-green-600" />
                                        <span className="font-medium text-gray-800">{pm.label}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {error && (
                            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
                                ⚠️ {error}
                            </div>
                        )}
                    </div>

                    {/* ── Right column: Order Summary ── */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl border border-gray-100 p-6 sticky top-20">
                            <h2 className="font-bold text-gray-900 mb-4">🧾 Order Summary</h2>

                            {/* Product list */}
                            <div className="space-y-3 max-h-56 overflow-y-auto pr-1 mb-4">
                                {items.map((item) => (
                                    <div key={item._id} className="flex items-center gap-3">
                                        <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl shrink-0 ${CAT_BG[item.category] || 'bg-gray-100'}`}>
                                            {CAT_EMOJI[item.category] || '🛒'}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-gray-800 leading-snug">{item.name}</p>
                                            <p className="text-xs text-gray-400 mt-0.5">Qty: {item.cartQty} · ₹{item.price} each</p>
                                        </div>
                                        <span className="text-sm font-bold text-green-700 shrink-0">₹{(item.price * item.cartQty).toFixed(0)}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Price Breakdown */}
                            <div className="border-t border-dashed border-gray-200 pt-4 space-y-2 text-sm">
                                <div className="flex justify-between text-gray-600">
                                    <span>Subtotal ({items.length} item{items.length !== 1 ? 's' : ''})</span>
                                    <span>₹{subtotal.toFixed(0)}</span>
                                </div>

                                {/* Shipping */}
                                <div className="flex justify-between text-gray-600">
                                    <span>Shipping ({speed})</span>
                                    {pricing.isFreeShipping || pricing.shippingFee === 0
                                        ? <span className="text-green-600 font-semibold">FREE</span>
                                        : <span>₹{pricing.shippingFee}</span>}
                                </div>

                                {/* GST tax breakdown */}
                                <div className="flex justify-between text-gray-600">
                                    <span className="flex items-center gap-1">
                                        GST Tax
                                        <span className="text-xs text-gray-400" title={
                                            Object.entries(pricing.taxBreakdown)
                                                .map(([k, v]) => `${k}: ₹${v}`).join(', ')
                                        }>ℹ️</span>
                                    </span>
                                    <span>₹{pricing.taxAmount.toFixed(2)}</span>
                                </div>
                                {Object.entries(pricing.taxBreakdown).map(([label, amount]) => (
                                    <div key={label} className="flex justify-between text-xs text-gray-400 pl-3">
                                        <span>{label}</span>
                                        <span>₹{amount.toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Grand Total */}
                            <div className="border-t border-gray-200 mt-3 pt-3 flex justify-between items-center">
                                <span className="font-bold text-gray-900">Grand Total</span>
                                <span className="text-xl font-extrabold text-green-600">₹{pricing.grandTotal.toFixed(0)}</span>
                            </div>

                            {/* Delivery date */}
                            <div className="mt-3 bg-green-50 border border-green-100 rounded-xl px-3 py-2.5 text-xs text-green-700">
                                <p className="font-semibold">📅 Estimated Delivery</p>
                                <p className="mt-0.5">{pricing.deliveryRange}</p>
                            </div>

                            {/* Delivery address preview */}
                            {selectedAddr && !useNew && (
                                <div className="mt-3 bg-gray-50 border border-gray-100 rounded-xl p-3 text-xs text-gray-500">
                                    <p className="font-semibold text-gray-700 mb-1">📍 Delivering to</p>
                                    <p>{selectedAddr.street}, {selectedAddr.city}</p>
                                    <p>{selectedAddr.state} — {selectedAddr.pincode}</p>
                                </div>
                            )}

                            <button type="submit" disabled={loading}
                                className="mt-5 w-full bg-green-600 hover:bg-green-700 disabled:opacity-60
                                           text-white font-bold py-3.5 rounded-xl transition flex items-center justify-center gap-2">
                                {loading ? <><span className="animate-spin">⏳</span> Placing Order...</> : '🛒 Place Order'}
                            </button>
                            <p className="text-xs text-gray-400 text-center mt-3">🔒 Secure checkout · FarmDirect</p>
                        </div>
                    </div>

                </div>
            </form>
        </div>
    );
};

export default CheckoutPage;
