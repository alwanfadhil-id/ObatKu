import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';

export default function StockIndex({ movements, filters }) {
    return (
        <AdminLayout header="Riwayat Aktivitas Stok">
            <Head title="Riwayat Aktivitas" />

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                    <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-2">Monitor Inventaris</h2>
                    <p className="text-sm font-black text-slate-300 uppercase tracking-tight">Kronologi Perubahan Stok Obat</p>
                </div>
            </div>

            <div className="bg-[#0f172a] border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-slate-900/50 border-b border-slate-800">
                                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-left">Produk / Nama Obat</th>
                                <th className="px-4 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-center">Tipe Aksi</th>
                                <th className="px-4 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Jumlah</th>
                                <th className="px-4 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Perubahan Stok</th>
                                <th className="px-4 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-left">Oleh (User)</th>
                                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Waktu Kejadian</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            {movements.data.length === 0 && (
                                <tr><td colSpan={6} className="text-center py-24 text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Belum ada data aktivitas stok</td></tr>
                            )}
                            {movements.data.map(m => (
                                <tr key={m.id} className="group hover:bg-blue-600/5 transition-all duration-300">
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center text-[10px] font-black text-slate-500 group-hover:bg-blue-600 group-hover:text-white transition-all">
                                                {m.product?.name ? m.product.name.charAt(0).toUpperCase() : '?'}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <p className="font-black text-slate-200 tracking-tight uppercase group-hover:text-blue-400 transition-colors">
                                                        {m.product?.name || 'Produk Dihapus Permanen'}
                                                    </p>
                                                    {m.product?.deleted_at && (
                                                        <div className="relative group/tooltip">
                                                            <span className="px-2 py-0.5 rounded-md bg-rose-500/10 border border-rose-500/20 text-[8px] font-black text-rose-500 tracking-widest uppercase cursor-help">
                                                                Terarsip
                                                            </span>
                                                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-3 py-1.5 bg-rose-600 text-white text-[9px] font-black uppercase tracking-widest rounded-lg shadow-xl opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-200 z-50 pointer-events-none">
                                                                Produk telah dihapus dari katalog
                                                                <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-rose-600" />
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                                <p className="text-[10px] font-bold text-slate-500 tracking-widest uppercase">{m.product?.barcode || 'N/A'}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-5 text-center">
                                        <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-[9px] font-black tracking-widest ${m.type === 'in' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}>
                                            <div className={`w-1 h-1 rounded-full ${m.type === 'in' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                            {m.type === 'in' ? 'STOK MASUK' : 'STOK KELUAR'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-5 text-right">
                                        <span className="text-sm font-black text-slate-200">{m.quantity} UNIT</span>
                                    </td>
                                    <td className="px-4 py-5 text-right">
                                        <div className="flex flex-col items-end">
                                            <span className="text-[10px] font-bold text-slate-500 tracking-widest uppercase">{m.stock_before} → {m.stock_after}</span>
                                            <span className={`text-[8px] font-black uppercase ${m.type === 'in' ? 'text-emerald-500' : 'text-rose-500'}`}>
                                                {m.type === 'in' ? '+' : '-'}{m.quantity} Selisih
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-5">
                                        <div className="flex flex-col">
                                            <span className="text-xs font-black text-slate-300 uppercase tracking-tight">{m.user?.name}</span>
                                            <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest line-clamp-1 max-w-[150px]">{m.notes || 'Tanpa Keterangan'}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 text-right">
                                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                            {new Date(m.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                                        </span>
                                        <p className="text-[9px] font-bold text-slate-700">{new Date(m.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</p>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Pagination Clinical Style */}
            {movements.links?.length > 3 && (
                <div className="flex justify-between items-center mt-10 px-8">
                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Menampilkan {movements.from}-{movements.to} dari {movements.total} audit trail</p>
                    <div className="flex gap-2">
                        {movements.links.map((link, i) => (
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
