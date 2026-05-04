import { Link, usePage } from '@inertiajs/react';
import Toast from '@/Components/Toast';

/**
 * Admin Layout — sidebar + topbar untuk halaman Admin.
 */
export default function AdminLayout({ header, children }) {
    const { auth } = usePage().props;
    const user = auth.user;

    const navigation = [
        {
            group: 'UTAMA',
            items: [
                { href: route('admin.dashboard'), label: 'Dashboard', icon: (active) => <svg className={`w-5 h-5 ${active ? 'text-blue-400' : 'text-slate-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg> },
                { href: route('admin.reports.index'), label: 'Laporan Internal', icon: (active) => <svg className={`w-5 h-5 ${active ? 'text-blue-400' : 'text-slate-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 2v-6m-9 9h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg> },
            ]
        },
        {
            group: 'INVENTARIS & STOK',
            items: [
                { href: route('admin.products.index'), label: 'Katalog Obat', icon: (active) => <svg className={`w-5 h-5 ${active ? 'text-blue-400' : 'text-slate-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg> },
                { href: route('admin.categories.index'), label: 'Klasifikasi Kategori', icon: (active) => <svg className={`w-5 h-5 ${active ? 'text-blue-400' : 'text-slate-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 11h.01M7 15h.01M13 7h.01M13 11h.01M13 15h.01M17 7h.01M17 11h.01M17 15h.01M5 21h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg> },
                { href: route('admin.units.index'), label: 'Satuan Ukur', icon: (active) => <svg className={`w-5 h-5 ${active ? 'text-blue-400' : 'text-slate-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg> },
                { href: route('admin.stock.index'), label: 'Log Mutasi Stok', icon: (active) => <svg className={`w-5 h-5 ${active ? 'text-blue-400' : 'text-slate-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg> },
            ]
        },
        {
            group: 'KEUANGAN',
            items: [
                { href: route('admin.transactions.index'), label: 'Riwayat Transaksi', icon: (active) => <svg className={`w-5 h-5 ${active ? 'text-blue-400' : 'text-slate-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg> },
            ]
        },
        {
            group: 'PENGATURAN',
            items: [
                { href: route('admin.users.index'), label: 'Manajemen Staff', icon: (active) => <svg className={`w-5 h-5 ${active ? 'text-blue-400' : 'text-slate-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg> },
            ]
        }
    ];

    return (
        <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans">
            {/* Sidebar */}
            <aside className="w-64 flex-shrink-0 flex flex-col bg-[#0f172a] border-r border-slate-800/50 shadow-2xl z-20">
                {/* Logo Section */}
                <div className="h-20 flex items-center gap-3 px-6 border-b border-slate-800/50 bg-[#1e293b]/30">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 ring-4 ring-blue-500/10">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                    </div>
                    <div>
                        <span className="text-xl font-black tracking-tight text-white block">OBATKU</span>
                        <span className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em] -mt-1 block">Clinic System</span>
                    </div>
                </div>

                {/* Navigation Grouped */}
                <div className="flex-1 overflow-y-auto py-6 px-4 space-y-8 custom-scrollbar">
                    {navigation.map((group) => (
                        <div key={group.group}>
                            <h3 className="px-3 mb-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{group.group}</h3>
                            <div className="space-y-1">
                                {group.items.map((item) => {
                                    const isActive = route().current() && window.location.pathname.startsWith(new URL(item.href).pathname);
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300
                                                ${isActive 
                                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20 translate-x-1' 
                                                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'}`}
                                        >
                                            <div className={`${isActive ? 'text-white' : 'group-hover:scale-110 transition-transform'}`}>
                                                {item.icon(isActive)}
                                            </div>
                                            {item.label}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>

                {/* User Profile Info Footer */}
                <div className="p-4 bg-[#1e293b]/20 border-t border-slate-800/50">
                    <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-800/40 border border-slate-700/30">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                            <span className="text-blue-400 font-bold">{user?.name?.charAt(0).toUpperCase()}</span>
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-slate-100 truncate">{user?.name}</p>
                            <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">{user?.role}</p>
                        </div>
                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                        </Link>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Topbar / Status Bar */}
                <header className="h-20 flex items-center px-8 border-b border-slate-800/50 bg-[#0f172a]/50 backdrop-blur-xl sticky top-0 z-10">
                    <div className="flex-1">
                        {header ? (
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-1 bg-blue-500 rounded-full" />
                                <h2 className="text-xl font-black text-white tracking-tight">{header}</h2>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
                                <span>Sistem Informasi Manajemen Klinik</span>
                                <span className="text-slate-700">•</span>
                                <span>Status: <span className="text-emerald-500 font-bold">Online</span></span>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/40 border border-slate-700/30">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">{new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB</span>
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-8 overflow-auto">
                    {children}
                </main>
            </div>

            <Toast />
        </div>
    );
}
