import { useEffect, useState, useRef } from 'react';
import { getMyProducts, createProduct, updateProduct, deleteProduct } from '../services/productService';

const CATEGORIES = ['vegetables', 'fruits', 'dairy', 'grains', 'poultry', 'other'];

const EMPTY_FORM = {
    name: '', category: 'vegetables', price: '', quantity: '', description: '',
};

// Category emoji fallback (used in table too)
const categoryEmoji = {
    vegetables: '🥦', fruits: '🍎', dairy: '🥛', grains: '🌾', poultry: '🍗', other: '🛒',
};

// ─── Image Upload Zone ────────────────────────────────────────────────────────
const ImageUpload = ({ existingUrl, onFile }) => {
    const [preview, setPreview] = useState(existingUrl || null);
    const [isDrag, setIsDrag] = useState(false);
    const [fileErr, setFileErr] = useState('');
    const inputRef = useRef();

    const ALLOWED = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const MAX_MB = 2;

    const validate = (file) => {
        if (!file) return;
        if (!ALLOWED.includes(file.type)) {
            setFileErr('Only JPG, PNG, or WebP images are allowed.');
            return;
        }
        if (file.size > MAX_MB * 1024 * 1024) {
            setFileErr(`Image must be under ${MAX_MB} MB.`);
            return;
        }
        setFileErr('');
        setPreview(URL.createObjectURL(file));
        onFile(file);
    };

    const onDrop = (e) => {
        e.preventDefault(); setIsDrag(false);
        validate(e.dataTransfer.files[0]);
    };

    return (
        <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">
                Product Image {existingUrl ? '(upload new to replace)' : ''}
            </label>

            {/* Preview or drop zone */}
            {preview ? (
                <div className="relative w-full h-40 rounded-xl overflow-hidden border border-gray-200 group">
                    <img src={preview} alt="preview" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                    <button
                        type="button"
                        onClick={() => { setPreview(null); onFile(null); }}
                        className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition"
                    >
                        ✕ Remove
                    </button>
                    <button
                        type="button"
                        onClick={() => inputRef.current?.click()}
                        className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition"
                    >
                        🔄 Change
                    </button>
                </div>
            ) : (
                <div
                    onClick={() => inputRef.current?.click()}
                    onDragOver={(e) => { e.preventDefault(); setIsDrag(true); }}
                    onDragLeave={() => setIsDrag(false)}
                    onDrop={onDrop}
                    className={`w-full h-36 border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer transition
                        ${isDrag ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-gray-50 hover:border-green-400 hover:bg-green-50'}`}
                >
                    <span className="text-3xl">📸</span>
                    <p className="text-sm text-gray-500 font-medium">Drag & drop or <span className="text-green-600 underline">browse</span></p>
                    <p className="text-xs text-gray-400">JPG, PNG, WebP · max 2 MB</p>
                </div>
            )}

            <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => validate(e.target.files[0])}
            />

            {fileErr && (
                <p className="text-xs text-red-600 flex items-center gap-1">⚠️ {fileErr}</p>
            )}
        </div>
    );
};

