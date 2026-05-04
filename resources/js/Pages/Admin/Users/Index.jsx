import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import Modal from '@/Components/Modal';

export default function UsersIndex({ users }) {
    const [confirmingDeletion, setConfirmingDeletion] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    const openDeleteModal = (user) => {
        setSelectedUser(user);
        setConfirmingDeletion(true);
    };

    const closeModal = () => {
        setConfirmingDeletion(false);
        setSelectedUser(null);
    };

    const destroy = () => {
        router.delete(route('admin.users.destroy', selectedUser.id), {
            onSuccess: () => closeModal(),
        });
    };

    return (
        <AdminLayout header="Otoritas Pengguna & Keamanan">
            <Head title="Pengguna" />

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
                <div>
                    <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-2">Manajemen Personel</h2>
                    <p className="text-sm font-black text-slate-300 uppercase tracking-tight">Daftar Akun & Hak Akses Sistem</p>
                </div>
                <Link
                    href={route('admin.users.create')}
                    className="w-full md:w-auto px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] bg-blue-600 text-white hover:bg-blue-500 transition-all shadow-lg shadow-blue-600/20 active:scale-95 flex items-center justify-center gap-3"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
                    Registrasi Personel
                </Link>
            </div>

            <div className="bg-[#0f172a] border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-slate-900/50 border-b border-slate-800">
                                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-left">Identitas Personel</th>
                                <th className="px-4 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-left">Email Resmi</th>
                                <th className="px-4 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-center">Level Otoritas</th>
                                <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Opsi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            {users.data.length === 0 && (
                                <tr><td colSpan={4} className="text-center py-24 text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Belum ada personel terdaftar</td></tr>
                            )}
                            {users.data.map(u => (
                                <tr key={u.id} className="group hover:bg-blue-600/5 transition-all duration-300">
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center text-[10px] font-black text-slate-500 group-hover:bg-blue-600 group-hover:text-white transition-all capitalize">
                                                {u.name.charAt(0)}
                                            </div>
                                            <p className="font-black text-slate-200 tracking-tight uppercase group-hover:text-blue-400 transition-colors">{u.name}</p>
                                        </div>
                                    </td>
                                    <td className="px-4 py-5">
                                        <p className="text-xs font-bold text-slate-500 tracking-widest">{u.email}</p>
                                    </td>
                                    <td className="px-4 py-5 text-center">
                                        <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-[9px] font-black tracking-widest transition-all ${u.role === 'admin' ? 'bg-violet-500/10 border-violet-500/20 text-violet-400' : 'bg-slate-800 border-slate-700 text-slate-500'}`}>
                                            <div className={`w-1.5 h-1.5 rounded-full ${u.role === 'admin' ? 'bg-violet-500 animate-pulse' : 'bg-slate-600'}`} />
                                            {u.role.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex items-center justify-end gap-3">
                                            <Link 
                                                href={route('admin.users.edit', u.id)} 
                                                className="w-10 h-10 rounded-xl bg-slate-800 text-slate-400 hover:bg-blue-600 hover:text-white transition-all border border-slate-700 flex items-center justify-center"
                                                title="Edit Personel"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                            </Link>
                                            <button 
                                                onClick={() => openDeleteModal(u)} 
                                                className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white border border-rose-500/20 transition-all flex items-center justify-center"
                                                title="Hapus Personel"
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
            {users.links?.length > 3 && (
                <div className="flex justify-between items-center mt-10 px-8">
                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Menampilkan {users.from}-{users.to} dari {users.total} personel</p>
                    <div className="flex gap-2">
                        {users.links.map((link, i) => (
                            <Link key={i} href={link.url ?? '#'}
                                className={`px-4 py-2 rounded-xl text-[10px] font-black transition-all border uppercase tracking-widest ${link.active ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/20' : 'bg-slate-900 border-slate-800 text-slate-500 hover:bg-slate-800 hover:text-slate-300'} ${!link.url ? 'opacity-20 pointer-events-none' : ''}`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* --- MODAL CONFIRMATION: DELETE --- */}
            <Modal show={confirmingDeletion} onClose={closeModal} maxWidth="md">
                <div className="bg-[#0f172a] border border-slate-800 p-10 text-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-rose-600" />
                    <div className="w-20 h-20 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-rose-500/20">
                        <svg className="w-10 h-10 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </div>
                    <h3 className="text-xl font-black text-white uppercase tracking-tight mb-2">Terminasi Akses</h3>
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest leading-relaxed mb-8 px-4">
                        Anda yakin ingin menghapus akun <span className="text-rose-500">"{selectedUser?.name}"</span>? 
                        Seluruh hak akses personel ini akan dicabut secara permanen.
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
