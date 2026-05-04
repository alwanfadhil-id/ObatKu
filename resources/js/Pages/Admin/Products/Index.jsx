import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import Modal from '@/Components/Modal';

export default function ProductsIndex({ products, categories, filters }) {
    const [search, setSearch] = useState(filters?.search ?? '');
    const [confirmingDeletion, setConfirmingDeletion] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);

    const applyFilter = (extra = {}) => {
        router.get(route('admin.products.index'), { ...filters, search, ...extra }, { preserveState: true, replace: true });
    };

    const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

    const openDeleteModal = (product) => {
        setSelectedProduct(product);
        setConfirmingDeletion(true);
    };

    const closeModal = () => {
        setConfirmingDeletion(false);
        setSelectedProduct(null);
    };

    const destroy = () => {
        router.delete(route('admin.products.destroy', selectedProduct.id), {
            onSuccess: () => closeModal(),
        });
    };

    return (
        <AdminLayout header="Inventaris Obat">
            <Head title="Inventaris Obat" />

            {/* Header / Stats Mini */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total SKU</p>
                    <p className="text-2xl font-black text-white">{products.total}</p>
                </div>
                <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl">
                    <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-1">Stok Menipis</p>
                    <p className="text-2xl font-black text-white">{products.data.filter(p => p.stock <= p.min_stock).length}</p>
                </div>
                <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl col-span-2 flex items-center justify-between">
                    <div>
                        <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1">Status Sistem</p>
                        <p className="text-sm font-bold text-slate-300">Inventaris Terhubung (Real-time)</p>
                    </div>
                    <Link
                        href={route('admin.products.create')}
                        className="px-4 py-2 rounded-xl text-xs font-black bg-blue-600 text-white hover:bg-blue-500 transition-all uppercase tracking-widest shadow-lg shadow-blue-600/20"
                    >
                        + Registrasi Obat
                    </Link>
                </div>
            </div>

            {/* Toolbar */}
            <div className="flex flex-col lg:flex-row gap-4 mb-6 items-center">
                <div className="flex-1 w-full relative group">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-blue-500 transition-colors">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    </div>
                    <input
                        type="text"
                        placeholder="Cari Berdasarkan Nama Obat atau Kode Barcode..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && applyFilter()}
                        className="w-full bg-slate-900 border border-slate-800 focus:border-blue-500/50 rounded-xl pl-12 pr-4 py-3 text-sm text-slate-200 placeholder-slate-600 outline-none transition-all shadow-inner"
                    />
                </div>

                <div className="flex gap-3 w-full lg:w-auto">
                    <select
                        onChange={e => applyFilter({ category_id: e.target.value })}
                        defaultValue={filters?.category_id ?? ''}
                        className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs font-bold text-slate-400 focus:border-blue-500 outline-none uppercase tracking-widest"
                    >
                        <option value="">Semua Kategori</option>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    
                    <button
                        onClick={() => applyFilter({ low_stock: filters?.low_stock ? 0 : 1 })}
                        className={`px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border transition-all whitespace-nowrap
                            ${filters?.low_stock 
                                ? 'bg-amber-500/10 border-amber-500/50 text-amber-500 shadow-lg shadow-amber-500/10' 
                                : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'}`}
                    >
                        Low Stock Only
                    </button>
                </div>
            </div>

            {/* Clinical Table */}
            <div className="rounded-[2rem] border border-slate-800 overflow-hidden bg-[#0f172a] shadow-2xl">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-900/80 border-b border-slate-800">
                            <th className="px-6 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Data Obat</th>
                            <th className="px-4 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Identifikasi</th>
                            <th className="px-4 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Kategori</th>
                            <th className="px-4 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Nilai Jual</th>
                            <th className="px-4 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-center">Persediaan</th>
                            <th className="px-4 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Masa Berlaku</th>
                            <th className="px-6 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Opsi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                        {products.data.length === 0 && (
                            <tr><td colSpan={7} className="text-center py-20 text-slate-700 font-black uppercase tracking-widest text-xs opacity-50">Database Kosong</td></tr>
                        )}
                        {products.data.map(p => {
                            const isLow = p.stock <= p.min_stock;
                            const isExp = p.expired_at && new Date(p.expired_at) < new Date();
                            return (
                                <tr key={p.id} className="group hover:bg-blue-600/5 transition-all duration-300">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center border border-slate-700 text-slate-400 group-hover:border-blue-500/50 group-hover:text-blue-400 transition-all">
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                                            </div>
                                            <div>
                                                <p className="font-black text-slate-200 tracking-tight text-sm uppercase group-hover:text-blue-400 transition-colors">{p.name}</p>
                                                <p className="text-[10px] font-bold text-slate-500 tracking-widest uppercase">{p.unit?.name}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 font-mono text-[10px] font-black text-slate-500">{p.barcode}</td>
                                    <td className="px-4 py-4">
                                        <span className="px-2 py-1 rounded-md bg-slate-800/50 text-[9px] font-black text-slate-400 border border-slate-700 uppercase tracking-widest group-hover:border-slate-600 group-hover:text-slate-300 transition-all">{p.category?.name}</span>
                                    </td>
                                    <td className="px-4 py-4 text-right font-black text-slate-200 text-sm">{fmt(p.selling_price)}</td>
                                    <td className="px-4 py-4 text-center">
                                        <div className="inline-flex flex-col items-center">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black tracking-widest ${isLow ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20 shadow-lg shadow-amber-500/5' : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 shadow-lg shadow-emerald-500/5'}`}>
                                                {p.stock} UNIT
                                            </span>
                                            {isLow && <span className="text-[8px] font-black text-amber-600 uppercase mt-1">Stok Kritis</span>}
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 text-[10px] font-black tracking-widest">
                                        {p.expired_at ? (
                                            <span className={isExp ? 'text-rose-500 flex items-center gap-1' : 'text-slate-400'}>
                                                {isExp && <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />}
                                                {new Date(p.expired_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' }).toUpperCase()}
                                            </span>
                                        ) : <span className="text-slate-700 opacity-30">—</span>}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-end gap-1">
                                            <Link href={route('admin.stock.create', p.id)} title="Input Stok" className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white transition-all border border-emerald-500/20">
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                                            </Link>
                                            <Link href={route('admin.products.edit', p.id)} title="Edit Data" className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:bg-blue-600 hover:text-white transition-all border border-slate-700 hover:border-blue-500">
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                            </Link>
                                            <button onClick={() => openDeleteModal(p)} title="Arsipkan" className="p-2 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-all border border-rose-500/20">
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Pagination Clinical Style */}
            {products.links?.length > 3 && (
                <div className="flex justify-between items-center mt-8 px-6">
                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Menampilkan {products.from}-{products.to} dari {products.total} entri</p>
                    <div className="flex gap-2">
                        {products.links.map((link, i) => (
                            <Link
                                key={i}
                                href={link.url ?? '#'}
                                className={`px-4 py-2 rounded-xl text-[10px] font-black transition-all border uppercase tracking-widest ${link.active ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/20' : 'bg-slate-900 border-slate-800 text-slate-500 hover:bg-slate-800 hover:text-slate-300'} ${!link.url ? 'opacity-20 pointer-events-none' : ''}`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* --- MODAL CONFIRMATION: ARCHIVE PRODUCT --- */}
            <Modal show={confirmingDeletion} onClose={closeModal} maxWidth="md">
                <div className="bg-[#0f172a] border border-slate-800 p-10 text-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-rose-600" />
                    <div className="w-20 h-20 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-rose-500/20">
                        <svg className="w-10 h-10 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </div>
                    <h3 className="text-xl font-black text-white uppercase tracking-tight mb-2">Arsip Produk</h3>
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest leading-relaxed mb-8 px-4">
                        Anda yakin ingin mengarsipkan produk <span className="text-rose-500">"{selectedProduct?.name}"</span>? 
                        Produk ini tidak akan muncul lagi di modul Kasir/POS.
                    </p>
                    <div className="flex gap-4">
                        <button 
                            onClick={closeModal}
                            className="flex-1 py-4 rounded-2xl bg-slate-800 text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] hover:bg-slate-700 transition-all border border-slate-700"
                        >
                            Batal
                        </button>
                        <button 
                            onClick={destroy}
                            className="flex-1 py-4 rounded-2xl bg-rose-600 text-white font-black text-[10px] uppercase tracking-[0.3em] hover:bg-rose-500 transition-all shadow-lg shadow-rose-600/20 active:scale-95"
                        >
                            Ya, Arsipkan
                        </button>
                    </div>
                </div>
            </Modal>
        </AdminLayout>
    );
}
