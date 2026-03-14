/**
 * ProductCardSkeleton — shimmer placeholder shown while product data loads.
 * Matches the exact layout of ProductCard so there's no layout shift.
 */
const ProductCardSkeleton = () => (
    <div className="rounded-2xl bg-white shadow-sm border border-gray-100 overflow-hidden animate-pulse">
        {/* Image area */}
        <div className="h-48 bg-gray-200" />
        {/* Content area */}
        <div className="p-4 space-y-3">
            <div className="h-3 bg-gray-200 rounded-full w-1/3" />
            <div className="h-4 bg-gray-200 rounded-full w-4/5" />
            <div className="h-3 bg-gray-200 rounded-full w-3/5" />
            <div className="h-3 bg-gray-200 rounded-full w-2/5" />
            <div className="flex items-center justify-between mt-2">
                <div className="h-6 bg-gray-200 rounded-full w-1/3" />
                <div className="h-3 bg-gray-200 rounded-full w-1/4" />
            </div>
            <div className="h-10 bg-gray-200 rounded-xl mt-1" />
        </div>
    </div>
);

export default ProductCardSkeleton;
