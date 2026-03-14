import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import navConfig from '../config/navConfig';

const roleColors = {
    farmer: 'bg-green-500',
    customer: 'bg-blue-500',
    worker: 'bg-purple-500',
    admin: 'bg-red-500',
};

const Sidebar = ({ isOpen, onClose }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const links = navConfig[user?.role] || [];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <>
            {/* Mobile overlay — always rendered, fades in/out via opacity */}
            <div
                onClick={onClose}
                className={`
                    fixed inset-0 bg-black/50 backdrop-blur-sm z-20 lg:hidden
                    transition-opacity duration-300 ease-in-out
                    ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}
                `}
            />

            <aside className={`
        fixed top-0 left-0 h-full w-64 bg-gray-900 text-white z-30
        flex flex-col transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto
      `}>
                {/* Logo */}
                <div className="flex items-center justify-between px-5 py-5 border-b border-gray-800">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center text-sm">🌾</div>
                        <span className="font-bold text-base tracking-tight">FarmDirect</span>
                    </div>
                    {/* 44×44 touch target close button */}
                    <button
                        onClick={onClose}
                        aria-label="Close menu"
                        className="lg:hidden w-11 h-11 flex items-center justify-center rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 transition"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* User profile */}
                <div className="px-5 py-4 border-b border-gray-800">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full ${roleColors[user?.role] || 'bg-gray-600'} flex items-center justify-center text-sm font-bold shrink-0`}>
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <p className="font-semibold text-sm truncate">{user?.name}</p>
                            <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                        </div>
                    </div>
                    <div className="mt-3">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold capitalize text-white ${roleColors[user?.role] || 'bg-gray-600'}`}>
                            {user?.role}
                        </span>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-3 mb-3">Menu</p>
                    {links.map((link) => (
                        <NavLink
                            key={link.path}
                            to={link.path}
                            onClick={onClose}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3 min-h-[44px] rounded-xl text-sm font-medium transition-all
                ${isActive
                                    ? 'bg-green-600 text-white shadow-sm'
                                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                                }`
                            }
                        >
                            <span className="text-base w-5 text-center">{link.icon}</span>
                            {link.label}
                        </NavLink>
                    ))}
                </nav>

                {/* Bottom actions */}
                <div className="px-3 py-4 border-t border-gray-800 space-y-1">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 min-h-[44px] rounded-xl text-sm font-medium text-gray-400 hover:text-red-400 hover:bg-red-600/20 transition-all"
                    >
                        <span>🚪</span> Sign out
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
