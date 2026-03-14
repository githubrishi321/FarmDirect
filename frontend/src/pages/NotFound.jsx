import { Link } from 'react-router-dom';

const NotFound = () => (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center text-center px-4">
        <div className="text-8xl mb-6">🌾</div>
        <h1 className="text-6xl font-extrabold text-green-700 mb-2">404</h1>
        <p className="text-2xl font-bold text-gray-800 mb-2">Page not found</p>
        <p className="text-gray-500 mb-8 max-w-md">
            Looks like this page got lost in the field. Let's get you back to familiar ground.
        </p>
        <div className="flex gap-4 flex-wrap justify-center">
            <Link
                to="/"
                className="bg-green-600 hover:bg-green-700 text-white font-bold px-6 py-3 rounded-xl transition"
            >
                🏠 Go Home
            </Link>
            <Link
                to="/products"
                className="border-2 border-green-600 text-green-600 hover:bg-green-50 font-bold px-6 py-3 rounded-xl transition"
            >
                🛒 Browse Products
            </Link>
        </div>
    </div>
);

export default NotFound;
