import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <Link to="/" className="navbar-brand">🌾 FarmDirect</Link>
            <div className="navbar-links">
                <Link to="/products">Products</Link>
                {user ? (
                    <>
                        {user.role === 'farmer' && <Link to="/farmer/dashboard">My Dashboard</Link>}
                        {user.role === 'customer' && <Link to="/customer/orders">My Orders</Link>}
                        <span className="navbar-user">👤 {user.name} ({user.role})</span>
                        <button onClick={handleLogout} className="btn btn-outline">Logout</button>
                    </>
                ) : (
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/register" className="btn btn-primary">Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
