import AdminLayout from '@/Layouts/AdminLayout';
import { Head, router } from '@inertiajs/react';
import Flatpickr from 'react-flatpickr';
import { Indonesian } from 'flatpickr/dist/l10n/id.js';
import monthSelectPlugin from 'flatpickr/dist/plugins/monthSelect/index.js';

export default function ReportsIndex({ sales, summary, topProducts }) {
    const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

    const handleFilterChange = (name, value) => {
        router.get(route('admin.reports.index'), {
            period: name === 'period' ? value : summary.period,
            month: name === 'month' ? value : summary.month,
        }, { preserveState: true });
    };

    return (
        <AdminLayout header="Arsip Laporan Penjualan">
            <Head title="Laporan" />

            {/* Filter Toolbar — Clinical Control Center */}
            <div className="bg-[#0f172a] border border-slate-800 rounded-[2.5rem] p-8 mb-10 shadow-2xl relative no-print">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full -mr-16 -mt-16 blur-3xl" />
                
                <div className="flex flex-col lg:flex-row items-end gap-6">
                    
                    {/* Report Type Selector */}
                    <div className="w-full lg:w-72">
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 ml-1">Tipe Laporan</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-blue-500 z-10 transition-colors group-focus-within:text-blue-400">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                            </div>
                            <select 
                                name="period" 
                                value={summary.period} 
                                onChange={(e) => handleFilterChange('period', e.target.value)} 
                                className="w-full bg-[#0a0f1e] border border-slate-800 rounded-2xl pl-14 pr-10 py-4 text-[10px] font-black text-slate-400 focus:text-white focus:border-blue-500/50 outline-none uppercase tracking-[0.2em] appearance-none cursor-pointer shadow-inner"
                            >
                                <option value="daily">LAPORAN HARIAN (PER BULAN)</option>
                                <option value="monthly">LAPORAN BULANAN (PER TAHUN)</option>
                            </select>
                            <div className="absolute inset-y-0 right-5 flex items-center pointer-events-none text-slate-700">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                            </div>
                        </div>
                    </div>

                    {/* Period Selector (Month/Year) */}
                    <div className="flex-1 w-full">
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 ml-1">
                            {summary.period === 'daily' ? 'Pilih Bulan Laporan' : 'Pilih Tahun Laporan'}
                        </label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-emerald-500 z-10 transition-transform group-focus-within:scale-110">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            </div>
                            
                            {summary.period === 'daily' ? (
                                <Flatpickr
                                    value={summary.month}
                                    onChange={([date]) => {
                                        if (date) {
                                            const val = date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');
                                            handleFilterChange('month', val);
                                        }
                                    }}
                                    options={{
                                        locale: Indonesian,
                                        plugins: [
                                            new monthSelectPlugin({
                                                shorthand: true,
                                                dateFormat: "Y-m",
                                                altFormat: "F Y",
                                                theme: "dark"
                                            })
                                        ],
                                        disableMobile: "true"
                                    }}
                                    className="w-full bg-[#0a0f1e] border border-slate-800 rounded-2xl pl-14 pr-6 py-4 text-sm font-black text-white outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all shadow-inner uppercase tracking-widest cursor-pointer placeholder-slate-800"
                                />
                            ) : (
                                <select 
                                    name="month" 
                                    value={summary.month.substring(0, 4)} 
                                    onChange={(e) => handleFilterChange('month', `${e.target.value}-01`)} 
                                    className="w-full bg-[#0a0f1e] border border-slate-800 rounded-2xl pl-14 pr-10 py-4 text-[10px] font-black text-slate-400 focus:text-white focus:border-blue-500/50 outline-none uppercase tracking-[0.2em] appearance-none cursor-pointer shadow-inner"
                                >
                                    {[0, 1, 2, 3, 4, 5].map(y => {
                                        const year = new Date().getFullYear() - y;
                                        return <option key={year} value={year}>{year}</option>
                                    })}
                                </select>
                            )}
                            
                            {summary.period === 'monthly' && (
                                <div className="absolute inset-y-0 right-5 flex items-center pointer-events-none text-slate-700">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Print Button */}
                    <div className="flex gap-3 w-full lg:w-auto">
                        <button 
                            onClick={() => window.print()} 
                            className="flex-1 lg:flex-none px-10 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] bg-blue-600 text-white hover:bg-blue-500 transition-all shadow-lg shadow-blue-600/20 active:scale-95 flex items-center justify-center gap-3"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                            Cetak Laporan
                        </button>
                    </div>
                </div>
            </div>

            {/* Print Header (Only visible on print) */}
            <div className="hidden print:block mb-8 border-b-2 border-black pb-4 text-black">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-2xl font-bold uppercase tracking-wider">Klinik & Apotek ObatKu</h1>
                        <p className="text-sm mt-1">Jl. Sehat Selalu No. 123, Jakarta Selatan</p>
                        <p className="text-sm">Telp: (021) 1234-5678 | Email: info@obatku.test</p>
                    </div>
                    <div className="text-right">
                        <h2 className="text-xl font-bold uppercase">Laporan Penjualan</h2>
                        <p className="text-sm mt-1">Periode: {summary.period === 'daily' ? `Bulan ${summary.month}` : `Tahun ${summary.month.substring(0,4)}`}</p>
                        <p className="text-sm">Dicetak: {new Date().toLocaleDateString('id-ID')}</p>
                    </div>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 print-summary">
                <div className="relative rounded-2xl p-6 bg-slate-900 border border-slate-800 overflow-hidden print-card">
                    <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 bg-gradient-to-br from-cyan-500 to-blue-600 -translate-y-8 translate-x-8 no-print" />
                    <p className="text-sm font-medium text-slate-400 print-text">Total Pendapatan</p>
                    <p className="text-4xl font-black text-slate-100 mt-2 print-text-bold">{fmt(summary.revenue)}</p>
                </div>
                <div className="relative rounded-2xl p-6 bg-slate-900 border border-slate-800 overflow-hidden print-card">
                    <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 bg-gradient-to-br from-emerald-500 to-teal-600 -translate-y-8 translate-x-8 no-print" />
                    <p className="text-sm font-medium text-slate-400 print-text">Total Transaksi</p>
                    <p className="text-4xl font-black text-slate-100 mt-2 print-text-bold">{summary.transactions} <span className="text-lg text-slate-500 font-medium print-text">struk</span></p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 print-grid">
                {/* Table Data */}
                <div className="lg:col-span-2 rounded-2xl border border-slate-800 overflow-hidden bg-slate-900 print-table-container">
                    <div className="p-4 border-b border-slate-800 bg-slate-800/30 print-header">
                        <h3 className="font-semibold text-slate-200 print-text-bold">Detail Pendapatan {summary.period === 'daily' ? 'Harian' : 'Bulanan'}</h3>
                    </div>
                    <table className="w-full text-sm print-table">
                        <thead>
                            <tr className="border-b border-slate-800 text-slate-500 text-xs uppercase tracking-wider bg-slate-900 print-th">
                                <th className="text-left px-5 py-4">Tanggal / Bulan</th>
                                <th className="text-right px-4 py-4">Transaksi</th>
                                <th className="text-right px-4 py-4">Omzet</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800 print-tbody">
                            {sales.length === 0 && (
                                <tr><td colSpan={3} className="text-center py-12 text-slate-600 print-text">Tidak ada data di periode ini.</td></tr>
                            )}
                            {sales.map(s => (
                                <tr key={s.date} className="hover:bg-slate-800/40 transition-colors">
                                    <td className="px-5 py-3.5 font-medium text-slate-200 print-text">{s.date}</td>
                                    <td className="px-4 py-3.5 text-right text-slate-400 print-text">{s.count}</td>
                                    <td className="px-4 py-3.5 text-right font-bold text-cyan-400 print-text-bold">{fmt(s.total)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Top Products */}
                <div className="rounded-2xl border border-slate-800 overflow-hidden bg-slate-900 h-fit print-table-container">
                    <div className="p-4 border-b border-slate-800 bg-slate-800/30 print-header">
                        <h3 className="font-semibold text-slate-200 print-text-bold">Top 5 Produk Laris</h3>
                    </div>
                    <div className="p-4 space-y-4">
                        {topProducts.length === 0 && <p className="text-center text-slate-600 py-4 print-text">Belum ada penjualan</p>}
                        {topProducts.map((p, idx) => (
                            <div key={idx} className="flex justify-between items-center print-product-row">
                                <div className="flex items-center gap-3">
                                    <div className="w-6 h-6 rounded bg-slate-800 text-slate-400 flex items-center justify-center text-xs font-bold print-rank">{idx + 1}</div>
                                    <div>
                                        <p className="text-sm font-medium text-slate-200 line-clamp-1 print-text">{p.product_name}</p>
                                        <p className="text-xs text-slate-500 print-text">{p.qty} terjual</p>
                                    </div>
                                </div>
                                <p className="text-sm font-bold text-emerald-400 print-text-bold">{fmt(p.revenue)}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Print Footer (Signature) */}
            <div className="hidden print:flex mt-16 justify-end text-black">
                <div className="text-center w-64">
                    <p className="mb-20">Mengetahui,<br/>Direktur Klinik / Apoteker</p>
                    <p className="font-bold underline">Dr. Budi Santoso, Sp.PD</p>
                    <p className="text-sm">NIP. 19800101 200501 1 001</p>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{__html: `
                @media print {
                    @page { margin: 1.5cm; size: A4 portrait; }
                    body { background: white; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                    aside, header, nav, .no-print { display: none !important; }
                    main { padding: 0 !important; margin: 0 !important; width: 100% !important; max-width: 100% !important; background: white !important; }
                    
                    .print\\:block { display: block !important; }
                    .print\\:flex { display: flex !important; }
                    .text-black { color: black !important; }
                    
                    /* Override Dark Mode Styles for Print */
                    .print-summary { display: flex !important; gap: 20px !important; margin-bottom: 30px !important; }
                    .print-card { flex: 1 !important; border: 1px solid #ddd !important; border-radius: 8px !important; padding: 16px !important; background: #fafafa !important; }
                    
                    .print-grid { display: block !important; }
                    .print-table-container { margin-bottom: 30px !important; border: 1px solid #ddd !important; border-radius: 8px !important; background: white !important; box-shadow: none !important; break-inside: avoid; }
                    
                    .print-header { background: #f3f4f6 !important; border-bottom: 1px solid #ddd !important; padding: 12px 16px !important; }
                    .print-table { width: 100% !important; border-collapse: collapse !important; }
                    .print-th { background: #f9fafb !important; border-bottom: 2px solid #ddd !important; color: #374151 !important; }
                    .print-th th { font-weight: bold !important; padding: 10px 16px !important; }
                    
                    .print-tbody tr { border-bottom: 1px solid #eee !important; }
                    .print-tbody td { padding: 10px 16px !important; }
                    
                    .print-text { color: #374151 !important; }
                    .print-text-bold { color: #111827 !important; font-weight: bold !important; }
                    
                    .print-product-row { padding-bottom: 12px !important; border-bottom: 1px solid #eee !important; margin-bottom: 12px !important; }
                    .print-rank { background: #f3f4f6 !important; border: 1px solid #ddd !important; color: #374151 !important; }
                }
            `}} />
        </AdminLayout>
    );
}
