import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';

/**
 * Admin Dashboard — KPI cards + sales chart + low stock alerts.
 */
export default function Dashboard({ stats, low_stock_products, weekly_sales }) {
    const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

    const kpis = [
        { label: 'Penjualan Hari Ini', value: fmt(stats.today_sales), icon: '💰', color: 'from-cyan-500 to-blue-600', sub: `${stats.today_transaction_count} transaksi` },
        { label: 'Stok Menipis', value: stats.low_stock_count, icon: '📉', color: 'from-amber-500 to-orange-600', sub: 'produk di bawah minimum', warn: stats.low_stock_count > 0 },
        { label: 'Mendekati Kadaluarsa', value: stats.expiring_count, icon: '⏳', color: 'from-red-500 to-rose-600', sub: 'dalam 30 hari ke depan', warn: stats.expiring_count > 0 },
    ];

    // Normalize weekly chart (max = 100%)
    const maxSales = Math.max(...(weekly_sales?.map(d => Number(d.total)) ?? [1]), 1);

    return (
        <AdminLayout header="Dashboard">
            <Head title="Dashboard" />

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {kpis.map((kpi) => (
                    <div key={kpi.label} className={`relative rounded-2xl p-6 bg-slate-900 border ${kpi.warn ? 'border-amber-500/30' : 'border-slate-800'} overflow-hidden`}>
                        <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 bg-gradient-to-br ${kpi.color} -translate-y-8 translate-x-8`} />
                        <div className={`inline-flex items-center justify-center w-11 h-11 rounded-xl mb-4 bg-gradient-to-br ${kpi.color} text-xl`}>
                            {kpi.icon}
                        </div>
                        <p className="text-3xl font-bold text-slate-100 mb-1">{kpi.value}</p>
                        <p className="text-sm font-medium text-slate-400">{kpi.label}</p>
                        <p className="text-xs text-slate-600 mt-1">{kpi.sub}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Sales Chart (7 hari) */}
                <div className="lg:col-span-3 rounded-2xl p-6 bg-slate-900 border border-slate-800">
                    <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-6">Penjualan 7 Hari Terakhir</h2>
                    {weekly_sales?.length > 0 ? (
                        <div className="flex items-end gap-2 h-40">
                            {weekly_sales.map((day) => {
                                const pct = (Number(day.total) / maxSales) * 100;
                                const date = new Date(day.date).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' });
                                return (
                                    <div key={day.date} className="flex-1 flex flex-col items-center gap-2 group">
                                        <div className="relative w-full flex items-end justify-center" style={{ height: '120px' }}>
                                            <div
                                                className="w-full rounded-t-lg bg-gradient-to-t from-cyan-600 to-cyan-400 transition-all duration-500 group-hover:from-blue-600 group-hover:to-blue-400"
                                                style={{ height: `${Math.max(pct, 4)}%` }}
                                            />
                                            {/* Tooltip */}
                                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 hidden group-hover:block bg-slate-800 text-xs text-slate-100 px-2 py-1 rounded whitespace-nowrap border border-slate-700">
                                                {fmt(day.total)}
                                            </div>
                                        </div>
                                        <span className="text-xs text-slate-500">{date}</span>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="h-40 flex items-center justify-center text-slate-600">Belum ada data penjualan</div>
                    )}
                </div>

                {/* Low Stock Alert */}
                <div className="lg:col-span-2 rounded-2xl p-6 bg-slate-900 border border-slate-800">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Stok Menipis</h2>
                        <Link href={route('admin.products.index', { low_stock: 1 })} className="text-xs text-cyan-400 hover:text-cyan-300">
                            Lihat semua →
                        </Link>
                    </div>
                    {low_stock_products?.length > 0 ? (
                        <div className="space-y-3">
                            {low_stock_products.map((p) => (
                                <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
                                    <div className="w-9 h-9 rounded-lg bg-amber-900/30 border border-amber-700/40 flex items-center justify-center text-sm flex-shrink-0">💊</div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-medium text-slate-200 truncate">{p.name}</p>
                                        <p className="text-xs text-slate-500">{p.category?.name}</p>
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                        <p className="text-sm font-bold text-amber-400">{p.stock}</p>
                                        <p className="text-xs text-slate-600">/{p.min_stock}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="h-32 flex items-center justify-center text-slate-600 text-sm">
                            ✓ Semua stok aman
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
