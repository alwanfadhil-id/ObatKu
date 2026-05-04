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
        <AdminLayout header="Entri Stok Masuk">
            <Head title={`Restock ${product.name}`} />
            
            <div className="max-w-4xl mx-auto">
                <div className="flex flex-col lg:flex-row gap-8">
                    
                    {/* Product Context Card */}
                    <div className="lg:w-1/3">
                        <div className="bg-[#0f172a] border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl sticky top-8 overflow-hidden relative">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full -mr-16 -mt-16 blur-3xl" />
                            
                            <div className="w-16 h-16 rounded-3xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-3xl mb-6 shadow-inner text-blue-500">
                                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                            </div>

                            <h2 className="text-xl font-black text-white tracking-tight uppercase leading-tight mb-2">{product.name}</h2>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-8">{product.barcode}</p>

                            <div className="space-y-4 mb-8">
                                <div className="flex justify-between items-center py-3 border-b border-slate-800/50">
                                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Kategori</span>
                                    <span className="text-xs font-bold text-slate-300">{product.category?.name}</span>
                                </div>
                                <div className="flex justify-between items-center py-3 border-b border-slate-800/50">
                                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Satuan</span>
                                    <span className="text-xs font-bold text-slate-300">{product.unit?.name}</span>
                                </div>
                                <div className="flex justify-between items-center py-3">
                                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Stok Sekarang</span>
                                    <span className="text-xl font-black text-blue-400 tracking-tighter">{product.stock} <span className="text-[10px] text-slate-600">{product.unit?.name}</span></span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Form Card */}
                    <div className="lg:w-2/3">
                        <form onSubmit={submit} className="bg-[#0f172a] border border-slate-800 rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden">
                            <div className="flex items-center gap-3 mb-10">
                                <div className="w-1 h-6 bg-emerald-500 rounded-full shadow-lg shadow-emerald-500/50" />
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Formulir Mutasi Masuk</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                                <div className="col-span-1 md:col-span-2">
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Jumlah Barang Masuk <span className="text-emerald-500">*</span></label>
                                    <div className="relative">
                                        <input 
                                            type="number" 
                                            min="1" 
                                            value={data.quantity} 
                                            onChange={e => setData('quantity', e.target.value)} 
                                            className="w-full bg-[#0a0f1e] border border-slate-800 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 rounded-2xl py-6 text-4xl font-black text-white text-center outline-none transition-all placeholder-slate-900 shadow-inner" 
                                            placeholder="0"
                                            autoFocus 
                                        />
                                        {errors.quantity && <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mt-3 text-center">{errors.quantity}</p>}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Harga Beli Satuan (Opsional)</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-600 font-bold text-xs">Rp</div>
                                        <input 
                                            type="number" 
                                            min="0" 
                                            value={data.purchase_price} 
                                            onChange={e => setData('purchase_price', e.target.value)} 
                                            className="w-full bg-[#0a0f1e] border border-slate-800 focus:border-blue-500/50 rounded-xl pl-12 pr-4 py-3.5 text-sm font-bold text-white outline-none transition-all shadow-inner"
                                            placeholder="Kosongkan jika tetap"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">No. Referensi / Invoice</label>
                                    <input 
                                        value={data.reference} 
                                        onChange={e => setData('reference', e.target.value)} 
                                        className="w-full bg-[#0a0f1e] border border-slate-800 focus:border-blue-500/50 rounded-xl px-4 py-3.5 text-sm font-bold text-white outline-none transition-all shadow-inner uppercase placeholder-slate-800" 
                                        placeholder="Contoh: INV/2024/001" 
                                    />
                                </div>

                                <div className="col-span-1 md:col-span-2">
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Catatan Tambahan</label>
                                    <textarea 
                                        value={data.notes} 
                                        onChange={e => setData('notes', e.target.value)} 
                                        rows={3} 
                                        className="w-full bg-[#0a0f1e] border border-slate-800 focus:border-blue-500/50 rounded-xl px-4 py-4 text-sm font-bold text-white outline-none transition-all shadow-inner resize-none placeholder-slate-900" 
                                        placeholder="Masukkan keterangan sumber obat atau alasan restock..." 
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <button 
                                    type="button"
                                    onClick={() => window.history.back()}
                                    className="flex-1 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] bg-slate-800 text-slate-400 hover:bg-slate-700 transition-all border border-slate-700"
                                >
                                    Batal
                                </button>
                                <button 
                                    type="submit" 
                                    disabled={processing}
                                    className="flex-[2] py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] bg-emerald-600 text-white hover:bg-emerald-500 transition-all shadow-2xl shadow-emerald-600/20 disabled:opacity-50"
                                >
                                    {processing ? 'MEMPROSES...' : 'SIMPAN MUTASI STOK'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
