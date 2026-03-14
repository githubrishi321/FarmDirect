import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSocket } from '../context/SocketContext';

// ── Duration before auto-dismiss ─────────────────────────────────────────────
const DURATION = 5000; // ms

// ── Per-type visual config ───────────────────────────────────────────────────
const CONFIG = {
    order: {
        icon: '🛒',
        label: 'New Order',
        border: 'border-blue-200',
        bg: 'bg-blue-50',
        iconBg: 'bg-blue-100',
        titleColor: 'text-blue-800',
        progressColor: 'bg-blue-400',
        glow: 'shadow-blue-100',
    },
    assignment: {
        icon: '🚚',
        label: 'Worker Assigned',
        border: 'border-purple-200',
        bg: 'bg-purple-50',
        iconBg: 'bg-purple-100',
        titleColor: 'text-purple-800',
        progressColor: 'bg-purple-400',
        glow: 'shadow-purple-100',
    },
    cancelled: {
        icon: '✕',
        label: 'Order Cancelled',
        border: 'border-red-200',
        bg: 'bg-red-50',
        iconBg: 'bg-red-100',
        titleColor: 'text-red-700',
        progressColor: 'bg-red-400',
        glow: 'shadow-red-100',
    },
};

// ── Individual Toast ─────────────────────────────────────────────────────────
const Toast = ({ notification: n, onRemove }) => {
    const config = CONFIG[n.type] || CONFIG.order;

    // remaining ms at time of last hover start
    const remainingRef = useRef(DURATION);
    const startRef = useRef(Date.now());
    const timerRef = useRef(null);

    // [0–100] drives the shrinking progress bar width
    const [progress, setProgress] = useState(100);
    const rafRef = useRef(null);

    // Kick off the progress bar RAF loop
    const startProgress = (remaining) => {
        const startedAt = Date.now();
        const startPct = (remaining / DURATION) * 100;

        const tick = () => {
            const elapsed = Date.now() - startedAt;
            const pct = Math.max(0, startPct - (elapsed / DURATION) * 100);
            setProgress(pct);
            if (pct > 0) rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
    };

    // Start the dismiss countdown
    const startTimer = (remaining) => {
        startRef.current = Date.now();
        timerRef.current = setTimeout(() => onRemove(n.id), remaining);
        startProgress(remaining);
    };

    // Pause on hover
    const pauseTimer = () => {
        clearTimeout(timerRef.current);
        cancelAnimationFrame(rafRef.current);
        remainingRef.current -= Date.now() - startRef.current;
    };

    // Resume on mouse leave
    const resumeTimer = () => {
        startTimer(Math.max(0, remainingRef.current));
    };

    // Mount → start
    useEffect(() => {
        startTimer(DURATION);
        return () => {
            clearTimeout(timerRef.current);
            cancelAnimationFrame(rafRef.current);
        };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <motion.div
            layout
            initial={{ opacity: 0, x: 80, scale: 0.92 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 80, scale: 0.88, transition: { duration: 0.25, ease: 'easeIn' } }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            onMouseEnter={pauseTimer}
            onMouseLeave={resumeTimer}
            className={`
                pointer-events-auto relative overflow-hidden
                flex items-start gap-3
                ${config.bg} ${config.border} border
                rounded-2xl shadow-lg ${config.glow}
                p-4 w-full max-w-sm
            `}
        >
            {/* Left accent bar */}
            <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl ${config.progressColor}`} />

            {/* Icon */}
            <div className={`w-10 h-10 rounded-full ${config.iconBg} flex items-center justify-center text-lg font-bold shrink-0 ml-1`}>
                {config.icon}
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0 pt-0.5">
                <p className={`text-sm font-bold ${config.titleColor} leading-tight`}>
                    {config.label}
                </p>
                <p className="text-sm text-gray-600 mt-0.5 leading-snug">
                    {n.message}
                </p>
            </div>

            {/* Close button */}
            <button
                onClick={() => onRemove(n.id)}
                aria-label="Dismiss notification"
                className="shrink-0 w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-black/5 transition mt-0.5"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>

            {/* Progress bar — shrinks from 100→0 over DURATION ms, pauses on hover */}
            <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-black/5 rounded-b-2xl overflow-hidden">
                <div
                    className={`h-full ${config.progressColor} rounded-b-2xl`}
                    style={{ width: `${progress}%`, transition: 'none' }}
                />
            </div>
        </motion.div>
    );
};

// ── Toast Stack ──────────────────────────────────────────────────────────────
const NotificationToast = () => {
    const { notifications, removeNotification } = useSocket();

    return (
        <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 w-full max-w-sm pointer-events-none">
            <AnimatePresence initial={false} mode="popLayout">
                {notifications.map((n) => (
                    <Toast
                        key={n.id}
                        notification={n}
                        onRemove={removeNotification}
                    />
                ))}
            </AnimatePresence>
        </div>
    );
};

export default NotificationToast;
