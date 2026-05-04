import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import Modal from '@/Components/Modal';

export default function CategoryIndex({ categories }) {
    const [confirmingDeletion, setConfirmingDeletion] = useState(false);
    const [warningModal, setWarningModal] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);

    const openDeleteModal = (category) => {
        setSelectedCategory(category);
        if (category.products_count > 0) {
            setWarningModal(true);
        } else {
            setConfirmingDeletion(true);
        }
    };

    const closeModal = () => {
        setConfirmingDeletion(false);
        setWarningModal(false);
        setSelectedCategory(null);
    };

    const destroy = () => {
        router.delete(route('admin.categories.destroy', selectedCategory.id), {
            onSuccess: () => closeModal(),
        });
    };

    return (
        <AdminLayout header="Parameter Klasifikasi Obat">
            <Head title="Kategori" />

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
                <div>
                    <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-2">Manajemen Direktori</h2>
                    <p className="text-sm font-black text-slate-300 uppercase tracking-tight">Katalog Klasifikasi & Golongan Obat</p>
                </div>
                <Link
                    href={route('admin.categories.create')}
                    className="w-full md:w-auto px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] bg-blue-600 text-white hover:bg-blue-500 transition-all shadow-lg shadow-blue-600/20 active:scale-95 flex items-center justify-center gap-3"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
                    Registrasi Kategori
                </Link>
            </div>

            <div className="bg-[#0f172a] border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-slate-900/50 border-b border-slate-800">
                                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-left">Identitas Kategori</th>
                                <th className="px-4 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-left">Deskripsi / Catatan</th>
                                <th className="px-4 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-center">Populasi Produk</th>
                                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Otoritas</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            {categories.data.length === 0 && (
                                <tr><td colSpan={4} className="text-center py-24 text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Belum ada klasifikasi terdaftar</td></tr>
                            )}
                            {categories.data.map(c => (
                                <tr key={c.id} className="group hover:bg-blue-600/5 transition-all duration-300">
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center text-[10px] font-black text-slate-500 group-hover:bg-blue-600 group-hover:text-white transition-all">
                                                {c.name.charAt(0).toUpperCase()}
                                            </div>
                                            <p className="font-black text-slate-200 tracking-tight uppercase group-hover:text-blue-400 transition-colors">{c.name}</p>
                                        </div>
                                    </td>
                                    <td className="px-4 py-5">
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest line-clamp-1">{c.description || 'Tanpa Keterangan'}</p>
                                    </td>
                                    <td className="px-4 py-5 text-center">
                                        <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-[9px] font-black tracking-widest transition-all ${c.products_count > 0 ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' : 'bg-slate-800 border-slate-700 text-slate-500'}`}>
                                            <div className={`w-1.5 h-1.5 rounded-full ${c.products_count > 0 ? 'bg-blue-500 animate-pulse' : 'bg-slate-600'}`} />
                                            {c.products_count} ITEM
                                        </span>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex items-center justify-end gap-3">
                                            <Link 
                                                href={route('admin.categories.edit', c.id)} 
                                                className="w-10 h-10 rounded-xl bg-slate-800 text-slate-400 hover:bg-blue-600 hover:text-white transition-all border border-slate-700 flex items-center justify-center"
                                                title="Edit Kategori"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                            </Link>
                                            <button 
                                                onClick={() => openDeleteModal(c)} 
                                                className={`w-10 h-10 rounded-xl transition-all border flex items-center justify-center ${c.products_count > 0 ? 'bg-slate-800/50 text-slate-700 border-slate-800 cursor-not-allowed' : 'bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white border-rose-500/20'}`}
                                                title={c.products_count > 0 ? 'Hanya bisa dihapus jika item kosong' : 'Hapus Kategori'}
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Pagination — Clinical Style */}
            {categories.links?.length > 3 && (
                <div className="flex justify-between items-center mt-10 px-8">
                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Menampilkan {categories.from}-{categories.to} dari {categories.total} kategori</p>
                    <div className="flex gap-2">
                        {categories.links.map((link, i) => (
                            <Link key={i} href={link.url ?? '#'}
                                className={`px-4 py-2 rounded-xl text-[10px] font-black transition-all border uppercase tracking-widest ${link.active ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/20' : 'bg-slate-900 border-slate-800 text-slate-500 hover:bg-slate-800 hover:text-slate-300'} ${!link.url ? 'opacity-20 pointer-events-none' : ''}`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* --- MODAL WARNING: CATEGORY NOT EMPTY --- */}
            <Modal show={warningModal} onClose={closeModal} maxWidth="md">
                <div className="bg-[#0f172a] border border-slate-800 p-10 text-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-amber-500" />
                    <div className="w-20 h-20 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-amber-500/20">
                        <svg className="w-10 h-10 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    </div>
                    <h3 className="text-xl font-black text-white uppercase tracking-tight mb-2">Akses Ditolak</h3>
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest leading-relaxed mb-8">
                        Kategori <span className="text-amber-500">"{selectedCategory?.name}"</span> masih menaungi <span className="text-white">{selectedCategory?.products_count} produk</span>. 
                        Kosongkan kategori terlebih dahulu untuk melanjutkan penghapusan.
                    </p>
                    <button 
                        onClick={closeModal}
                        className="w-full py-4 rounded-2xl bg-slate-800 text-slate-300 font-black text-[10px] uppercase tracking-[0.3em] hover:bg-slate-700 transition-all border border-slate-700"
                    >
                        Dimengerti
                    </button>
                </div>
            </Modal>

            {/* --- MODAL CONFIRMATION: DELETE --- */}
            <Modal show={confirmingDeletion} onClose={closeModal} maxWidth="md">
                <div className="bg-[#0f172a] border border-slate-800 p-10 text-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-rose-600" />
                    <div className="w-20 h-20 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-rose-500/20">
                        <svg className="w-10 h-10 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </div>
                    <h3 className="text-xl font-black text-white uppercase tracking-tight mb-2">Konfirmasi Hapus</h3>
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest leading-relaxed mb-8 px-4">
                        Anda yakin ingin melenyapkan kategori <span className="text-rose-500">"{selectedCategory?.name}"</span>? 
                        Data yang dihapus tidak dapat dipulihkan kembali.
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
                            Ya, Hapus
                        </button>
                    </div>
                </div>
            </Modal>
        </AdminLayout>
    );
}
