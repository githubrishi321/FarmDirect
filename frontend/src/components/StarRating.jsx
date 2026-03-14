import { useState } from 'react';

/**
 * StarRating — interactive or read-only star picker
 *
 * Props:
 *   value      — current rating (1–5)
 *   onChange   — setter fn (interactive mode)
 *   readOnly   — if true, just display stars
 *   size       — 'sm' | 'md' | 'lg'
 */
const StarRating = ({ value = 0, onChange, readOnly = false, size = 'md' }) => {
    const [hovered, setHovered] = useState(0);

    const sizeClass = {
        sm: 'text-base',
        md: 'text-2xl',
        lg: 'text-3xl',
    }[size] || 'text-2xl';

    const active = readOnly ? value : (hovered || value);

    return (
        <div className={`flex items-center gap-0.5 ${readOnly ? '' : 'cursor-pointer'}`}>
            {[1, 2, 3, 4, 5].map((star) => (
                <span
                    key={star}
                    className={`${sizeClass} transition-transform duration-100
                        ${!readOnly && star <= active ? 'scale-110' : ''}
                        ${star <= active ? 'text-amber-400' : 'text-gray-200'}`}
                    onMouseEnter={() => !readOnly && setHovered(star)}
                    onMouseLeave={() => !readOnly && setHovered(0)}
                    onClick={() => !readOnly && onChange?.(star)}
                >
                    ★
                </span>
            ))}
            {readOnly && value > 0 && (
                <span className="text-sm font-semibold text-gray-500 ml-1">{value.toFixed(1)}</span>
            )}
        </div>
    );
};

export default StarRating;
