import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function ProductForm({ product, categories, units }) {
    const isEdit = !!product;
    const { data, setData, post, put, processing, errors } = useForm({
        category_id:    product?.category_id ?? '',
        unit_id:        product?.unit_id ?? '',
        barcode:        product?.barcode ?? '',
        sku:            product?.sku ?? '',
        name:           product?.name ?? '',
        description:    product?.description ?? '',
        stock:          product?.stock ?? 0,
        min_stock:      product?.min_stock ?? 5,
        purchase_price: product?.purchase_price ?? '',
        selling_price:  product?.selling_price ?? '',
        expired_at:     product?.expired_at ?? '',
        is_active:      product?.is_active ?? true,
    });

    const submit = (e) => {
        e.preventDefault();
        isEdit
            ? put(route('admin.products.update', product.id))
            : post(route('admin.products.store'));
    };

    const Field = ({ label, error, children }) => (
        <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">{label}</label>
            {children}
            {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
        </div>
    );

    const inputCls = (err) =>
        `w-full bg-slate-800 border ${err ? 'border-red-500' : 'border-slate-700'} rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors`;

    return (
        <AdminLayout header={isEdit ? 'Edit Produk' : 'Tambah Produk'}>
            <Head title={isEdit ? 'Edit Produk' : 'Tambah Produk'} />

            <div className="max-w-2xl">
                <form onSubmit={submit} className="space-y-6">
                    <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-5">
                        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Informasi Dasar</h3>

                        <Field label="Nama Produk *" error={errors.name}>
                            <input value={data.name} onChange={e => setData('name', e.target.value)} className={inputCls(errors.name)} placeholder="Contoh: Paracetamol 500mg" />
                        </Field>

                        <div className="grid grid-cols-2 gap-4">
                            <Field label="Kategori *" error={errors.category_id}>
                                <select value={data.category_id} onChange={e => setData('category_id', e.target.value)} className={inputCls(errors.category_id)}>
                                    <option value="">Pilih Kategori</option>
                                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </Field>
                            <Field label="Satuan *" error={errors.unit_id}>
                                <select value={data.unit_id} onChange={e => setData('unit_id', e.target.value)} className={inputCls(errors.unit_id)}>
                                    <option value="">Pilih Satuan</option>
                                    {units.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                                </select>
                            </Field>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <Field label="Barcode *" error={errors.barcode}>
                                <input value={data.barcode} onChange={e => setData('barcode', e.target.value)} className={inputCls(errors.barcode)} placeholder="Scan atau ketik barcode" />
                            </Field>
                            <Field label="SKU" error={errors.sku}>
                                <input value={data.sku} onChange={e => setData('sku', e.target.value)} className={inputCls(errors.sku)} placeholder="Opsional" />
                            </Field>
                        </div>

                        <Field label="Deskripsi" error={errors.description}>
                            <textarea value={data.description} onChange={e => setData('description', e.target.value)} rows={3} className={inputCls(errors.description)} placeholder="Keterangan tambahan..." />
                        </Field>
                    </div>

                    <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-5">
                        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Harga & Stok</h3>

                        <div className="grid grid-cols-2 gap-4">
                            <Field label="Harga Beli (Rp) *" error={errors.purchase_price}>
                                <input type="number" min="0" value={data.purchase_price} onChange={e => setData('purchase_price', e.target.value)} className={inputCls(errors.purchase_price)} placeholder="0" />
                            </Field>
                            <Field label="Harga Jual (Rp) *" error={errors.selling_price}>
                                <input type="number" min="0" value={data.selling_price} onChange={e => setData('selling_price', e.target.value)} className={inputCls(errors.selling_price)} placeholder="0" />
                            </Field>
                        </div>

                        {!isEdit && (
                            <div className="grid grid-cols-2 gap-4">
                                <Field label="Stok Awal *" error={errors.stock}>
                                    <input type="number" min="0" value={data.stock} onChange={e => setData('stock', e.target.value)} className={inputCls(errors.stock)} />
                                </Field>
                                <Field label="Stok Minimum (Alert)" error={errors.min_stock}>
                                    <input type="number" min="0" value={data.min_stock} onChange={e => setData('min_stock', e.target.value)} className={inputCls(errors.min_stock)} />
                                </Field>
                            </div>
                        )}

                        <Field label="Tanggal Kadaluarsa" error={errors.expired_at}>
                            <input type="date" value={data.expired_at} onChange={e => setData('expired_at', e.target.value)} className={inputCls(errors.expired_at)} />
                        </Field>

                        <label className="flex items-center gap-3 cursor-pointer">
                            <div className={`w-10 h-6 rounded-full transition-colors ${data.is_active ? 'bg-cyan-500' : 'bg-slate-700'} relative`}
                                 onClick={() => setData('is_active', !data.is_active)}>
                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${data.is_active ? 'translate-x-5' : 'translate-x-1'}`} />
                            </div>
                            <span className="text-sm text-slate-300">Produk Aktif</span>
                        </label>
                    </div>

                    <div className="flex items-center gap-4">
                        <button type="submit" disabled={processing}
                            className="px-8 py-3 rounded-xl font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:opacity-90 disabled:opacity-50 transition-opacity">
                            {processing ? 'Menyimpan...' : isEdit ? 'Perbarui Produk' : 'Simpan Produk'}
                        </button>
                        <Link href={route('admin.products.index')} className="text-sm text-slate-500 hover:text-slate-300 transition-colors">Batal</Link>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
