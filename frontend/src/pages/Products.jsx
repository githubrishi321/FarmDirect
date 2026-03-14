import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getAllProducts } from '../services/productService';
import { getBatchAverages } from '../services/reviewService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import CartIcon from '../components/CartIcon';
import ProductCard from '../components/ProductCard';
import ProductCardSkeleton from '../components/ProductCardSkeleton';

const CATEGORIES = ['all', 'vegetables', 'fruits', 'dairy', 'grains', 'poultry', 'other'];
const PAGE_LIMIT = 16;

const categoryColors = {
    vegetables: 'bg-green-100 text-green-700',
    fruits: 'bg-orange-100 text-orange-700',
    grains: 'bg-yellow-100 text-yellow-700',
    dairy: 'bg-blue-100 text-blue-700',
    poultry: 'bg-red-100 text-red-700',
    other: 'bg-gray-100 text-gray-600',
};

const categoryEmoji = {
    vegetables: '🥦', fruits: '🍎', dairy: '🥛', grains: '🌾', poultry: '🍗', other: '🛒',
};

const Products = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('all');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [productRatings, setProductRatings] = useState({});
    const { addItem, items } = useCart();
    const { user } = useAuth();
    const isCustomer = !user || user.role === 'customer';

    // Keep a ref to the latest AbortController so we can cancel stale requests
    const abortRef = useRef(null);

    // ── Debounce search input (500ms) ─────────────────────────────────────────
    useEffect(() => {
        const t = setTimeout(() => {
            setSearch(searchInput.trim());
            setPage(1); // always reset to page 1 on new search
        }, 500);
        return () => clearTimeout(t);
    }, [searchInput]);

    // Reset to page 1 when category changes
    useEffect(() => {
        setPage(1);
    }, [category]);

    // ── Single unified fetch — reacts to search, category, OR page changing ──
    useEffect(() => {
        // Cancel any previous in-flight request
        abortRef.current?.abort();
        const controller = new AbortController();
        abortRef.current = controller;

        const isLoadMore = page > 1;
        if (isLoadMore) setLoadingMore(true);
        else {
            setLoading(true);
            setProducts([]);   // clear stale results only on fresh fetch
            setError('');
        }

        const params = { page, limit: PAGE_LIMIT };
        if (search) params.search = search;
        if (category !== 'all') params.category = category;

        getAllProducts(params)
            .then(({ data }) => {
                if (controller.signal.aborted) return; // stale response — discard
                const fetched = data.data ?? [];
                setProducts((prev) => isLoadMore ? [...prev, ...fetched] : fetched);
                setTotal(data.total ?? 0);
                setTotalPages(data.pages ?? 1);
                setError('');

                // Fetch ratings in background (non-critical)
                if (fetched.length > 0) {
                    const ids = fetched.map((p) => p._id);
                    getBatchAverages(ids)
                        .then(({ data: rData }) => {
                            if (!controller.signal.aborted)
                                setProductRatings((prev) => ({ ...prev, ...rData.data }));
                        })
                        .catch(() => { }); // ratings are optional
                }
            })
            .catch((err) => {
                if (controller.signal.aborted) return; // intentional cancel — ignore
                const msg = err?.response?.data?.message || 'Could not load products. Check your connection.';
                setError(msg);
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    if (isLoadMore) setLoadingMore(false);
                    else setLoading(false);
                }
            });

        return () => controller.abort();
    }, [search, category, page]); // single source of truth

    const handleLoadMore = () => setPage((p) => p + 1);
    const cartQtyFor = (id) => items.find((i) => i._id === id)?.cartQty || 0;
    const handleRetry = () => {
        setError('');
        setPage((p) => p); // trigger re-fetch by poking page (same value, new render)
        setSearch((s) => s);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Navbar */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-4 flex-wrap">
                    <Link to="/" className="text-xl font-bold text-green-700 shrink-0">🌾 FarmDirect</Link>
                    <div className="flex-1 flex items-center gap-3 flex-wrap">
                        {/* Search — debounced, triggers server-side query */}
                        <div className="relative flex-1 min-w-48">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
                            <input
                                type="text" placeholder="Search products..."
                                value={searchInput} onChange={(e) => setSearchInput(e.target.value)}
                                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-gray-50 focus:bg-white transition"
                            />
                        </div>
                        {/* Category filter */}
                        <select
                            value={category} onChange={(e) => setCategory(e.target.value)}
                            className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500 capitalize"
                        >
                            {CATEGORIES.map((c) => (
                                <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>
                            ))}
                        </select>
                        <CartIcon />
                        <Link to="/login" className="bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition">
                            Account
                        </Link>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 py-8">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">All Products</h2>
                    <span className="text-sm text-gray-500">
                        {total > 0 ? `${products.length} of ${total} results` : `${products.length} results`}
                    </span>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                        {[...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)}
                    </div>
                ) : error ? (
                    <div className="text-center py-20">
                        <p className="text-5xl mb-4">🚨</p>
                        <p className="font-semibold text-gray-700 text-lg mb-1">Something went wrong</p>
                        <p className="text-sm text-gray-400 mb-5">{error}</p>
                        <button
                            onClick={() => { setError(''); setProducts([]); setPage(1); }}
                            className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl text-sm transition"
                        >
                            🔄 Try Again
                        </button>
                    </div>
                ) : products.length === 0 ? (
                    <div className="text-center py-20 text-gray-400">
                        <p className="text-5xl mb-4">🌿</p>
                        <p className="font-semibold text-lg">No products found.</p>
                        {search && (
                            <button onClick={() => { setSearchInput(''); setSearch(''); }} className="mt-3 text-sm text-green-600 underline">
                                Clear search
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                            {products.map((p) => (
                                <ProductCard
                                    key={p._id}
                                    product={p}
                                    rating={productRatings[p._id]}
                                    onAddToCart={addItem}
                                    cartQty={cartQtyFor(p._id)}
                                    isCustomer={isCustomer}
                                />
                            ))}
                        </div>

                        {/* Load More */}
                        {page < totalPages && (
                            <div className="mt-10 text-center">
                                <button
                                    onClick={handleLoadMore}
                                    disabled={loadingMore}
                                    className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 text-white font-bold rounded-xl shadow-sm hover:shadow-md transition-all disabled:opacity-60"
                                >
                                    {loadingMore ? (
                                        <span className="flex items-center gap-2">
                                            <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                            Loading...
                                        </span>
                                    ) : `Load More (${total - products.length} remaining)`}
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default Products;
