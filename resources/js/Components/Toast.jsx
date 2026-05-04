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
        <div className="fixed top-6 right-6 z-[9999] flex flex-col gap-4 min-w-[320px] max-w-md">
            {toasts.map(toast => (
                <div
                    key={toast.id}
                    className={`relative flex items-center gap-4 p-5 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] border backdrop-blur-xl
                        animate-slide-in cursor-pointer transition-all duration-500 hover:scale-[1.02] group overflow-hidden
                        ${toast.type === 'success'
                            ? 'bg-emerald-950/80 border-emerald-500/30'
                            : 'bg-rose-950/80 border-rose-500/30'
                        }`}
                    onClick={() => dismiss(toast.id)}
                >
                    {/* Decorative accent line */}
                    <div className={`absolute top-0 left-0 w-1.5 h-full ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                    
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border transition-transform group-hover:rotate-12
                        ${toast.type === 'success' 
                            ? 'bg-emerald-500/20 border-emerald-500/20 text-emerald-400' 
                            : 'bg-rose-500/20 border-rose-500/20 text-rose-400'
                        }`}
                    >
                        {toast.type === 'success' ? (
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                        ) : (
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                        )}
                    </div>

                    <div className="flex-1 pr-2">
                        <h4 className={`text-[10px] font-black uppercase tracking-[0.2em] mb-1 
                            ${toast.type === 'success' ? 'text-emerald-400' : 'text-rose-400'}`}
                        >
                            {toast.type === 'success' ? 'System Success' : 'Otoritas Error'}
                        </h4>
                        <p className="text-sm font-bold text-slate-100 leading-tight tracking-tight uppercase">{toast.message}</p>
                    </div>

                    <button className="text-slate-600 hover:text-white transition-colors">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
            ))}
        </div>
    );
}
