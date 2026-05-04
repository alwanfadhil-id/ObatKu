import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function TransactionIndex({ transactions, filters }) {
    const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

    const cancel = (id) => {
        if (confirm('Batalkan transaksi ini? Stok akan dikembalikan dan tidak bisa dibatalkan ulang.')) {
            router.patch(route('admin.transactions.cancel', id));
        }
    };

    return (
        <AdminLayout header="Riwayat Transaksi">
            <Head title="Transaksi" />

            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1 flex gap-3">
                    <input
                        type="date"
                        value={filters?.date ?? ''}
                        onChange={e => router.get(route('admin.transactions.index'), { ...filters, date: e.target.value }, { preserveState: true })}
                        className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
                    />
                    <select
                        value={filters?.status ?? ''}
                        onChange={e => router.get(route('admin.transactions.index'), { ...filters, status: e.target.value }, { preserveState: true })}
                        className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-300 focus:outline-none focus:border-cyan-500"
                    >
                        <option value="">Semua Status</option>
                        <option value="completed">Berhasil</option>
                        <option value="cancelled">Dibatalkan</option>
                    </select>
                </div>
            </div>

            <div className="rounded-2xl border border-slate-800 overflow-hidden bg-slate-900">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-slate-800 text-slate-500 text-xs uppercase tracking-wider">
                            <th className="text-left px-5 py-4">Faktur / Kasir</th>
                            <th className="text-right px-4 py-4">Total</th>
                            <th className="text-left px-4 py-4">Metode</th>
                            <th className="text-center px-4 py-4">Status</th>
                            <th className="text-left px-4 py-4">Waktu</th>
                            <th className="text-right px-4 py-4">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                        {transactions.data.length === 0 && (
                            <tr><td colSpan={6} className="text-center py-12 text-slate-600">Tidak ada transaksi ditemukan.</td></tr>
                        )}
                        {transactions.data.map(t => (
                            <tr key={t.id} className="hover:bg-slate-800/40 transition-colors">
                                <td className="px-5 py-3.5">
                                    <p className="font-medium text-slate-200">{t.invoice_number}</p>
                                    <p className="text-xs text-slate-500">{t.user?.name}</p>
                                </td>
                                <td className="px-4 py-3.5 text-right font-bold text-cyan-400">{fmt(t.total_amount)}</td>
                                <td className="px-4 py-3.5 text-xs text-slate-400 uppercase">{t.payment_method}</td>
                                <td className="px-4 py-3.5 text-center">
                                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${t.status === 'completed' ? 'bg-emerald-900/30 text-emerald-400 border border-emerald-700/30' : 'bg-red-900/20 text-red-400 border border-red-800/30'}`}>
                                        {t.status === 'completed' ? '✓ BERHASIL' : '✕ BATAL'}
                                    </span>
                                </td>
                                <td className="px-4 py-3.5 text-xs text-slate-500">
                                    {new Date(t.created_at).toLocaleString('id-ID')}
                                </td>
                                <td className="px-4 py-3.5">
                                    <div className="flex items-center justify-end gap-2">
                                        <Link href={route('admin.transactions.show', t.id)} className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700 transition-colors">Detail</Link>
                                        {t.status === 'completed' && (
                                            <button onClick={() => cancel(t.id)} className="text-xs px-2.5 py-1.5 rounded-lg bg-red-900/20 text-red-500 hover:bg-red-900/40 border border-red-800/30 transition-colors">Batalkan</button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            {transactions.links?.length > 3 && (
                <div className="flex justify-center gap-1 mt-6">
                    {transactions.links.map((link, i) => (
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
