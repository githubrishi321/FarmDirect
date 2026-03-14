import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../services/authService';
import { useAuth } from '../context/AuthContext';

const roles = [
    { value: 'customer', label: 'Customer', icon: '🛒', desc: 'Buy fresh produce' },
    { value: 'farmer', label: 'Farmer', icon: '🌾', desc: 'Sell your harvest' },
    { value: 'worker', label: 'Delivery Worker', icon: '🚚', desc: 'Deliver orders' },
];

const Register = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [formData, setFormData] = useState({
        name: '', email: '', password: '', phone: '', role: 'customer',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) =>
        setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const { data } = await registerUser(formData);
            login({ ...data.user, token: data.token });
            const role = data.user.role;
            if (role === 'farmer') navigate('/farmer/dashboard');
            else if (role === 'customer') navigate('/customer/orders');
            else navigate('/worker/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left decorative panel */}
            <div className="hidden lg:flex lg:w-5/12 bg-gradient-to-br from-green-700 via-green-600 to-emerald-500 flex-col justify-between p-12">
                <span className="text-white text-3xl font-bold">🌾 FarmDirect</span>
                <div className="space-y-6">
                    <h2 className="text-4xl font-bold text-white leading-tight">
                        Join thousands of farmers & customers
                    </h2>
                    <div className="space-y-3">
                        {roles.map((r) => (
                            <div key={r.value} className="flex items-center gap-3 bg-white/10 backdrop-blur rounded-xl px-4 py-3">
                                <span className="text-2xl">{r.icon}</span>
                                <div>
                                    <p className="text-white font-semibold text-sm">{r.label}</p>
                                    <p className="text-green-100 text-xs">{r.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <p className="text-green-200 text-sm">© 2026 FarmDirect. All rights reserved.</p>
            </div>

            {/* Right form */}
            <div className="flex-1 flex items-center justify-center p-6 bg-gray-50 overflow-y-auto">
                <div className="w-full max-w-md py-8">
                    <div className="lg:hidden text-center mb-8">
                        <span className="text-3xl font-bold text-green-700">🌾 FarmDirect</span>
                    </div>

                    <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
                        <div className="mb-6">
                            <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
                            <p className="text-gray-500 mt-1 text-sm">Join FarmDirect today — it's free</p>
                        </div>

                        {error && (
                            <div className="mb-5 flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
                                <span>⚠️</span> {error}
                            </div>
                        )}

                        {/* Role selector cards */}
                        <div className="grid grid-cols-3 gap-2 mb-6">
                            {roles.map((r) => (
                                <button
                                    key={r.value}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, role: r.value })}
                                    className={`flex flex-col items-center p-3 rounded-xl border-2 transition text-center cursor-pointer
                    ${formData.role === r.value
                                            ? 'border-green-500 bg-green-50 shadow-sm'
                                            : 'border-gray-100 bg-gray-50 hover:border-gray-300'
                                        }`}
                                >
                                    <span className="text-xl mb-1">{r.icon}</span>
                                    <span className="text-xs font-semibold text-gray-700">{r.label}</span>
                                </button>
                            ))}
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
                                    <input type="text" name="name" placeholder="Your full name"
                                        value={formData.name} onChange={handleChange} required
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                                    />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email address</label>
                                    <input type="email" name="email" placeholder="you@example.com"
                                        value={formData.email} onChange={handleChange} required
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone</label>
                                    <input type="tel" name="phone" placeholder="10-digit number"
                                        value={formData.phone} onChange={handleChange} required
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                                    <input type="password" name="password" placeholder="Min. 6 chars"
                                        value={formData.password} onChange={handleChange} required
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                                    />
                                </div>
                            </div>

                            <button type="submit" disabled={loading}
                                className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors duration-200 flex items-center justify-center gap-2 mt-2"
                            >
                                {loading ? <><span className="animate-spin">⏳</span> Creating account...</> : 'Create Account'}
                            </button>
                        </form>

                        <p className="text-center text-sm text-gray-500 mt-5">
                            Already have an account?{' '}
                            <Link to="/login" className="text-green-600 font-semibold hover:text-green-700">Sign in</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
