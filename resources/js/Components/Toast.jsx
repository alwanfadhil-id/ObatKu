import { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';

/**
 * Toast Notification Component
 * Menampilkan flash messages dari backend (success/error).
 * Auto-dismiss setelah 4 detik.
 * Sesuai implementation_plan.md: "memicu Toast Notifications secara aman tanpa layar crash"
 */
export default function Toast() {
    const { flash } = usePage().props;
    const [toasts, setToasts] = useState([]);

    useEffect(() => {
        const newToasts = [];
        if (flash?.success) newToasts.push({ id: Date.now(), type: 'success', message: flash.success });
        if (flash?.error)   newToasts.push({ id: Date.now() + 1, type: 'error', message: flash.error });

        if (newToasts.length > 0) {
            setToasts(prev => [...prev, ...newToasts]);
            const timer = setTimeout(() => {
                setToasts(prev => prev.filter(t => !newToasts.map(n => n.id).includes(t.id)));
            }, 4000);
            return () => clearTimeout(timer);
        }
    }, [flash]);

    const dismiss = (id) => setToasts(prev => prev.filter(t => t.id !== id));

    if (toasts.length === 0) return null;

    return (
        <div className="fixed top-4 right-4 z-50 flex flex-col gap-3 min-w-[300px]">
            {toasts.map(toast => (
                <div
                    key={toast.id}
                    className={`flex items-start gap-3 p-4 rounded-xl shadow-2xl border backdrop-blur-sm
                        animate-slide-in cursor-pointer transition-all duration-300
                        ${toast.type === 'success'
                            ? 'bg-emerald-900/90 border-emerald-500/40 text-emerald-100'
                            : 'bg-red-900/90 border-red-500/40 text-red-100'
                        }`}
                    onClick={() => dismiss(toast.id)}
                >
                    <span className="text-xl mt-0.5 flex-shrink-0">
                        {toast.type === 'success' ? '✓' : '✕'}
                    </span>
                    <p className="text-sm font-medium leading-relaxed">{toast.message}</p>
                </div>
            ))}
        </div>
    );
}
