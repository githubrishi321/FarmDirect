import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getStats } from '../services/productService';

const features = [
    { icon: '🥦', title: 'Fresh & Organic', desc: 'Directly sourced from verified local farms. No middlemen, maximum freshness.' },
    { icon: '🚚', title: 'Fast Delivery', desc: 'Our dedicated delivery workers ensure your order arrives the same day.' },
    { icon: '💰', title: 'Best Prices', desc: 'Cutting out the middleman means better prices for both farmers and customers.' },
    { icon: '🌱', title: 'Support Farmers', desc: 'Every purchase directly supports local farming families in your community.' },
];

const Home = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);

    useEffect(() => {
        getStats()
            .then(({ data }) => setStats(data.data))
            .catch(() => { }); // fail silently — stats are non-critical
    }, []);

    // Format number: 1234 → "1.2K", 1234567 → "1.2M"
    const fmt = (n) => {
        if (!n && n !== 0) return '—';
        if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M+`;
        if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K+`;
        return `${n}`;
    };

    const statCards = stats
        ? [
            { value: fmt(stats.farmers), label: 'Local Farmers' },
            { value: fmt(stats.customers), label: 'Happy Customers' },
            { value: fmt(stats.products), label: 'Products Listed' },
            { value: fmt(stats.deliveredOrders), label: 'Orders Delivered' },
        ]
        : [
            { value: '...', label: 'Local Farmers' },
            { value: '...', label: 'Happy Customers' },
            { value: '...', label: 'Products Listed' },
            { value: '...', label: 'Orders Delivered' },
        ];

    return (
        <div className="min-h-screen bg-white">
            {/* Navbar */}
            <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
                <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
                    <span className="text-xl font-bold text-green-700">🌾 FarmDirect</span>
                    <div className="flex items-center gap-3">
                        <Link to="/products" className="text-sm text-gray-600 hover:text-green-700 font-medium transition">Browse</Link>
                        {user ? (
                            <Link
                                to={{
                                    farmer: '/farmer/dashboard',
                                    customer: '/customer/orders',
                                    worker: '/worker/dashboard',
                                    admin: '/admin/dashboard',
                                }[user.role] || '/'}
                                className="bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-4 py-2 rounded-full transition"
                            >
                                Dashboard →
                            </Link>
                        ) : (
                            <>
                                <Link to="/login" className="text-sm text-gray-600 hover:text-green-700 font-medium transition">Login</Link>
                                <Link to="/register" className="bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-4 py-2 rounded-full transition">
                                    Get Started
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </nav>

            {/* Hero */}
            <section className="relative overflow-hidden bg-gradient-to-br from-green-700 via-green-600 to-emerald-500">
                <div className="absolute inset-0 bg-black/10" />
                <div className="relative max-w-6xl mx-auto px-4 py-28 text-center">
                    <span className="inline-block bg-white/20 text-white text-sm font-semibold px-4 py-1.5 rounded-full mb-6">
                        🌱 Farm to table, simplified
                    </span>
                    <h1 className="text-5xl md:text-6xl font-extrabold text-white leading-tight mb-6">
                        Fresh Produce, <br className="hidden md:block" />
                        <span className="text-emerald-200">Direct from Farmers</span>
                    </h1>
                    <p className="text-green-100 text-lg md:text-xl max-w-2xl mx-auto mb-10">
                        Skip the supermarket. Connect directly with local farmers and get the freshest vegetables, fruits, and grains delivered to your door.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link to="/products" className="bg-white text-green-700 hover:bg-green-50 font-bold px-8 py-4 rounded-full text-base transition shadow-lg">
                            🛒 Shop Now
                        </Link>
                        {!user && (
                            <Link to="/register" className="border-2 border-white text-white hover:bg-white/10 font-bold px-8 py-4 rounded-full text-base transition">
                                Join as Farmer
                            </Link>
                        )}
                    </div>
                </div>
            </section>

            {/* Stats — real numbers from DB */}
            <section className="bg-green-700 py-10">
                <div className="max-w-6xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                    {statCards.map((s) => (
                        <div key={s.label}>
                            <p className={`text-3xl font-extrabold text-white transition-opacity ${stats ? 'opacity-100' : 'opacity-50'}`}>
                                {s.value}
                            </p>
                            <p className="text-green-200 text-sm mt-1">{s.label}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Features */}
            <section className="py-20 bg-gray-50">
                <div className="max-w-6xl mx-auto px-4">
                    <div className="text-center mb-14">
                        <h2 className="text-3xl font-bold text-gray-900">Why FarmDirect?</h2>
                        <p className="text-gray-500 mt-2">The smarter way to buy and sell fresh produce</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {features.map((f) => (
                            <div key={f.title} className="bg-white border border-gray-100 rounded-2xl p-6 hover:shadow-md transition">
                                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-2xl mb-4">{f.icon}</div>
                                <h3 className="font-bold text-gray-900 mb-2">{f.title}</h3>
                                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-20 bg-white">
                <div className="max-w-3xl mx-auto text-center px-4">
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to get started?</h2>
                    <p className="text-gray-500 mb-8">Join FarmDirect today. It's free for customers and affordable for farmers.</p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link to="/register?role=customer" className="bg-green-600 hover:bg-green-700 text-white font-bold px-8 py-4 rounded-full transition">
                            🛒 I want to buy
                        </Link>
                        <Link to="/register?role=farmer" className="border-2 border-green-600 text-green-600 hover:bg-green-50 font-bold px-8 py-4 rounded-full transition">
                            🌾 I want to sell
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 text-gray-400 py-8 text-center text-sm">
                <p>© 2026 FarmDirect. Fresh produce, direct connections.</p>
            </footer>
        </div>
    );
};

export default Home;
