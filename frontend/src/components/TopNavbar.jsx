import { useAuth } from '../context/AuthContext';

const TopNavbar = ({ onMenuClick, title }) => {
    const { user } = useAuth();

    const roleColors = {
        farmer: 'text-green-600 bg-green-50',
        customer: 'text-blue-600 bg-blue-50',
        worker: 'text-purple-600 bg-purple-50',
        admin: 'text-red-600 bg-red-50',
    };

    const avatarColors = {
        farmer: 'bg-green-600',
        customer: 'bg-blue-600',
        worker: 'bg-purple-600',
        admin: 'bg-red-600',
    };

    return (
        <header className="bg-white border-b border-gray-200 px-4 md:px-6 py-3.5 flex items-center justify-between sticky top-0 z-10">
            {/* Left */}
            <div className="flex items-center gap-3">
                <button
                    onClick={onMenuClick}
                    className="lg:hidden p-2 rounded-xl text-gray-500 hover:bg-gray-100 transition"
                    aria-label="Open menu"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>
                <div>
                    <h1 className="text-base font-bold text-gray-900">{title || 'Dashboard'}</h1>
                    <p className="text-xs text-gray-400 hidden sm:block">FarmDirect Management</p>
                </div>
            </div>

            {/* Right */}
            <div className="flex items-center gap-3">
                <span className={`hidden sm:inline-block text-xs font-semibold px-3 py-1.5 rounded-full capitalize ${roleColors[user?.role]}`}>
                    {user?.role}
                </span>
                <div className="hidden sm:block text-right">
                    <p className="text-sm font-semibold text-gray-800 leading-none">{user?.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{user?.email}</p>
                </div>
                <div className={`w-9 h-9 rounded-full ${avatarColors[user?.role] || 'bg-gray-500'} flex items-center justify-center text-white font-bold text-sm`}>
                    {user?.name?.charAt(0).toUpperCase()}
                </div>
            </div>
        </header>
    );
};

export default TopNavbar;
