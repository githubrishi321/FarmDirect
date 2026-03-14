import { createContext, useContext, useEffect, useReducer } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext();

// ── Reducer ─────────────────────────────────────────────────────────
const cartReducer = (state, action) => {
    switch (action.type) {
        case 'ADD_ITEM': {
            const existing = state.items.find((i) => i._id === action.product._id);
            if (existing) {
                // Increment quantity if already in cart
                return {
                    ...state,
                    items: state.items.map((i) =>
                        i._id === action.product._id
                            ? { ...i, cartQty: i.cartQty + 1 }
                            : i
                    ),
                };
            }
            return {
                ...state,
                items: [...state.items, { ...action.product, cartQty: 1 }],
            };
        }

        case 'REMOVE_ITEM':
            return { ...state, items: state.items.filter((i) => i._id !== action.id) };

        case 'UPDATE_QTY':
            if (action.qty <= 0) {
                return { ...state, items: state.items.filter((i) => i._id !== action.id) };
            }
            return {
                ...state,
                items: state.items.map((i) =>
                    i._id === action.id ? { ...i, cartQty: action.qty } : i
                ),
            };

        case 'CLEAR_CART':
            return { ...state, items: [] };

        default:
            return state;
    }
};

// Load from localStorage
const loadInitialState = () => {
    try {
        const saved = localStorage.getItem('fd_cart');
        if (saved) return JSON.parse(saved);
    } catch { /* empty */ }
    return { items: [] };
};

// ── Provider ─────────────────────────────────────────────────────────
export const CartProvider = ({ children }) => {
    const [state, dispatch] = useReducer(cartReducer, undefined, loadInitialState);

    // Persist to localStorage on change
    useEffect(() => {
        localStorage.setItem('fd_cart', JSON.stringify(state));
    }, [state]);

    const { user } = useAuth();
    const isCustomer = !user || user.role === 'customer'; // guests are also treated as potential customers

    const addItem = (product) => {
        if (user && user.role !== 'customer') {
            alert(`Only customers can add items to the cart.\nYou are logged in as a ${user.role}.`);
            return;
        }
        dispatch({ type: 'ADD_ITEM', product });
    };
    const removeItem = (id) => dispatch({ type: 'REMOVE_ITEM', id });
    const updateQty = (id, qty) => dispatch({ type: 'UPDATE_QTY', id, qty });
    const clearCart = () => dispatch({ type: 'CLEAR_CART' });

    const totalItems = state.items.reduce((s, i) => s + i.cartQty, 0);
    const totalAmount = state.items.reduce((s, i) => s + i.price * i.cartQty, 0);

    return (
        <CartContext.Provider value={{ items: state.items, addItem, removeItem, updateQty, clearCart, totalItems, totalAmount, isCustomer }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
