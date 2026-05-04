import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';

export default function TransactionShow({ transaction }) {
    const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

    return (
        <AdminLayout header={`Detail Transaksi: ${transaction.invoice_number}`}>
            <Head title={transaction.invoice_number} />

            <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-6">
                <div className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <div className="flex justify-between items-start mb-6 border-b border-slate-800 pb-6">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-100">{transaction.invoice_number}</h2>
                            <p className="text-slate-400 mt-1">{new Date(transaction.created_at).toLocaleString('id-ID')}</p>
                        </div>
                        <span className={`px-3 py-1.5 rounded-lg text-sm font-bold ${transaction.status === 'completed' ? 'bg-emerald-900/30 text-emerald-400 border border-emerald-700/30' : 'bg-red-900/20 text-red-400 border border-red-800/30'}`}>
                            {transaction.status === 'completed' ? '✓ BERHASIL' : '✕ DIBATALKAN'}
                        </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-8">
                        <div>
                            <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Kasir</p>
                            <p className="font-medium text-slate-200">{transaction.user?.name}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Metode Pembayaran</p>
                            <p className="font-medium text-slate-200 uppercase">{transaction.payment_method}</p>
                        </div>
                    </div>

                    <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4">Item Transaksi</h3>
                    <div className="border border-slate-800 rounded-xl overflow-hidden mb-6">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-800/50">
                                <tr>
                                    <th className="text-left px-4 py-3 text-slate-400 font-medium">Produk</th>
                                    <th className="text-right px-4 py-3 text-slate-400 font-medium">Harga</th>
                                    <th className="text-right px-4 py-3 text-slate-400 font-medium">Qty</th>
                                    <th className="text-right px-4 py-3 text-slate-400 font-medium">Subtotal</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {transaction.items.map(item => (
                                    <tr key={item.id}>
                                        <td className="px-4 py-3 text-slate-200">{item.product_name}</td>
                                        <td className="px-4 py-3 text-right text-slate-300">{fmt(item.unit_price)}</td>
                                        <td className="px-4 py-3 text-right text-slate-300">{item.quantity}</td>
                                        <td className="px-4 py-3 text-right font-medium text-slate-200">{fmt(item.subtotal)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="space-y-2 text-sm ml-auto w-64">
                        <div className="flex justify-between text-slate-400">
                            <span>Subtotal</span>
                            <span>{fmt(transaction.subtotal)}</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                            <span>Diskon</span>
                            <span>- {fmt(transaction.discount_amount)}</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                            <span>Pajak</span>
                            <span>{fmt(transaction.tax_amount)}</span>
                        </div>
                        <div className="flex justify-between text-lg font-bold text-cyan-400 pt-3 border-t border-slate-800 mt-2">
                            <span>Total</span>
                            <span>{fmt(transaction.total_amount)}</span>
                        </div>
                        <div className="flex justify-between text-slate-400 pt-2">
                            <span>Dibayar</span>
                            <span>{fmt(transaction.paid_amount)}</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                            <span>Kembalian</span>
                            <span>{fmt(transaction.change_amount)}</span>
                        </div>
                    </div>
                </div>
            </div>
            <div className="mt-6 flex justify-center">
                <Link href={route('admin.transactions.index')} className="text-sm text-cyan-400 hover:text-cyan-300">
                    ← Kembali ke Riwayat Transaksi
                </Link>
            </div>
        </AdminLayout>
    );
}
