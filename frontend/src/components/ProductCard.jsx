import { useState } from 'react';
import { Link } from 'react-router-dom';
import Badge from './Badge';
import StarRating from './StarRating';

// ── Category config ───────────────────────────────────────────────────────────
const CATEGORY_COLOR = {
    vegetables: 'green',
    fruits: 'orange',
    grains: 'yellow',
    dairy: 'blue',
    poultry: 'red',
    other: 'gray',
};

const CATEGORY_EMOJI = {
    vegetables: '🥦', fruits: '🍎', dairy: '🥛',
    grains: '🌾', poultry: '🍗', other: '🛒',
};

// ── Heart icon (UI only — no backend) ────────────────────────────────────────
const HeartIcon = ({ active, onClick }) => (
    <button
        onClick={onClick}
        aria-label="Add to wishlist"
        className={`w-8 h-8 flex items-center justify-center rounded-full backdrop-blur-sm border transition-all duration-200
            ${active
                ? 'bg-red-500/90 border-red-400/50 text-white scale-110'
                : 'bg-white/20 border-white/30 text-white hover:bg-red-500/70 hover:border-red-400/50'
            }`}
    >
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
    </button>
);

/**
 * ProductCard — premium marketplace product card
 *
 * Props:
 *   product       — product object from API
 *   rating        — { overall, product, packaging, delivery, count } from getBatchAverages
 *   onAddToCart   — (product) => void
 *   cartQty       — number of this product already in cart (0 if not in cart)
 *   isCustomer    — boolean (false = non-customer, shows locked state)
 */
