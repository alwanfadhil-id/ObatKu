import { Link, usePage } from '@inertiajs/react';
import Toast from '@/Components/Toast';

/**
 * Admin Layout — sidebar + topbar untuk halaman Admin.
 */
export default function AdminLayout({ header, children }) {
    const { auth } = usePage().props;
    const user = auth.user;

    const navItems = [
        { href: route('admin.dashboard'),         label: 'Dashboard',     icon: '📊' },
        { href: route('admin.products.index'),    label: 'Produk / Obat', icon: '💊' },
        { href: route('admin.categories.index'),  label: 'Kategori',      icon: '🏷️' },
        { href: route('admin.units.index'),       label: 'Satuan',        icon: '📦' },
        { href: route('admin.stock.index'),       label: 'Riwayat Stok',  icon: '📋' },
        { href: route('admin.transactions.index'),label: 'Transaksi',     icon: '🧾' },
        { href: route('admin.reports.index'),     label: 'Laporan',       icon: '📈' },
        { href: route('admin.users.index'),       label: 'Pengguna',      icon: '👥' },
    ];

    return (
        <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans">
            {/* Sidebar */}
            <aside className="w-64 flex-shrink-0 flex flex-col bg-slate-900 border-r border-slate-800">
                {/* Logo */}
                <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-800">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-sm font-bold">
                        Rx
                    </div>
                    <span className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                        ObatKu
                    </span>
                </div>

                {/* Nav */}
                <nav className="flex-1 px-3 py-4 space-y-1">
                    {navItems.map(item => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                                ${route().current() && window.location.pathname.startsWith(new URL(item.href).pathname)
                                    ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20'
                                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                                }`}
                        >
                            <span>{item.icon}</span>
                            {item.label}
                        </Link>
                    ))}
                </nav>

                {/* User Footer */}
                <div className="p-4 border-t border-slate-800">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center text-xs font-bold">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-200 truncate">{user?.name}</p>
                            <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
                        </div>
                    </div>
                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="w-full text-left px-3 py-2 rounded-lg text-xs text-slate-500 hover:bg-red-900/30 hover:text-red-400 transition-colors"
                    >
                        Logout
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Topbar */}
                {header && (
                    <header className="h-16 flex items-center px-8 border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm">
                        <div className="text-base font-semibold text-slate-100">{header}</div>
                    </header>
                )}

                <main className="flex-1 p-8 overflow-auto">
                    {children}
                </main>
            </div>

            <Toast />
        </div>
    );
}
