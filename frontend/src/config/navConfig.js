// Role-based sidebar navigation config
// Each role gets its own set of nav links

const navConfig = {
    farmer: [
        { label: 'Dashboard', path: '/farmer/dashboard', icon: '🏠' },
        { label: 'My Products', path: '/farmer/products', icon: '🌾' },
        { label: 'Orders', path: '/farmer/orders', icon: '📦' },
        { label: 'Profile', path: '/profile', icon: '👤' },
    ],
    customer: [
        { label: 'Home', path: '/products', icon: '🏠' },
        { label: 'My Orders', path: '/customer/orders', icon: '📦' },
        { label: 'Browse Products', path: '/products', icon: '🛒' },
        { label: 'Profile', path: '/profile', icon: '👤' },
    ],
    worker: [
        { label: 'Dashboard', path: '/worker/dashboard', icon: '🏠' },
        { label: 'Assigned Orders', path: '/worker/orders', icon: '🚚' },
        { label: 'Profile', path: '/profile', icon: '👤' },
    ],
    admin: [
        { label: 'Dashboard', path: '/admin/dashboard', icon: '🏠' },
        { label: 'All Users', path: '/admin/users', icon: '👥' },
        { label: 'All Products', path: '/admin/products', icon: '🌾' },
        { label: 'All Orders', path: '/admin/orders', icon: '📦' },
        { label: 'Profile', path: '/profile', icon: '👤' },
    ],
};

export default navConfig;
