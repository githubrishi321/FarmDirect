import { useEffect, useState } from 'react';
import { getMyProducts, createProduct, updateProduct, deleteProduct } from '../services/productService';
import { getFarmerSummary } from '../services/reviewService';
import StarRating from '../components/StarRating';

const CATEGORIES = ['vegetables', 'fruits', 'dairy', 'grains', 'poultry', 'other'];

const EMPTY_FORM = { name: '', category: 'vegetables', price: '', quantity: '', description: '' };

// ─── Small inline modal ────────────────────────────────────────────────────────
const ProductModal = ({ initial, onSave, onClose }) => {
    const [form, setForm] = useState(initial || EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true); setError('');
        try {
            const payload = { ...form, price: Number(form.price), quantity: Number(form.quantity) };
            if (initial?._id) {
                const { data } = await updateProduct(initial._id, payload);
                onSave(data.data, 'edit');
            } else {
                const { data } = await createProduct(payload);
                onSave(data.data, 'add');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong');
        } finally { setSaving(false); }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 z-10">
                <div className="flex items-center justify-between mb-5">
                    <h2 className="text-lg font-bold text-gray-900">
                        {initial?._id ? '✏️ Edit Product' : '➕ Add New Product'}
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
                </div>

                <form onSubmit={submit} className="space-y-4">
                    {/* Name */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Product Name *</label>
                        <input
                            name="name" value={form.name} onChange={handle} required placeholder="e.g. Fresh Tomatoes"
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 transition"
                        />
                    </div>

                    {/* Category + Price */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Category *</label>
                            <select
                                name="category" value={form.category} onChange={handle} required
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 transition capitalize"
                            >
                                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Price (₹) *</label>
                            <input
                                name="price" value={form.price} onChange={handle} required type="number" min="0" placeholder="0"
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 transition"
                            />
                        </div>
                    </div>

                    {/* Quantity */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Quantity (units available) *</label>
                        <input
                            name="quantity" value={form.quantity} onChange={handle} required type="number" min="0" placeholder="0"
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 transition"
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                        <textarea
                            name="description" value={form.description} onChange={handle} rows={3} placeholder="Briefly describe the product..."
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 transition resize-none"
                        />
                    </div>

                    {error && (
                        <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2.5 rounded-xl">
                            ⚠️ {error}
                        </div>
                    )}

                    <div className="flex gap-3 pt-1">
                        <button type="button" onClick={onClose}
                            className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition">
                            Cancel
                        </button>
                        <button type="submit" disabled={saving}
                            className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white rounded-xl text-sm font-bold transition">
                            {saving ? 'Saving...' : (initial?._id ? 'Update Product' : 'Add Product')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// ─── Main Dashboard ───────────────────────────────────────────────────────────
const FarmerDashboard = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(null);
    const [ratingSummary, setRatingSummary] = useState(null); // { product, packaging, overall, count }

    useEffect(() => {
        (async () => {
            try {
                const [prodRes, ratingRes] = await Promise.allSettled([
                    getMyProducts(),
                    getFarmerSummary(),
                ]);
                if (prodRes.status === 'fulfilled') setProducts(prodRes.value.data.data);
                if (ratingRes.status === 'fulfilled' && ratingRes.value.data.summary) {
                    setRatingSummary({ ...ratingRes.value.data.summary, count: ratingRes.value.data.count });
                }
            } catch (err) { console.error(err); }
            finally { setLoading(false); }
        })();
    }, []);

    const handleSave = (product, mode) => {
        if (mode === 'add') setProducts((p) => [product, ...p]);
        else setProducts((p) => p.map((x) => x._id === product._id ? product : x));
        setModal(null);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this product?')) return;
        try {
            await deleteProduct(id);
            setProducts((p) => p.filter((x) => x._id !== id));
        } catch (err) { alert(err.response?.data?.message || 'Delete failed'); }
    };

    if (loading)
        return <div className="flex items-center justify-center h-48 text-gray-400">Loading products...</div>;

    return (
        <div className="space-y-6">
            {/* Modal */}
            {modal !== null && (
                <ProductModal
                    initial={modal === 'add' ? null : modal}
                    onSave={handleSave}
                    onClose={() => setModal(null)}
                />
            )}

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                    { label: 'Total Products', value: products.length, icon: '🌾', color: 'bg-green-50 border-green-200' },
                    { label: 'In Stock', value: products.filter((p) => p.quantity > 0).length, icon: '✅', color: 'bg-blue-50 border-blue-200' },
                    { label: 'Out of Stock', value: products.filter((p) => p.quantity === 0).length, icon: '⚠️', color: 'bg-red-50 border-red-200' },
                ].map((stat) => (
                    <div key={stat.label} className={`rounded-xl border p-5 ${stat.color}`}>
                        <p className="text-2xl mb-1">{stat.icon}</p>
                        <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                        <p className="text-sm text-gray-500">{stat.label}</p>
                    </div>
                ))}
            </div>

            {/* ── Customer Ratings Summary ───────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <h3 className="font-semibold text-gray-700 mb-4">⭐ Customer Ratings</h3>
                {!ratingSummary ? (
                    <p className="text-sm text-gray-400">No ratings yet — ratings will appear here once customers review their orders.</p>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {[
                            { label: 'Product Quality', value: ratingSummary.product, icon: '🌾' },
                            { label: 'Packaging', value: ratingSummary.packaging, icon: '📦' },
                            { label: 'Overall', value: ratingSummary.overall, icon: '⭐' },
                        ].map(({ label, value, icon }) => (
                            <div key={label} className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                                <p className="text-sm font-semibold text-gray-600 mb-2">{icon} {label}</p>
                                <StarRating value={value} readOnly size="md" />
                                <p className="text-xs text-gray-400 mt-1">Based on {ratingSummary.count} review{ratingSummary.count !== 1 ? 's' : ''}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="font-semibold text-gray-700">My Listed Products</h3>
                    <button
                        onClick={() => setModal('add')}
                        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition"
                    >
                        ＋ Add Product
                    </button>
                </div>

                {products.length === 0 ? (
                    <div className="text-center py-16">
                        <p className="text-5xl mb-3">🌱</p>
                        <p className="text-gray-500 font-medium">No products yet.</p>
                        <button
                            onClick={() => setModal('add')}
                            className="mt-4 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
                        >
                            Add your first product
                        </button>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-100">
                            <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                                <tr>
                                    {['Name', 'Category', 'Price', 'Quantity', 'Actions'].map((h) => (
                                        <th key={h} className="px-5 py-3 text-left font-semibold">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 text-sm text-gray-700">
                                {products.map((p) => (
                                    <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-5 py-3 font-medium">{p.name}</td>
                                        <td className="px-5 py-3">
                                            <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs capitalize">{p.category}</span>
                                        </td>
                                        <td className="px-5 py-3 font-semibold text-green-600">₹{p.price}</td>
                                        <td className="px-5 py-3">
                                            <span className={`font-medium ${p.quantity === 0 ? 'text-red-500' : 'text-gray-700'}`}>{p.quantity}</span>
                                        </td>
                                        <td className="px-5 py-3">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => setModal(p)}
                                                    className="px-3 py-1 bg-blue-50 text-blue-600 border border-blue-200 rounded-lg text-xs font-semibold hover:bg-blue-100 transition"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(p._id)}
                                                    className="px-3 py-1 bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-semibold hover:bg-red-100 transition"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FarmerDashboard;
