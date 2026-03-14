import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { SocketProvider } from './context/SocketContext';
import NotificationToast from './components/NotificationToast';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';
import PageLoader from './components/PageLoader';

// ── Lazy-loaded pages ─────────────────────────────────────────────────────────
// Each page is loaded only when the user navigates to it (code splitting).
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Products = lazy(() => import('./pages/Products'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'));
const FarmerDashboard = lazy(() => import('./pages/FarmerDashboard'));
const FarmerProducts = lazy(() => import('./pages/FarmerProducts'));
const FarmerOrders = lazy(() => import('./pages/FarmerOrders'));
const CustomerOrders = lazy(() => import('./pages/CustomerOrders'));
const WorkerDashboard = lazy(() => import('./pages/WorkerDashboard'));
const WorkerOrders = lazy(() => import('./pages/WorkerOrders'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const NotFound = lazy(() => import('./pages/NotFound'));

const Unauthorized = () => (
    <div className="flex flex-col items-center justify-center h-screen text-center gap-4 bg-gray-50">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center text-4xl">🚫</div>
        <h2 className="text-3xl font-bold text-gray-900">403 — Unauthorized</h2>
        <p className="text-gray-500">You don't have permission to access this page.</p>
        <a href="/" className="bg-green-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-green-700 transition">Go Home</a>
    </div>
);

function App() {
    return (
        <AuthProvider>
            <CartProvider>
                <SocketProvider>
                    <NotificationToast />
                    <Suspense fallback={<PageLoader />}>
                        <Routes>
                            {/* ── Public ──────────────────────────────────── */}
                            <Route path="/" element={<Home />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />
                            <Route path="/products" element={<Products />} />
                            <Route path="/cart" element={<CartPage />} />
                            <Route path="/checkout" element={<CheckoutPage />} />
                            <Route path="/order-success" element={<OrderSuccess />} />
                            <Route path="/unauthorized" element={<Unauthorized />} />

                            {/* ── Farmer ──────────────────────────────────── */}
                            <Route element={<ProtectedRoute roles={['farmer']} />}>
                                <Route element={<DashboardLayout />}>
                                    <Route path="/farmer/dashboard" element={<FarmerDashboard />} />
                                    <Route path="/farmer/products" element={<FarmerProducts />} />
                                    <Route path="/farmer/orders" element={<FarmerOrders />} />
                                </Route>
                            </Route>

                            {/* ── Customer ────────────────────────────────── */}
                            <Route element={<ProtectedRoute roles={['customer']} />}>
                                <Route element={<DashboardLayout />}>
                                    <Route path="/customer/orders" element={<CustomerOrders />} />
                                </Route>
                            </Route>

                            {/* ── Worker ──────────────────────────────────── */}
                            <Route element={<ProtectedRoute roles={['worker']} />}>
                                <Route element={<DashboardLayout />}>
                                    <Route path="/worker/dashboard" element={<WorkerDashboard />} />
                                    <Route path="/worker/orders" element={<WorkerOrders />} />
                                </Route>
                            </Route>

                            {/* ── Admin ───────────────────────────────────── */}
                            <Route element={<ProtectedRoute roles={['admin']} />}>
                                <Route element={<DashboardLayout />}>
                                    <Route path="/admin/dashboard" element={<div className="p-4 text-gray-500">Admin Dashboard coming soon</div>} />
                                </Route>
                            </Route>

                            {/* ── Shared: Profile (all logged-in roles) ────── */}
                            <Route element={<ProtectedRoute roles={['farmer', 'customer', 'worker', 'admin']} />}>
                                <Route element={<DashboardLayout />}>
                                    <Route path="/profile" element={<ProfilePage />} />
                                </Route>
                            </Route>

                            <Route path="*" element={<NotFound />} />
                        </Routes>
                    </Suspense>
                </SocketProvider>
            </CartProvider>
        </AuthProvider>
    );
}

export default App;
