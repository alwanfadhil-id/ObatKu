import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';

/**
 * Admin Dashboard — KPI cards + sales chart + low stock alerts.
 */
export default function Dashboard({ stats, low_stock_products, weekly_sales }) {
    const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

    const kpis = [
        { 
            label: 'Realisasi Penjualan (Harian)', 
            value: fmt(stats.today_sales), 
            icon: <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
            color: 'from-emerald-500 to-teal-600', 
            sub: `${stats.today_transaction_count} Antrean Selesai` 
        },
        { 
            label: 'Kritikal Stok Obat', 
            value: stats.low_stock_count, 
            icon: <svg className="w-6 h-6 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>,
            color: 'from-amber-500 to-orange-600', 
            sub: 'Produk Segera Habis', 
            warn: stats.low_stock_count > 0 
        },
        { 
            label: 'Validasi Kadaluarsa', 
            value: stats.expiring_count, 
            icon: <svg className="w-6 h-6 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
            color: 'from-red-500 to-rose-600', 
            sub: 'Exp. dalam 30 Hari', 
            warn: stats.expiring_count > 0 
        },
    ];

    // Normalize weekly chart (max = 100%)
    const maxSales = Math.max(...(weekly_sales?.map(d => Number(d.total)) ?? [1]), 1);

    return (
        <AdminLayout header="Dashboard">
            <Head title="Dashboard" />

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {kpis.map((kpi) => (
                    <div key={kpi.label} className={`relative rounded-3xl p-6 bg-[#1e293b]/40 backdrop-blur-md border ${kpi.warn ? 'border-amber-500/30' : 'border-slate-800/50'} group overflow-hidden transition-all duration-300 hover:scale-[1.02]`}>
                        <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-[80px] opacity-10 bg-gradient-to-br ${kpi.color} -translate-y-12 translate-x-12`} />
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-12 h-12 rounded-2xl bg-slate-800/50 flex items-center justify-center border border-slate-700/50 group-hover:border-slate-600/50 transition-colors shadow-inner">
                                {kpi.icon}
                            </div>
                            <div>
                                <p className="text-xs font-black text-slate-500 uppercase tracking-[0.15em]">{kpi.label}</p>
                                <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">{kpi.sub}</p>
                            </div>
                        </div>
                        <p className="text-3xl font-black text-white tracking-tight">{kpi.value}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Sales Chart (7 hari) */}
                <div className="lg:col-span-3 rounded-3xl p-8 bg-[#1e293b]/30 border border-slate-800/50 backdrop-blur-sm">
                    <div className="flex items-center justify-between mb-10">
                        <div className="flex items-center gap-3">
                            <div className="w-1.5 h-6 bg-blue-500 rounded-full" />
                            <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Monitor Tren Penjualan</h2>
                        </div>
                        <span className="text-[10px] font-bold bg-blue-500/10 text-blue-400 px-3 py-1 rounded-full border border-blue-500/20">7 HARI TERAKHIR</span>
                    </div>

                    {weekly_sales?.length > 0 ? (
                        <div className="flex items-end gap-3 h-52">
                            {weekly_sales.map((day) => {
                                const pct = (Number(day.total) / maxSales) * 100;
                                const date = new Date(day.date).toLocaleDateString('id-ID', { weekday: 'short' });
                                return (
                                    <div key={day.date} className="flex-1 flex flex-col items-center gap-4 group">
                                        <div className="relative w-full flex items-end justify-center" style={{ height: '140px' }}>
                                            <div
                                                className="w-full max-w-[40px] rounded-t-xl bg-gradient-to-t from-blue-600/40 to-blue-500 transition-all duration-700 group-hover:from-blue-500 group-hover:to-blue-400 relative overflow-hidden"
                                                style={{ height: `${Math.max(pct, 6)}%` }}
                                            >
                                                <div className="absolute top-0 left-0 w-full h-2 bg-white/20" />
                                            </div>
                                            {/* Tooltip */}
                                            <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-300 bg-slate-800 text-[10px] font-black text-white px-3 py-1.5 rounded-lg border border-slate-700 shadow-2xl scale-90 group-hover:scale-100">
                                                {fmt(day.total)}
                                            </div>
                                        </div>
                                        <div className="text-center">
                                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{date}</span>
                                            <p className="text-[9px] text-slate-600 font-bold">{new Date(day.date).getDate()}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="h-40 flex items-center justify-center text-slate-600 text-sm italic">Belum ada data visualisasi</div>
                    )}
                </div>

                {/* Low Stock Alert */}
                <div className="lg:col-span-2 rounded-3xl p-8 bg-[#1e293b]/30 border border-slate-800/50 backdrop-blur-sm">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                            <div className="w-1.5 h-6 bg-amber-500 rounded-full" />
                            <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Peringatan Inventaris</h2>
                        </div>
                        <Link href={route('admin.products.index', { low_stock: 1 })} className="text-[10px] font-black text-blue-400 hover:text-blue-300 transition-colors tracking-widest uppercase">
                            Detail →
                        </Link>
                    </div>
                    {low_stock_products?.length > 0 ? (
                        <div className="space-y-4">
                            {low_stock_products.map((p) => (
                                <div key={p.id} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-800/30 border border-slate-700/30 hover:bg-slate-800/50 transition-colors group">
                                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shadow-inner group-hover:scale-110 transition-transform">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-black text-slate-200 truncate leading-none mb-1">{p.name}</p>
                                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">{p.category?.name}</p>
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                        <div className="px-2 py-1 rounded-lg bg-red-500/10 border border-red-500/20">
                                            <p className="text-xs font-black text-red-400">{p.stock}</p>
                                        </div>
                                        <p className="text-[9px] text-slate-600 font-bold mt-1 uppercase tracking-tighter">Min: {p.min_stock}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="h-48 flex flex-col items-center justify-center text-slate-600 text-sm gap-3">
                            <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                <svg className="w-8 h-8 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                            </div>
                            <span className="font-black text-[10px] uppercase tracking-[0.2em] text-emerald-500/60">Operasional Aman</span>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
