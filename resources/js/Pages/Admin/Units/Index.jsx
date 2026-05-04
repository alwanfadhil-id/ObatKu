import AdminLayout from '@/Layouts/AdminLayout';
import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import Modal from '@/Components/Modal';

export default function UnitIndex({ units }) {
    const [confirmingDeletion, setConfirmingDeletion] = useState(false);
    const [warningModal, setWarningModal] = useState(false);
    const [selectedUnit, setSelectedUnit] = useState(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
    });

    const openDeleteModal = (unit) => {
        setSelectedUnit(unit);
        if (unit.products_count > 0) {
            setWarningModal(true);
        } else {
            setConfirmingDeletion(true);
        }
    };

    const closeModal = () => {
        setConfirmingDeletion(false);
        setWarningModal(false);
        setSelectedUnit(null);
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.units.store'), {
            onSuccess: () => reset(),
        });
    };

    const destroy = () => {
        router.delete(route('admin.units.destroy', selectedUnit.id), {
            onSuccess: () => closeModal(),
        });
    };

    const inp = (err) =>
        `w-full bg-slate-800 border ${err ? 'border-red-500' : 'border-slate-700'} rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors`;

    return (
        <AdminLayout header="Parameter Satuan Ukur">
            <Head title="Satuan" />

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Form Tambah Satuan */}
                <div className="w-full lg:w-80">
                    <form onSubmit={submit} className="bg-[#0f172a] border border-slate-800 rounded-[2rem] p-8 shadow-2xl sticky top-28 overflow-hidden relative">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600/5 rounded-full -mr-12 -mt-12 blur-2xl" />
                        
                        <div className="flex items-center gap-2 mb-6">
                            <div className="w-1 h-5 bg-blue-500 rounded-full" />
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Registrasi Satuan</h3>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Label Satuan <span className="text-blue-500">*</span></label>
                                <input 
                                    value={data.name} 
                                    onChange={e => setData('name', e.target.value)} 
                                    className={`w-full bg-[#0a0f1e] border ${errors.name ? 'border-rose-500' : 'border-slate-800'} focus:border-blue-500/50 rounded-xl px-4 py-3.5 text-sm font-bold text-white outline-none transition-all shadow-inner uppercase placeholder-slate-900`}
                                    placeholder="CONTOH: TABLET" 
                                    autoFocus
                                />
                                {errors.name && <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mt-2">{errors.name}</p>}
                            </div>

                            <button 
                                type="submit" 
                                disabled={processing}
                                className="w-full py-4 rounded-xl font-black text-[10px] uppercase tracking-[0.3em] bg-blue-600 text-white hover:bg-blue-500 transition-all shadow-lg shadow-blue-600/20 active:scale-[0.98] disabled:opacity-50"
                            >
                                {processing ? 'MEMPROSES...' : 'SIMPAN SATUAN'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Ledger Satuan */}
                <div className="flex-1">
                    <div className="bg-[#0f172a] border border-slate-800 rounded-[2rem] overflow-hidden shadow-2xl">
                        <div className="px-8 py-6 border-b border-slate-800/50 flex items-center justify-between bg-[#1e293b]/20">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Ledger Satuan Terdaftar</h3>
                            <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">{units.data.length} SATUAN</span>
                        </div>
                        
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] border-b border-slate-800/50">
                                        <th className="text-left px-8 py-5">Identitas Satuan</th>
                                        <th className="text-center px-4 py-5">Populasi Produk</th>
                                        <th className="text-right px-8 py-5">Otoritas</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/50">
                                    {units.data.length === 0 && (
                                        <tr><td colSpan={3} className="text-center py-20 text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Belum ada parameter satuan</td></tr>
                                    )}
                                    {units.data.map(u => (
                                        <tr key={u.id} className="group hover:bg-[#1e293b]/30 transition-all duration-300">
                                            <td className="px-8 py-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-[10px] font-black text-slate-400 group-hover:bg-blue-600/10 group-hover:text-blue-400 transition-colors">
                                                        {u.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <span className="text-sm font-black text-slate-200 uppercase tracking-tight">{u.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-5 text-center">
                                                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0a0f1e] border border-slate-800 text-[10px] font-black text-slate-400">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                                                    {u.products_count} ITEM
                                                </span>
                                            </td>
                                            <td className="px-8 py-5">
                                                <div className="flex items-center justify-end">
                                                    <button 
                                                        onClick={() => openDeleteModal(u)} 
                                                        className={`w-10 h-10 rounded-xl transition-all border flex items-center justify-center ${u.products_count > 0 ? 'bg-slate-800/50 text-slate-700 border-slate-800 cursor-not-allowed' : 'bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white border-rose-500/20'}`}
                                                        title={u.products_count > 0 ? 'Hanya bisa dihapus jika item kosong' : 'Hapus Satuan'}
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
                </div>
            </div>

            {/* --- MODAL WARNING: UNIT NOT EMPTY --- */}
            <Modal show={warningModal} onClose={closeModal} maxWidth="md">
                <div className="bg-[#0f172a] border border-slate-800 p-10 text-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-amber-500" />
                    <div className="w-20 h-20 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-amber-500/20">
                        <svg className="w-10 h-10 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    </div>
                    <h3 className="text-xl font-black text-white uppercase tracking-tight mb-2">Restriksi Satuan</h3>
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest leading-relaxed mb-8">
                        Satuan <span className="text-amber-500">"{selectedUnit?.name}"</span> masih digunakan oleh <span className="text-white">{selectedUnit?.products_count} produk</span>. 
                        Ubah satuan produk tersebut terlebih dahulu sebelum menghapus parameter ini.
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
                    <h3 className="text-xl font-black text-white uppercase tracking-tight mb-2">Hapus Parameter</h3>
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest leading-relaxed mb-8 px-4">
                        Anda yakin ingin menghapus satuan <span className="text-rose-500">"{selectedUnit?.name}"</span>? 
                        Seluruh data terkait parameter ini akan dilenyapkan secara permanen.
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
