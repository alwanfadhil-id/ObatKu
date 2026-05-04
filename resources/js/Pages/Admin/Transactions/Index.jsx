import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';
import Flatpickr from 'react-flatpickr';
import { Indonesian } from 'flatpickr/dist/l10n/id.js';

export default function TransactionIndex({ transactions, filters }) {
    const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

    const cancel = (id) => {
        if (confirm('Batalkan transaksi ini? Stok akan dikembalikan dan tidak bisa dibatalkan ulang.')) {
            router.patch(route('admin.transactions.cancel', id));
        }
    };

    return (
        <AdminLayout header="Arsip Transaksi">
            <Head title="Arsip Transaksi" />

            {/* Filter Toolbar — Clinical Control Center */}
            <div className="bg-[#0f172a] border border-slate-800 rounded-[2.5rem] p-8 mb-10 shadow-2xl relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full -mr-16 -mt-16 blur-3xl" />
                
                <div className="flex flex-col lg:flex-row items-end gap-6">
                    
                    {/* Date Picker Section - Expanded */}
                    <div className="flex-[3] w-full min-w-0">
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 ml-1">Rentang Waktu / Tanggal</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-blue-500 z-10 transition-transform group-focus-within:scale-110">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            </div>
                            <Flatpickr
                                value={filters?.date ?? ''}
                                onChange={([date]) => {
                                    if (date) {
                                        const d = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().split('T')[0];
                                        router.get(route('admin.transactions.index'), { ...filters, date: d }, { preserveState: true });
                                    }
                                }}
                                options={{
                                    locale: Indonesian,
                                    dateFormat: 'Y-m-d',
                                    altInput: true,
                                    altFormat: 'j F Y',
                                    disableMobile: "true"
                                }}
                                className="w-full bg-[#0a0f1e] border border-slate-800 rounded-2xl pl-14 pr-6 py-4 text-sm font-black text-white outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all shadow-inner uppercase tracking-widest cursor-pointer placeholder-slate-800"
                                placeholder="PILIH TANGGAL..."
                            />
                        </div>
                    </div>

                    {/* Status Filter Section */}
                    <div className="w-full lg:w-72">
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 ml-1">Status Validasi</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-slate-500 z-10 transition-colors group-focus-within:text-emerald-500">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            </div>
                            <select
                                value={filters?.status ?? ''}
                                onChange={e => router.get(route('admin.transactions.index'), { ...filters, status: e.target.value }, { preserveState: true })}
                                className="w-full bg-[#0a0f1e] border border-slate-800 rounded-2xl pl-14 pr-10 py-4 text-[10px] font-black text-slate-400 focus:text-white focus:border-blue-500/50 outline-none uppercase tracking-[0.2em] appearance-none cursor-pointer shadow-inner"
                            >
                                <option value="">SEMUA STATUS</option>
                                <option value="completed">TERVALIDASI (BERHASIL)</option>
                                <option value="cancelled">VOID (DIBATALKAN)</option>
                            </select>
                            <div className="absolute inset-y-0 right-5 flex items-center pointer-events-none text-slate-700">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                            </div>
                        </div>
                    </div>

                    {/* Action Section */}
                    <div className="flex gap-3 w-full lg:w-auto">
                        <button 
                            onClick={() => router.get(route('admin.transactions.index'), {}, { preserveState: false })}
                            className="flex-1 lg:flex-none px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] bg-slate-800 text-slate-500 hover:text-slate-100 hover:bg-slate-700 transition-all border border-slate-700 active:scale-95 shadow-lg"
                        >
                            Reset
                        </button>
                    </div>
                </div>
            </div>

            {/* Clinical Table */}
            <div className="rounded-[2.5rem] border border-slate-800 overflow-hidden bg-[#0f172a] shadow-2xl">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-900/80 border-b border-slate-800">
                            <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Faktur & Operator</th>
                            <th className="px-4 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Nilai Transaksi</th>
                            <th className="px-4 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Metode</th>
                            <th className="px-4 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-center">Validasi</th>
                            <th className="px-4 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Waktu Selesai</th>
                            <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50 text-sm">
                        {transactions.data.length === 0 && (
                            <tr><td colSpan={6} className="text-center py-24 text-slate-700 font-black uppercase tracking-widest text-xs opacity-50">Belum Ada Catatan Transaksi</td></tr>
                        )}
                        {transactions.data.map(t => (
                            <tr key={t.id} className="group hover:bg-blue-600/5 transition-all duration-300">
                                <td className="px-8 py-5">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center border border-slate-700 text-slate-500 group-hover:border-blue-500/50 group-hover:text-blue-400 transition-all">
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                        </div>
                                        <div>
                                            <p className="font-black text-slate-200 tracking-tight uppercase group-hover:text-blue-400 transition-colors">{t.invoice_number}</p>
                                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Petugas: {t.user?.name}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-4 py-5 text-right">
                                    <p className="font-black text-cyan-400 text-lg tracking-tighter">{fmt(t.total_amount)}</p>
                                </td>
                                <td className="px-4 py-5">
                                    <span className="px-2 py-1 rounded-md bg-slate-800/50 text-[9px] font-black text-slate-400 border border-slate-700 uppercase tracking-widest">{t.payment_method}</span>
                                </td>
                                <td className="px-4 py-5 text-center">
                                    <span className={`px-4 py-1.5 rounded-full text-[9px] font-black tracking-[0.2em] border shadow-lg ${t.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-emerald-500/5' : 'bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-rose-500/5'}`}>
                                        {t.status === 'completed' ? 'TERVALIDASI' : 'DIBATALKAN'}
                                    </span>
                                </td>
                                <td className="px-4 py-5">
                                    <p className="text-[10px] font-black text-slate-400 tracking-widest uppercase">{new Date(t.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</p>
                                    <p className="text-[10px] font-bold text-slate-600 uppercase">{new Date(t.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB</p>
                                </td>
                                <td className="px-8 py-5">
                                    <div className="flex items-center justify-end gap-2">
                                        <Link href={route('admin.transactions.show', t.id)} title="Detail Transaksi" className="p-2.5 rounded-xl bg-slate-800 text-slate-400 hover:bg-blue-600 hover:text-white transition-all border border-slate-700 hover:border-blue-500">
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                        </Link>
                                        {t.status === 'completed' && (
                                            <button onClick={() => cancel(t.id)} title="Void / Batalkan" className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-all border border-rose-500/20">
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            {/* Pagination Clinical Style */}
            {transactions.links?.length > 3 && (
                <div className="flex justify-between items-center mt-10 px-8">
                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Arsip {transactions.from}-{transactions.to} dari {transactions.total} rekaman</p>
                    <div className="flex gap-2">
                        {transactions.links.map((link, i) => (
                            <Link key={i} href={link.url ?? '#'}
                                className={`px-4 py-2 rounded-xl text-[10px] font-black transition-all border uppercase tracking-widest ${link.active ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/20' : 'bg-slate-900 border-slate-800 text-slate-500 hover:bg-slate-800 hover:text-slate-300'} ${!link.url ? 'opacity-20 pointer-events-none' : ''}`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
