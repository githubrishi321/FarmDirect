import { useState } from 'react';
import StarRating from './StarRating';
import { submitReview } from '../services/reviewService';

const RATING_LABELS = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

const ASPECTS = [
    { key: 'product', label: 'Product Quality', icon: '🌾', hint: 'Freshness & quality of the item' },
    { key: 'packaging', label: 'Packaging', icon: '📦', hint: 'Was it safely & cleanly packed?' },
    { key: 'delivery', label: 'Delivery', icon: '🚚', hint: 'Speed & condition on arrival' },
];

// Single product rating panel
const ProductRatingPanel = ({ product, ratings, onChange }) => (
    <div className="bg-gray-50 rounded-xl p-4 space-y-3">
        {/* Product header */}
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center text-lg shrink-0">🌾</div>
            <p className="font-bold text-gray-800 text-sm">{product.name}</p>
        </div>

        {/* Aspect rows */}
        {ASPECTS.map(({ key, label, icon, hint }) => (
            <div key={key} className="flex items-center gap-3">
                <div className="w-24 shrink-0">
                    <p className="text-xs font-semibold text-gray-600">{icon} {label}</p>
                    <p className="text-xs text-gray-400">{hint}</p>
                </div>
                <div className="flex items-center gap-2">
                    <StarRating value={ratings[key]} onChange={(v) => onChange(key, v)} size="md" />
                    {ratings[key] > 0 && (
                        <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                            {RATING_LABELS[ratings[key]]}
                        </span>
                    )}
                </div>
            </div>
        ))}
    </div>
);

const ReviewModal = ({ order, onClose, onSubmitted }) => {
    // Per-product state: { [productId]: { product:0, packaging:0, delivery:0, review:'' } }
    const [productRatings, setProductRatings] = useState(() => {
        const init = {};
        order.items?.forEach((item) => {
            const pid = item.productId?._id || item.productId;
            init[pid] = { product: 0, packaging: 0, delivery: 0, review: '' };
        });
        return init;
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const setRating = (productId, key, val) =>
        setProductRatings((prev) => ({
            ...prev,
            [productId]: { ...prev[productId], [key]: val },
        }));

    const setReviewText = (productId, text) =>
        setProductRatings((prev) => ({
            ...prev,
            [productId]: { ...prev[productId], review: text },
        }));

    const allRated = Object.values(productRatings).every(
        (r) => r.product && r.packaging && r.delivery
    );

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!allRated) { setError('Please rate all aspects for every product.'); return; }
        setSaving(true); setError('');
        try {
            const reviews = Object.entries(productRatings).map(([productId, r]) => ({
                productId,
                ratings: { product: r.product, packaging: r.packaging, delivery: r.delivery },
                review: r.review,
            }));
            await submitReview({ orderId: order._id, reviews });
            onSubmitted(order._id);
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit review');
        } finally { setSaving(false); }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg z-10 overflow-hidden max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="bg-gradient-to-r from-amber-500 to-orange-400 px-6 py-5 text-white shrink-0">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-bold">Rate Your Order</h2>
                            <p className="text-amber-100 text-sm mt-0.5">
                                Order #{order._id.slice(-8).toUpperCase()} · {order.items?.length} product{order.items?.length !== 1 ? 's' : ''}
                            </p>
                        </div>
                        <button onClick={onClose} className="text-white/70 hover:text-white text-2xl leading-none">×</button>
                    </div>
                </div>

                {/* Scrollable body */}
                <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 p-6 space-y-4">
                    {order.items?.map((item) => {
                        const pid = item.productId?._id || item.productId;
                        const product = item.productId || { name: 'Product', _id: pid };
                        const ratings = productRatings[pid] || {};

                        return (
                            <div key={pid}>
                                <ProductRatingPanel
                                    product={product}
                                    ratings={ratings}
                                    onChange={(key, val) => setRating(pid, key, val)}
                                />
                                {/* Optional text review per product */}
                                <textarea
                                    value={ratings.review}
                                    onChange={(e) => setReviewText(pid, e.target.value)}
                                    maxLength={500}
                                    rows={2}
                                    placeholder={`Write about ${product.name}... (optional)`}
                                    className="w-full mt-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 transition resize-none"
                                />
                            </div>
                        );
                    })}

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2.5 rounded-xl">
                            ⚠️ {error}
                        </div>
                    )}

                    <div className="flex gap-3 pt-1">
                        <button type="button" onClick={onClose}
                            className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition">
                            Cancel
                        </button>
                        <button type="submit" disabled={saving || !allRated}
                            className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold rounded-xl transition">
                            {saving ? '⏳ Submitting...' : '⭐ Submit Reviews'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ReviewModal;
