import AdminLayout from '@/Layouts/AdminLayout';
import { Head, useForm } from '@inertiajs/react';

export default function Restock({ product }) {
    const { data, setData, post, processing, errors } = useForm({
        quantity: '',
        purchase_price: product.purchase_price ?? '',
        notes: '',
        reference: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.stock.store', product.id));
    };

    const inp = (err) =>
        `w-full bg-slate-800 border ${err ? 'border-red-500' : 'border-slate-700'} rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors`;

    return (
        <AdminLayout header={`Restock: ${product.name}`}>
            <Head title={`Restock ${product.name}`} />
            <div className="max-w-lg">
                <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 mb-6 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-2xl">💊</div>
                    <div>
                        <p className="font-semibold text-slate-100">{product.name}</p>
                        <p className="text-sm text-slate-500">{product.category?.name} · {product.unit?.name}</p>
                    </div>
                    <div className="ml-auto text-right">
                        <p className="text-2xl font-bold text-amber-400">{product.stock}</p>
                        <p className="text-xs text-slate-500">stok saat ini</p>
                    </div>
                </div>
                <form onSubmit={submit} className="bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-5">
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Jumlah Masuk *</label>
                        <input type="number" min="1" value={data.quantity} onChange={e => setData('quantity', e.target.value)} className={inp(errors.quantity)} placeholder="Contoh: 100" />
                        {errors.quantity && <p className="text-xs text-red-400 mt-1">{errors.quantity}</p>}
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Harga Beli (Rp)</label>
                        <input type="number" min="0" value={data.purchase_price} onChange={e => setData('purchase_price', e.target.value)} className={inp(false)} />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">No. Referensi / Faktur</label>
                        <input value={data.reference} onChange={e => setData('reference', e.target.value)} className={inp(false)} placeholder="INV-SUPPLIER-001" />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Catatan</label>
                        <textarea value={data.notes} onChange={e => setData('notes', e.target.value)} rows={3} className={inp(false)} placeholder="Opsional..." />
                    </div>
                    <button type="submit" disabled={processing}
                        className="w-full py-3 rounded-xl font-semibold bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:opacity-90 disabled:opacity-50 transition-opacity">
                        {processing ? 'Menyimpan...' : '✓ Simpan Restock'}
                    </button>
                </form>
            </div>
        </AdminLayout>
    );
}
