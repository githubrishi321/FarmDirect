import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNavbar from './TopNavbar';

// Map route paths → human readable titles
const pageTitles = {
    '/farmer/dashboard': 'Farmer Dashboard',
    '/farmer/products': 'My Products',
    '/farmer/products/add': 'Add Product',
    '/farmer/orders': 'Orders Received',
    '/farmer/workers': 'Workers',
    '/customer/orders': 'My Orders',
    '/worker/orders': 'Assigned Deliveries',
    '/worker/dashboard': 'Worker Dashboard',
    '/admin/dashboard': 'Admin Dashboard',
    '/admin/users': 'All Users',
    '/admin/products': 'All Products',
    '/admin/orders': 'All Orders',
};

const DashboardLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const location = useLocation();
    const title = pageTitles[location.pathname] || 'Dashboard';

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">
            {/* Sidebar */}
            <Sidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            {/* Main content area */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <TopNavbar
                    onMenuClick={() => setSidebarOpen(true)}
                    title={title}
                />

                {/* Scrollable content */}
                <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
