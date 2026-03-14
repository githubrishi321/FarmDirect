import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PageLoader from './PageLoader';

/**
 * Wraps private routes.
 * - If not logged in → redirect to /login
 * - If roles provided → also checks role access
 */
const ProtectedRoute = ({ roles }) => {
    const { user, loading } = useAuth();

    if (loading) return <PageLoader />;

    if (!user) return <Navigate to="/login" replace />;

    if (roles && !roles.includes(user.role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
