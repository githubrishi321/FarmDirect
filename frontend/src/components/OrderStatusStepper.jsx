/**
 * OrderStatusStepper
 *
 * Displays the order lifecycle as a visual stepper.
 * Horizontal on desktop, vertical on mobile (responsive).
 *
 * Props:
 *   status  — current order status string
 *             "Pending" | "Accepted" | "Assigned" | "Delivered" | "Cancelled"
 *
 * Usage:
 *   <OrderStatusStepper status={order.orderStatus} />
 */

const STEPS = [
    {
        key: 'Pending',
        label: 'Order Placed',
        desc: 'Awaiting farmer',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
        ),
    },
    {
        key: 'Accepted',
        label: 'Accepted',
        desc: 'Farmer confirmed',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
        ),
    },
    {
        key: 'Assigned',
        label: 'Out for Delivery',
        desc: 'Worker assigned',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
            </svg>
        ),
    },
    {
        key: 'Delivered',
        label: 'Delivered',
        desc: 'Order complete',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8 8-4-4" />
            </svg>
        ),
    },
];

// Check icon shown inside completed step circles
const CheckIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-3.5 h-3.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
);

// Red X icon for cancelled state
const CancelIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-3.5 h-3.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

// ── Step index lookup ─────────────────────────────────────────────────────────
const stepIndex = (status) => STEPS.findIndex((s) => s.key === status);

