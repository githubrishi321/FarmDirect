import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
    const { user } = useAuth();
    const socketRef = useRef(null);
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        if (!user?._id) {
            if (socketRef.current) {
                socketRef.current.disconnect();
                socketRef.current = null;
            }
            return;
        }

        // Defer WebSocket connection by 1s so it doesn't compete
        // with the initial page data fetches (API calls take priority)
        const timer = setTimeout(() => {
            const socket = io('http://localhost:5000', {
                transports: ['websocket'],
            });
            socketRef.current = socket;

            socket.on('connect', () => {
                socket.emit('register_user', user._id);
            });

            socket.on('new_order', (data) => {
                addNotification({ type: 'order', ...data });
            });

            socket.on('worker_assigned', (data) => {
                addNotification({ type: 'assignment', ...data });
            });

            socket.on('disconnect', () => { });
        }, 1000);

        return () => {
            clearTimeout(timer);
            if (socketRef.current) {
                socketRef.current.disconnect();
                socketRef.current = null;
            }
        };
    }, [user?._id]);

    const addNotification = (notification) => {
        const id = Date.now();
        // Note: auto-dismiss is handled by the Toast component (supports hover-pause)
        setNotifications((prev) => [{ id, ...notification }, ...prev]);
    };

    const removeNotification = (id) =>
        setNotifications((prev) => prev.filter((n) => n.id !== id));

    const clearAll = () => setNotifications([]);

    return (
        <SocketContext.Provider value={{ notifications, removeNotification, clearAll }}>
            {children}
        </SocketContext.Provider>
    );
};

export const useSocket = () => useContext(SocketContext);
