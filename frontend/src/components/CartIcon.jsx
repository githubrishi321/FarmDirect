import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const CartIcon = () => {
    const { totalItems } = useCart();

    return (
        <Link to="/cart" className="relative p-2 text-gray-600 hover:text-green-700 transition">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9m12-9l2 9M9 21h6" />
            </svg>
            {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-green-600 text-white text-[10px] font-bold w-4.5 h-4.5 min-w-[18px] min-h-[18px] flex items-center justify-center rounded-full leading-none">
                    {totalItems > 99 ? '99+' : totalItems}
                </span>
            )}
        </Link>
    );
};

export default CartIcon;
