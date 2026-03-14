/**
 * PageLoader — branded loading skeleton shown while lazy routes are loading.
 * Used as the Suspense fallback and in ProtectedRoute.
 */
const PageLoader = () => (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="flex flex-col items-center gap-4">
            {/* Animated logo */}
            <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-4 border-green-100" />
                <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-green-600 animate-spin" />
                <span className="absolute inset-0 flex items-center justify-center text-2xl">🌾</span>
            </div>
            <p className="text-sm font-semibold text-gray-400 tracking-wide animate-pulse">Loading...</p>
        </div>
    </div>
);

export default PageLoader;
