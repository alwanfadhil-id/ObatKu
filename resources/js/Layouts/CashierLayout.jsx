import Toast from '@/Components/Toast';

/**
 * Kasir / POS Layout — full-screen, minimal distraction.
 */
export default function CashierLayout({ children }) {
    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
            {children}
            <Toast />
        </div>
    );
}
