import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';

export default function StockIndex({ movements, filters }) {
    return (
        <AdminLayout header="Riwayat Pergerakan Stok">
            <Head title="Riwayat Stok" />
            <div className="rounded-2xl border border-slate-800 overflow-hidden bg-slate-900">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-slate-800 text-slate-500 text-xs uppercase tracking-wider">
                            <th className="text-left px-5 py-4">Produk</th>
                            <th className="text-center px-4 py-4">Tipe</th>
                            <th className="text-right px-4 py-4">Qty</th>
                            <th className="text-right px-4 py-4">Stok Sebelum</th>
                            <th className="text-right px-4 py-4">Stok Sesudah</th>
                            <th className="text-left px-4 py-4">Oleh</th>
                            <th className="text-left px-4 py-4">Catatan</th>
                            <th className="text-left px-4 py-4">Waktu</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                        {movements.data.length === 0 && (
                            <tr><td colSpan={8} className="text-center py-12 text-slate-600">Belum ada data pergerakan stok.</td></tr>
                        )}
                        {movements.data.map(m => (
                            <tr key={m.id} className="hover:bg-slate-800/40 transition-colors">
                                <td className="px-5 py-3.5">
                                    <p className="font-medium text-slate-200">{m.product?.name}</p>
                                    <p className="text-xs font-mono text-slate-500">{m.product?.barcode}</p>
                                </td>
                                <td className="px-4 py-3.5 text-center">
                                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${m.type === 'in' ? 'bg-emerald-900/30 text-emerald-400 border border-emerald-700/30' : 'bg-red-900/20 text-red-400 border border-red-800/30'}`}>
                                        {m.type === 'in' ? '↑ MASUK' : '↓ KELUAR'}
                                    </span>
                                </td>
                                <td className="px-4 py-3.5 text-right font-bold text-slate-200">{m.quantity}</td>
                                <td className="px-4 py-3.5 text-right text-slate-400">{m.stock_before}</td>
                                <td className="px-4 py-3.5 text-right text-slate-200">{m.stock_after}</td>
                                <td className="px-4 py-3.5 text-xs text-slate-400">{m.user?.name}</td>
                                <td className="px-4 py-3.5 text-xs text-slate-500 max-w-[180px] truncate">{m.notes ?? '—'}</td>
                                <td className="px-4 py-3.5 text-xs text-slate-500">
                                    {new Date(m.created_at).toLocaleString('id-ID')}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {movements.links?.length > 3 && (
                <div className="flex justify-center gap-1 mt-6">
                    {movements.links.map((link, i) => (
                        <Link key={i} href={link.url ?? '#'}
                            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${link.active ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'} ${!link.url ? 'opacity-40 pointer-events-none' : ''}`}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ))}
                </div>
            )}
        </AdminLayout>
    );
}