const ProductCard = ({ product, rating, onAddToCart, cartQty = 0, isCustomer = true }) => {
    const [wishlisted, setWishlisted] = useState(false);
    const [imgLoaded, setImgLoaded] = useState(false);

    const outOfStock = product.quantity === 0;
    const inCart = cartQty > 0;
    const category = product.category || 'other';
    const color = CATEGORY_COLOR[category] || 'gray';
    const emoji = CATEGORY_EMOJI[category] || '🛒';

    return (
        <article
            className={`
                group relative flex flex-col bg-white rounded-2xl overflow-hidden
                border border-gray-100/80
                shadow-sm hover:shadow-xl
                transition-all duration-300 ease-out
                hover:-translate-y-1 hover:scale-[1.02]
                ${outOfStock ? 'opacity-80' : ''}
            `}
        >
            {/* ── Image area ─────────────────────────────────────────────── */}
            <div className="relative h-48 overflow-hidden bg-gray-50 flex-shrink-0">

                {/* Grayscale on out-of-stock */}
                {product.image ? (
                    <>
                        {/* Blur placeholder while loading */}
                        {!imgLoaded && (
                            <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 animate-pulse" />
                        )}
                        <img
                            src={product.image}
                            alt={product.name}
                            loading="lazy"
                            decoding="async"
                            onLoad={() => setImgLoaded(true)}
                            className={`
                                absolute inset-0 w-full h-full object-cover
                                transition-transform duration-500 ease-out
                                group-hover:scale-110
                                ${outOfStock ? 'grayscale' : ''}
                                ${imgLoaded ? 'opacity-100' : 'opacity-0'}
                            `}
                        />
                    </>
                ) : (
                    /* Emoji placeholder for products without images */
                    <div className={`
                        absolute inset-0 flex items-center justify-center text-6xl
                        bg-gradient-to-br
                        ${category === 'vegetables' ? 'from-green-50 to-emerald-100' : ''}
                        ${category === 'fruits' ? 'from-orange-50 to-amber-100' : ''}
                        ${category === 'dairy' ? 'from-blue-50 to-sky-100' : ''}
                        ${category === 'grains' ? 'from-yellow-50 to-amber-100' : ''}
                        ${category === 'poultry' ? 'from-red-50 to-rose-100' : ''}
                        ${category === 'other' ? 'from-gray-50 to-slate-100' : ''}
                        group-hover:scale-110 transition-transform duration-500
                        ${outOfStock ? 'grayscale' : ''}
                    `}>
                        {emoji}
                    </div>
                )}

                {/* Gradient overlay at bottom of image */}
                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />

                {/* Category badge — top-left glassmorphism */}
                <div className="absolute top-2.5 left-2.5">
                    <Badge variant="glass" color={color}>
                        {emoji} {category}
                    </Badge>
                </div>

                {/* Wishlist icon — top-right */}
                <div className="absolute top-2.5 right-2.5">
                    <HeartIcon
                        active={wishlisted}
                        onClick={(e) => { e.preventDefault(); setWishlisted((w) => !w); }}
                    />
                </div>

                {/* Out of stock ribbon on gradient */}
                {outOfStock && (
                    <div className="absolute bottom-2 left-2.5">
                        <Badge variant="glass" color="red">✗ Out of Stock</Badge>
                    </div>
                )}
            </div>

            {/* ── Content area ───────────────────────────────────────────── */}
            <div className="flex flex-col flex-1 p-4 gap-2">

                {/* Product name — 2-line clamp */}
                <h3 className="font-bold text-gray-900 text-sm leading-snug line-clamp-2 min-h-[2.5rem]">
                    {product.name}
                </h3>

                {/* Star rating with count */}
                <div className="flex items-center gap-1.5">
                    {rating && rating.count > 0 ? (
                        <>
                            <StarRating value={Math.round(rating.overall ?? rating.product ?? 0)} readOnly size="sm" />
                            <span className="text-xs text-gray-400 font-medium">
                                ({rating.count})
                            </span>
                        </>
                    ) : (
                        <span className="text-xs text-gray-300 italic">No reviews yet</span>
                    )}
                </div>

                {/* Farmer name */}
                {product.farmerId?.name && (
                    <p className="text-xs text-gray-400 flex items-center gap-1 truncate">
                        <span>🌾</span>
                        <span className="truncate">{product.farmerId.name}</span>
                    </p>
                )}

                {/* Price + stock row */}
                <div className="flex items-end justify-between mt-auto pt-1">
                    <div>
                        <span className="text-xl font-extrabold text-gray-900">₹{product.price}</span>
                        <span className="text-xs text-gray-400 ml-1">/ unit</span>
                    </div>

                    {/* Stock indicator */}
                    {!outOfStock && (
                        <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full
                            ${product.quantity <= 5
                                ? 'bg-amber-50 text-amber-600'
                                : 'bg-green-50 text-green-600'
                            }`}
                        >
                            <span className={`w-1.5 h-1.5 rounded-full ${product.quantity <= 5 ? 'bg-amber-500' : 'bg-green-500'}`} />
                            {product.quantity <= 5 ? `${product.quantity} left!` : `${product.quantity} in stock`}
                        </div>
                    )}
                </div>

                {/* Add to Cart button */}
                <div className="mt-2">
                    {!isCustomer ? (
                        /* Non-customer — locked state */
                        <div className="w-full py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-center text-xs font-semibold text-gray-400 select-none">
                            🔒 Customers Only
                        </div>
                    ) : outOfStock ? (
                        /* Out of stock */
                        <button
                            disabled
                            className="w-full py-2.5 rounded-xl bg-gray-100 text-gray-400 text-sm font-semibold cursor-not-allowed"
                        >
                            Out of Stock
                        </button>
                    ) : inCart ? (
                        /* Already in cart */
                        <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl px-3.5 py-2.5">
                            <span className="text-sm font-semibold text-green-700">
                                ✓ In Cart
                                <span className="text-green-500 font-normal text-xs ml-1">({cartQty})</span>
                            </span>
                            <Link
                                to="/cart"
                                className="text-xs font-bold text-green-700 hover:text-green-800 underline underline-offset-2 transition"
                            >
                                View Cart →
                            </Link>
                        </div>
                    ) : (
                        /* Default — Add to Cart */
                        <button
                            onClick={() => onAddToCart(product)}
                            className="
                                w-full py-2.5 rounded-xl text-sm font-bold text-white
                                bg-gradient-to-r from-green-600 to-emerald-500
                                hover:from-green-700 hover:to-emerald-600
                                active:scale-[0.98]
                                shadow-sm hover:shadow-md hover:shadow-green-200
                                transition-all duration-200
                                flex items-center justify-center gap-1.5
                            "
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            Add to Cart
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
};

export default ProductCard;
