import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getMe } from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        // Rehydrate from localStorage instantly — no loading flash
        const stored = localStorage.getItem('user');
        return stored ? JSON.parse(stored) : null;
    });

    // Start as false if we have a cached user — show UI immediately
    const [loading, setLoading] = useState(() => {
        return !localStorage.getItem('user');
    });

    useEffect(() => {
        const verifyToken = async () => {
            const stored = localStorage.getItem('user');
            if (!stored) {
                setLoading(false);
                return;
            }

            try {
                await getMe();
                // Token valid — user stays as-is
            } catch {
                // Token invalid/expired — clear in background
                logout();
            } finally {
                setLoading(false);
            }
        };
        verifyToken();
    }, []);

    const login = useCallback((userData) => {
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('user');
        localStorage.removeItem('fd_cart');
        setUser(null);
    }, []);

    // Merge updated fields into the stored user (e.g., after profile edit)
    const updateUser = useCallback((updatedFields) => {
        setUser((prev) => {
            const merged = { ...prev, ...updatedFields };
            localStorage.setItem('user', JSON.stringify(merged));
            return merged;
        });
    }, []);

    return (
        <AuthContext.Provider value={{ user, login, logout, updateUser, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
