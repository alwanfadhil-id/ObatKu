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

    return (
        <AdminLayout header={isEdit ? 'Koreksi Data Obat' : 'Registrasi Obat Baru'}>
            <Head title={isEdit ? 'Edit Produk' : 'Tambah Produk'} />

            <div className="max-w-5xl mx-auto">
                <form onSubmit={submit} className="flex flex-col lg:flex-row gap-8">
                    
                    {/* Left: Main Info */}
                    <div className="flex-1 space-y-6">
                        <div className="bg-[#0f172a] border border-slate-800 rounded-[2rem] p-8 shadow-2xl relative overflow-hidden">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-1 h-6 bg-blue-500 rounded-full shadow-lg shadow-blue-500/50" />
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Identitas & Klasifikasi</h3>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Nama Lengkap Obat <span className="text-blue-500">*</span></label>
                                    <input 
                                        value={data.name} 
                                        onChange={e => setData('name', e.target.value)} 
                                        className={`w-full bg-[#0a0f1e] border ${errors.name ? 'border-rose-500' : 'border-slate-800'} focus:border-blue-500/50 rounded-xl px-4 py-4 text-sm font-bold text-white outline-none transition-all shadow-inner placeholder-slate-900`}
                                        placeholder="Contoh: Paracetamol 500mg Forte" 
                                    />
                                    {errors.name && <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mt-2">{errors.name}</p>}
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Kategori Klinis <span className="text-blue-500">*</span></label>
                                        <select 
                                            value={data.category_id} 
                                            onChange={e => setData('category_id', e.target.value)} 
                                            className="w-full bg-[#0a0f1e] border border-slate-800 focus:border-blue-500/50 rounded-xl px-4 py-4 text-sm font-bold text-white outline-none transition-all shadow-inner appearance-none"
                                        >
                                            <option value="">Pilih Kategori</option>
                                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Satuan Ukur <span className="text-blue-500">*</span></label>
                                        <select 
                                            value={data.unit_id} 
                                            onChange={e => setData('unit_id', e.target.value)} 
                                            className="w-full bg-[#0a0f1e] border border-slate-800 focus:border-blue-500/50 rounded-xl px-4 py-4 text-sm font-bold text-white outline-none transition-all shadow-inner appearance-none"
                                        >
                                            <option value="">Pilih Satuan</option>
                                            {units.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Kode Barcode / EAN <span className="text-blue-500">*</span></label>
                                        <input 
                                            value={data.barcode} 
                                            onChange={e => setData('barcode', e.target.value)} 
                                            className="w-full bg-[#0a0f1e] border border-slate-800 focus:border-blue-500/50 rounded-xl px-4 py-4 text-sm font-bold text-white outline-none transition-all shadow-inner uppercase font-mono tracking-widest"
                                            placeholder="SCAN BARCODE..." 
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">SKU Internal (Opsional)</label>
                                        <input 
                                            value={data.sku} 
                                            onChange={e => setData('sku', e.target.value)} 
                                            className="w-full bg-[#0a0f1e] border border-slate-800 focus:border-blue-500/50 rounded-xl px-4 py-4 text-sm font-bold text-white outline-none transition-all shadow-inner uppercase"
                                            placeholder="KODE-LOG-001" 
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Deskripsi Produk</label>
                                    <textarea 
                                        value={data.description} 
                                        onChange={e => setData('description', e.target.value)} 
                                        rows={4} 
                                        className="w-full bg-[#0a0f1e] border border-slate-800 focus:border-blue-500/50 rounded-xl px-4 py-4 text-sm font-bold text-white outline-none transition-all shadow-inner resize-none placeholder-slate-900" 
                                        placeholder="Keterangan dosis, kontraindikasi, atau cara penggunaan..." 
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="bg-[#0f172a] border border-slate-800 rounded-[2rem] p-8 shadow-2xl relative overflow-hidden">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-1 h-6 bg-emerald-500 rounded-full shadow-lg shadow-emerald-500/50" />
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Nilai Ekonomi & Harga</h3>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Harga Beli Dasar (Rp) <span className="text-emerald-500">*</span></label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-600 font-bold text-xs">Rp</div>
                                        <input 
                                            type="number" 
                                            value={data.purchase_price} 
                                            onChange={e => setData('purchase_price', e.target.value)} 
                                            className="w-full bg-[#0a0f1e] border border-slate-800 focus:border-emerald-500/50 rounded-xl pl-12 pr-4 py-4 text-sm font-black text-white outline-none transition-all shadow-inner"
                                            placeholder="0"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Harga Jual Publik (Rp) <span className="text-emerald-500">*</span></label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-600 font-bold text-xs">Rp</div>
                                        <input 
                                            type="number" 
                                            value={data.selling_price} 
                                            onChange={e => setData('selling_price', e.target.value)} 
                                            className="w-full bg-[#0a0f1e] border border-slate-800 focus:border-emerald-500/50 rounded-xl pl-12 pr-4 py-4 text-sm font-black text-white outline-none transition-all shadow-inner"
                                            placeholder="0"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Meta Info */}
                    <div className="lg:w-80 space-y-6">
                        <div className="bg-[#0f172a] border border-slate-800 rounded-[2rem] p-8 shadow-2xl relative overflow-hidden">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-1 h-6 bg-amber-500 rounded-full shadow-lg shadow-amber-500/50" />
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Logistik & Expiry</h3>
                            </div>

                            <div className="space-y-6">
                                {!isEdit && (
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Stok Awal</label>
                                        <input 
                                            type="number" 
                                            value={data.stock} 
                                            onChange={e => setData('stock', e.target.value)} 
                                            className="w-full bg-[#0a0f1e] border border-slate-800 focus:border-amber-500/50 rounded-xl px-4 py-4 text-sm font-black text-white outline-none transition-all shadow-inner"
                                        />
                                    </div>
                                )}
                                <div>
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Batas Stok Minimum</label>
                                    <input 
                                        type="number" 
                                        value={data.min_stock} 
                                        onChange={e => setData('min_stock', e.target.value)} 
                                        className="w-full bg-[#0a0f1e] border border-slate-800 focus:border-amber-500/50 rounded-xl px-4 py-4 text-sm font-black text-white outline-none transition-all shadow-inner"
                                    />
                                    <p className="text-[8px] font-bold text-slate-600 mt-2 uppercase tracking-widest leading-relaxed">Sistem akan memberi peringatan jika stok di bawah angka ini.</p>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Tanggal Kadaluarsa</label>
                                    <input 
                                        type="date" 
                                        value={data.expired_at} 
                                        onChange={e => setData('expired_at', e.target.value)} 
                                        onClick={(e) => e.target.showPicker()}
                                        className="w-full bg-[#0a0f1e] border border-slate-800 focus:border-blue-500/50 rounded-xl px-4 py-4 text-xs font-black text-white outline-none transition-all shadow-inner uppercase tracking-widest cursor-pointer"
                                    />
                                </div>

                                <div className="pt-4 border-t border-slate-800">
                                    <label className="flex items-center justify-between cursor-pointer group">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] group-hover:text-slate-200 transition-colors">Aktifkan Produk</span>
                                        <div className={`w-12 h-6 rounded-full transition-all duration-500 p-1 ${data.is_active ? 'bg-blue-600 shadow-lg shadow-blue-600/30' : 'bg-slate-800'}`}
                                             onClick={() => setData('is_active', !data.is_active)}>
                                            <div className={`w-4 h-4 bg-white rounded-full transition-all duration-500 shadow-md ${data.is_active ? 'translate-x-6' : 'translate-x-0'}`} />
                                        </div>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <button 
                                type="submit" 
                                disabled={processing}
                                className="w-full py-5 rounded-[1.5rem] font-black text-[11px] uppercase tracking-[0.4em] bg-blue-600 text-white hover:bg-blue-500 transition-all shadow-2xl shadow-blue-600/20 active:scale-[0.98] disabled:opacity-50"
                            >
                                {processing ? 'MEMPROSES...' : isEdit ? 'PERBARUI DATA' : 'REGISTRASI OBAT'}
                            </button>
                            <Link 
                                href={route('admin.products.index')} 
                                className="block w-full py-4 text-center rounded-[1.5rem] font-black text-[10px] uppercase tracking-[0.2em] text-slate-500 hover:text-slate-100 hover:bg-slate-800 transition-all"
                            >
                                Batalkan
                            </Link>
                        </div>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