// ─── Modal ────────────────────────────────────────────────────────────────────
const ProductModal = ({ initial, onSave, onClose }) => {
    const [form, setForm] = useState(initial ? {
        name: initial.name, category: initial.category,
        price: initial.price, quantity: initial.quantity, description: initial.description || '',
    } : EMPTY_FORM);
    const [imageFile, setImageFile] = useState(null); // File object
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const isEdit = !!initial?._id;

    const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true); setError('');
        try {
            // Build FormData — required for multipart/form-data upload
            const fd = new FormData();
            fd.append('name', form.name);
            fd.append('category', form.category);
            fd.append('price', Number(form.price));
            fd.append('quantity', Number(form.quantity));
            fd.append('description', form.description);
            if (imageFile) fd.append('image', imageFile);

            const { data } = isEdit
                ? await updateProduct(initial._id, fd)
                : await createProduct(fd);
            onSave(data.data, isEdit ? 'edit' : 'add');
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong');
        } finally { setSaving(false); }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 z-10 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-5">
                    <h2 className="text-lg font-bold text-gray-900">
                        {isEdit ? '✏️ Edit Product' : '➕ Add New Product'}
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
                </div>

                <form onSubmit={submit} className="space-y-4">
                    {/* Image Upload */}
                    <ImageUpload
                        existingUrl={initial?.image}
                        onFile={setImageFile}
                    />

                    {/* Name */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Product Name *</label>
                        <input name="name" value={form.name} onChange={handle} required placeholder="e.g. Fresh Tomatoes"
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 transition" />
                    </div>

                    {/* Category + Price */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Category *</label>
                            <select name="category" value={form.category} onChange={handle} required
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 transition capitalize">
                                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Price (₹) *</label>
                            <input name="price" value={form.price} onChange={handle} required type="number" min="0" placeholder="0"
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 transition" />
                        </div>
                    </div>

                    {/* Quantity */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Quantity available *</label>
                        <input name="quantity" value={form.quantity} onChange={handle} required type="number" min="0" placeholder="0"
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 transition" />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                        <textarea name="description" value={form.description} onChange={handle} rows={3}
                            placeholder="Briefly describe the product..."
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 transition resize-none" />
                    </div>

                    {error && (
                        <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2.5 rounded-xl">
                            ⚠️ {error}
                        </div>
                    )}

                    {saving && (
                        <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 text-blue-700 text-sm px-4 py-3 rounded-xl">
                            <svg className="animate-spin h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4A8 8 0 104 12z" />
                            </svg>
                            Uploading image &amp; saving product…
                        </div>
                    )}

                    <div className="flex gap-3 pt-1">
                        <button type="button" onClick={onClose}
                            className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition">
                            Cancel
                        </button>
                        <button type="submit" disabled={saving}
                            className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white rounded-xl text-sm font-bold transition">
                            {saving ? 'Saving...' : (isEdit ? 'Update Product' : 'Add Product')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// ─── Page ─────────────────────────────────────────────────────────────────────
const FarmerProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(null);

    useEffect(() => {
        (async () => {
            try { const { data } = await getMyProducts(); setProducts(data.data); }
            catch (err) { console.error(err); }
            finally { setLoading(false); }
        })();
    }, []);

    const handleSave = (product, mode) => {
        setProducts((prev) =>
            mode === 'add' ? [product, ...prev] : prev.map((x) => x._id === product._id ? product : x)
        );
        setModal(null);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this product?')) return;
        try { await deleteProduct(id); setProducts((p) => p.filter((x) => x._id !== id)); }
        catch (err) { alert(err.response?.data?.message || 'Delete failed'); }
    };

    if (loading)
        return <div className="flex items-center justify-center h-48 text-gray-400">Loading products...</div>;

    return (
        <div className="space-y-5">
            {modal !== null && (
                <ProductModal
                    initial={modal === 'add' ? null : modal}
                    onSave={handleSave}
                    onClose={() => setModal(null)}
                />
            )}

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                    <h2 className="text-xl font-bold text-gray-900">My Products</h2>
                    <p className="text-sm text-gray-400 mt-0.5">{products.length} product{products.length !== 1 ? 's' : ''} listed</p>
                </div>
                <button
                    onClick={() => setModal('add')}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-4 min-h-[44px] rounded-xl transition"
                >
                    ＋ Add Product
                </button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                {products.length === 0 ? (
                    <div className="text-center py-16">
                        <p className="text-5xl mb-3">🌱</p>
                        <p className="text-gray-500 font-medium">No products listed yet.</p>
                        <button onClick={() => setModal('add')}
                            className="mt-4 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition">
                            Add your first product
                        </button>
                    </div>
                ) : (
                    <>
                        {/* ── MOBILE: stacked cards (hidden on md+) ── */}
                        <div className="block md:hidden divide-y divide-gray-50">
                            {products.map((p) => (
                                <div key={p._id} className="flex gap-3 p-4">
                                    {/* Thumbnail */}
                                    {p.image ? (
                                        <img
                                            src={p.image} alt={p.name}
                                            loading="lazy" decoding="async"
                                            className="w-16 h-16 object-cover rounded-xl border border-gray-100 shrink-0"
                                        />
                                    ) : (
                                        <div className="w-16 h-16 bg-green-50 rounded-xl flex items-center justify-center text-3xl border border-gray-100 shrink-0">
                                            {categoryEmoji[p.category] || '🛒'}
                                        </div>
                                    )}
                                    {/* Info */}
                                    <div className="flex-1 min-w-0 space-y-1">
                                        <p className="font-bold text-gray-900 text-sm leading-tight truncate">{p.name}</p>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs capitalize font-medium">{p.category}</span>
                                            <span className="font-bold text-green-600 text-sm">₹{p.price}</span>
                                            <span className={`text-xs font-semibold ${p.quantity === 0 ? 'text-red-500' : 'text-gray-500'}`}>
                                                {p.quantity === 0 ? '⚠️ Out of stock' : `${p.quantity} in stock`}
                                            </span>
                                        </div>
                                        {p.description && (
                                            <p className="text-xs text-gray-400 line-clamp-1">{p.description}</p>
                                        )}
                                        {/* Full-width action buttons for touch */}
                                        <div className="flex gap-2 pt-1">
                                            <button onClick={() => setModal(p)}
                                                className="flex-1 min-h-[44px] bg-blue-50 text-blue-600 border border-blue-200 rounded-xl text-sm font-semibold hover:bg-blue-100 transition">
                                                ✏️ Edit
                                            </button>
                                            <button onClick={() => handleDelete(p._id)}
                                                className="flex-1 min-h-[44px] bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-semibold hover:bg-red-100 transition">
                                                🗑 Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* ── DESKTOP: table (hidden on mobile) ── */}
                        <div className="hidden md:block overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-100">
                                <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                                    <tr>
                                        {['Image', 'Name', 'Category', 'Price', 'Stock', 'Description', 'Actions'].map((h) => (
                                            <th key={h} className="px-5 py-3 text-left font-semibold">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 text-sm text-gray-700">
                                    {products.map((p) => (
                                        <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-5 py-3">
                                                {p.image ? (
                                                    <img src={p.image} alt={p.name} loading="lazy" decoding="async"
                                                        className="w-12 h-12 object-cover rounded-xl border border-gray-100" />
                                                ) : (
                                                    <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-2xl border border-gray-100">
                                                        {categoryEmoji[p.category] || '🛒'}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-5 py-3 font-semibold text-gray-900">{p.name}</td>
                                            <td className="px-5 py-3">
                                                <span className="px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs capitalize font-medium">{p.category}</span>
                                            </td>
                                            <td className="px-5 py-3 font-bold text-green-600">₹{p.price}</td>
                                            <td className="px-5 py-3">
                                                <span className={`font-semibold ${p.quantity === 0 ? 'text-red-500' : 'text-gray-700'}`}>
                                                    {p.quantity === 0 ? '⚠️ Out' : p.quantity}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3 text-gray-400 max-w-xs truncate">{p.description || '—'}</td>
                                            <td className="px-5 py-3">
                                                <div className="flex items-center gap-2">
                                                    <button onClick={() => setModal(p)}
                                                        className="px-3 py-1.5 bg-blue-50 text-blue-600 border border-blue-200 rounded-lg text-xs font-semibold hover:bg-blue-100 transition">
                                                        Edit
                                                    </button>
                                                    <button onClick={() => handleDelete(p._id)}
                                                        className="px-3 py-1.5 bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-semibold hover:bg-red-100 transition">
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default FarmerProducts;
