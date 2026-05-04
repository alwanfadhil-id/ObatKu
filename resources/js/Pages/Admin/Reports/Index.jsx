import AdminLayout from '@/Layouts/AdminLayout';
import { Head, router } from '@inertiajs/react';

export default function ReportsIndex({ sales, summary, topProducts }) {
    const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        router.get(route('admin.reports.index'), {
            period: name === 'period' ? value : summary.period,
            month: name === 'month' ? value : summary.month,
        }, { preserveState: true });
    };

    return (
        <AdminLayout header="Laporan Penjualan">
            <Head title="Laporan" />

            <div className="flex gap-4 mb-6 bg-slate-900 p-4 rounded-2xl border border-slate-800 no-print">
                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Tipe Laporan</label>
                    <select name="period" value={summary.period} onChange={handleFilterChange} className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:border-cyan-500">
                        <option value="daily">Harian (Per Bulan)</option>
                        <option value="monthly">Bulanan (Per Tahun)</option>
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Periode</label>
                    {summary.period === 'daily' ? (
                        <input type="month" name="month" value={summary.month} onChange={handleFilterChange} className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:border-cyan-500" />
                    ) : (
                        <select name="month" value={summary.month.substring(0, 4)} onChange={(e) => handleFilterChange({ target: { name: 'month', value: `${e.target.value}-01` }})} className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:border-cyan-500">
                            {[0, 1, 2, 3].map(y => {
                                const year = new Date().getFullYear() - y;
                                return <option key={year} value={year}>{year}</option>
                            })}
                        </select>
                    )}
                </div>
                <div className="ml-auto flex items-end">
                    <button onClick={() => window.print()} className="px-5 py-2.5 rounded-xl font-bold bg-slate-800 text-slate-200 hover:bg-slate-700 transition-colors border border-slate-700 flex items-center gap-2">
                        🖨️ Cetak
                    </button>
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