const OrderStatusStepper = ({ status }) => {
    const cancelled = status === 'Cancelled';
    const currentIdx = stepIndex(cancelled ? 'Pending' : status); // treat Cancelled as branching off Pending

    return (
        <div className="w-full">

            {/* ══════════════════════════════════════════════
                HORIZONTAL layout (md and above)
            ══════════════════════════════════════════════ */}
            <div className="hidden md:flex items-start">
                {STEPS.map((step, idx) => {
                    const isCompleted = !cancelled && idx < currentIdx;
                    const isCurrent = !cancelled && idx === currentIdx;
                    const isLast = idx === STEPS.length - 1;

                    // Cancelled branch: only the Pending node is "done-ish" (shown as red x),
                    // everything after is greyed
                    const isCancelledNode = cancelled && idx === 0;

                    return (
                        <div key={step.key} className="flex items-start flex-1">
                            {/* Step node + label */}
                            <div className="flex flex-col items-center gap-2 min-w-0">
                                {/* Circle */}
                                <div className={`
                                    w-9 h-9 rounded-full flex items-center justify-center shrink-0
                                    border-2 transition-all duration-500
                                    ${isCompleted
                                        ? 'bg-green-500 border-green-500 text-white shadow-sm shadow-green-200'
                                        : isCurrent
                                            ? 'bg-white border-green-500 text-green-600 shadow-md shadow-green-100 ring-4 ring-green-100 animate-pulse'
                                            : isCancelledNode
                                                ? 'bg-red-500 border-red-500 text-white'
                                                : 'bg-gray-50 border-gray-200 text-gray-300'
                                    }
                                `}>
                                    {isCompleted ? <CheckIcon /> :
                                        isCancelledNode ? <CancelIcon /> :
                                            isCurrent ? step.icon :
                                                <span className="text-xs font-bold">{idx + 1}</span>}
                                </div>

                                {/* Label + description */}
                                <div className="text-center px-1">
                                    <p className={`text-xs font-bold leading-tight transition-colors duration-300
                                        ${isCompleted ? 'text-green-600' :
                                            isCurrent ? 'text-green-700' :
                                                isCancelledNode ? 'text-red-600' :
                                                    'text-gray-300'}`}>
                                        {step.label}
                                    </p>
                                    <p className={`text-[10px] leading-tight mt-0.5
                                        ${isCompleted || isCurrent ? 'text-gray-400' :
                                            isCancelledNode ? 'text-red-400' :
                                                'text-gray-200'}`}>
                                        {step.desc}
                                    </p>
                                </div>
                            </div>

                            {/* Connector line (skip after last step) */}
                            {!isLast && (
                                <div className="flex-1 flex items-center pt-[18px] px-1">
                                    <div className={`h-0.5 w-full rounded-full transition-all duration-700
                                        ${cancelled && idx === 0
                                            ? 'bg-red-300'
                                            : isCompleted
                                                ? 'bg-green-400'
                                                : 'bg-gray-100'
                                        }`}
                                    />
                                </div>
                            )}
                        </div>
                    );
                })}

                {/* Cancelled terminal node */}
                {cancelled && (
                    <div className="flex items-start">
                        <div className="flex flex-col items-center gap-2 min-w-0">
                            <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 border-2 border-red-300 bg-red-50 text-red-400">
                                <CancelIcon />
                            </div>
                            <div className="text-center px-1">
                                <p className="text-xs font-bold text-red-500">Cancelled</p>
                                <p className="text-[10px] text-red-300 mt-0.5">Order terminated</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* ══════════════════════════════════════════════
                VERTICAL layout (mobile only)
            ══════════════════════════════════════════════ */}
            <div className="flex md:hidden flex-col">
                {STEPS.map((step, idx) => {
                    const isCompleted = !cancelled && idx < currentIdx;
                    const isCurrent = !cancelled && idx === currentIdx;
                    const isLast = idx === STEPS.length - 1;
                    const isCancelledNode = cancelled && idx === 0;

                    return (
                        <div key={step.key} className="flex items-start gap-3">
                            {/* Left: circle + vertical line */}
                            <div className="flex flex-col items-center">
                                <div className={`
                                    w-8 h-8 rounded-full flex items-center justify-center shrink-0
                                    border-2 transition-all duration-500
                                    ${isCompleted
                                        ? 'bg-green-500 border-green-500 text-white shadow-sm shadow-green-200'
                                        : isCurrent
                                            ? 'bg-white border-green-500 text-green-600 ring-4 ring-green-100 animate-pulse'
                                            : isCancelledNode
                                                ? 'bg-red-500 border-red-500 text-white'
                                                : 'bg-gray-50 border-gray-200 text-gray-300'
                                    }
                                `}>
                                    {isCompleted ? <CheckIcon /> :
                                        isCancelledNode ? <CancelIcon /> :
                                            isCurrent ? step.icon :
                                                <span className="text-xs font-bold">{idx + 1}</span>}
                                </div>

                                {/* Vertical line to next step */}
                                {(!isLast || cancelled) && (
                                    <div className={`w-0.5 flex-1 min-h-[1.5rem] rounded-full mt-1 transition-all duration-700
                                        ${cancelled && idx === 0
                                            ? 'bg-red-300'
                                            : isCompleted
                                                ? 'bg-green-300'
                                                : 'bg-gray-100'
                                        }`}
                                    />
                                )}
                            </div>

                            {/* Right: label + desc */}
                            <div className="pb-4">
                                <p className={`text-sm font-bold leading-tight transition-colors duration-300
                                    ${isCompleted ? 'text-green-600' :
                                        isCurrent ? 'text-green-700' :
                                            isCancelledNode ? 'text-red-600' :
                                                'text-gray-300'}`}>
                                    {step.label}
                                </p>
                                <p className={`text-xs mt-0.5
                                    ${isCompleted || isCurrent ? 'text-gray-400' :
                                        isCancelledNode ? 'text-red-400' :
                                            'text-gray-200'}`}>
                                    {step.desc}
                                </p>
                            </div>
                        </div>
                    );
                })}

                {/* Vertical cancelled terminal node */}
                {cancelled && (
                    <div className="flex items-start gap-3">
                        <div className="flex flex-col items-center">
                            <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 border-red-300 bg-red-50 text-red-400">
                                <CancelIcon />
                            </div>
                        </div>
                        <div className="pb-4">
                            <p className="text-sm font-bold text-red-500">Cancelled</p>
                            <p className="text-xs text-red-300 mt-0.5">Order terminated</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrderStatusStepper;
