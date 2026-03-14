/**
 * Badge — a small reusable label chip.
 *
 * Props:
 *   children  — text or JSX inside the badge
 *   variant   — 'glass' | 'solid' | 'outline'
 *   color     — tailwind color key: 'green' | 'orange' | 'blue' | 'yellow' | 'red' | 'gray'
 *   className — extra classes
 */
const COLOR_MAP = {
    green: { glass: 'bg-green-500/20  text-green-100  border-green-400/30', solid: 'bg-green-100  text-green-700', outline: 'border border-green-400 text-green-600' },
    orange: { glass: 'bg-orange-500/20 text-orange-100 border-orange-400/30', solid: 'bg-orange-100 text-orange-700', outline: 'border border-orange-400 text-orange-600' },
    blue: { glass: 'bg-blue-500/20   text-blue-100   border-blue-400/30', solid: 'bg-blue-100   text-blue-700', outline: 'border border-blue-400 text-blue-600' },
    yellow: { glass: 'bg-yellow-500/20 text-yellow-100 border-yellow-400/30', solid: 'bg-yellow-100 text-yellow-700', outline: 'border border-yellow-400 text-yellow-600' },
    red: { glass: 'bg-red-500/20    text-red-100    border-red-400/30', solid: 'bg-red-100    text-red-600', outline: 'border border-red-400 text-red-600' },
    gray: { glass: 'bg-gray-500/20   text-gray-200   border-gray-400/30', solid: 'bg-gray-100   text-gray-600', outline: 'border border-gray-300 text-gray-500' },
};

const Badge = ({ children, variant = 'solid', color = 'green', className = '' }) => {
    const base = 'inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full capitalize select-none';
    const glassBase = variant === 'glass' ? 'backdrop-blur-sm border' : '';
    const colorClass = (COLOR_MAP[color]?.[variant]) || COLOR_MAP.gray.solid;

    return (
        <span className={`${base} ${glassBase} ${colorClass} ${className}`}>
            {children}
        </span>
    );
};

export default Badge;
