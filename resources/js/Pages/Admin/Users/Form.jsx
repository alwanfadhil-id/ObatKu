import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function UserForm({ user }) {
    const isEdit = !!user;
    const { data, setData, post, put, processing, errors } = useForm({
        name: user?.name ?? '',
        email: user?.email ?? '',
        role: user?.role ?? 'cashier',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        isEdit
            ? put(route('admin.users.update', user.id))
            : post(route('admin.users.store'));
    };

    return (
        <AdminLayout header={isEdit ? 'Koreksi Data Staff' : 'Registrasi Staff Baru'}>
            <Head title={isEdit ? 'Edit User' : 'Tambah User'} />
            
            <div className="max-w-3xl mx-auto">
                <form onSubmit={submit} className="bg-[#0f172a] border border-slate-800 rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full -mr-16 -mt-16 blur-3xl" />
                    
                    <div className="flex items-center gap-3 mb-10">
                        <div className="w-1 h-6 bg-blue-500 rounded-full shadow-lg shadow-blue-500/50" />
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Profil Keanggotaan</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                        <div className="col-span-1 md:col-span-2">
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Nama Lengkap Staff <span className="text-blue-500">*</span></label>
                            <input 
                                value={data.name} 
                                onChange={e => setData('name', e.target.value)} 
                                className={`w-full bg-[#0a0f1e] border ${errors.name ? 'border-rose-500' : 'border-slate-800'} focus:border-blue-500/50 rounded-xl px-4 py-4 text-sm font-bold text-white outline-none transition-all shadow-inner placeholder-slate-900`}
                                placeholder="CONTOH: ALWAN FADHIL" 
                            />
                            {errors.name && <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mt-2">{errors.name}</p>}
                        </div>

                        <div>
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Alamat Email <span className="text-blue-500">*</span></label>
                            <input 
                                type="email" 
                                value={data.email} 
                                onChange={e => setData('email', e.target.value)} 
                                className={`w-full bg-[#0a0f1e] border ${errors.email ? 'border-rose-500' : 'border-slate-800'} focus:border-blue-500/50 rounded-xl px-4 py-4 text-sm font-bold text-white outline-none transition-all shadow-inner placeholder-slate-900`}
                                placeholder="staff@obatku.id" 
                            />
                            {errors.email && <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mt-2">{errors.email}</p>}
                        </div>

                        <div>
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Otoritas / Role <span className="text-blue-500">*</span></label>
                            <select 
                                value={data.role} 
                                onChange={e => setData('role', e.target.value)} 
                                className="w-full bg-[#0a0f1e] border border-slate-800 focus:border-blue-500/50 rounded-xl px-4 py-4 text-sm font-bold text-white outline-none transition-all shadow-inner appearance-none uppercase tracking-widest"
                            >
                                <option value="cashier">CASHIER (KASIR)</option>
                                <option value="admin">ADMINISTRATOR</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">{isEdit ? 'Password Baru (Opsional)' : 'Password *'}</label>
                            <input 
                                type="password" 
                                value={data.password} 
                                onChange={e => setData('password', e.target.value)} 
                                className={`w-full bg-[#0a0f1e] border ${errors.password ? 'border-rose-500' : 'border-slate-800'} focus:border-blue-500/50 rounded-xl px-4 py-4 text-sm font-bold text-white outline-none transition-all shadow-inner`}
                            />
                            {errors.password && <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mt-2">{errors.password}</p>}
                        </div>

                        <div>
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Konfirmasi Password</label>
                            <input 
                                type="password" 
                                value={data.password_confirmation} 
                                onChange={e => setData('password_confirmation', e.target.value)} 
                                className="w-full bg-[#0a0f1e] border border-slate-800 focus:border-blue-500/50 rounded-xl px-4 py-4 text-sm font-bold text-white outline-none transition-all shadow-inner"
                            />
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <Link 
                            href={route('admin.users.index')} 
                            className="flex-1 py-5 rounded-2xl text-center font-black text-[10px] uppercase tracking-[0.3em] text-slate-500 hover:text-slate-100 hover:bg-slate-800 transition-all border border-slate-800"
                        >
                            Batal
                        </Link>
                        <button 
                            type="submit" 
                            disabled={processing}
                            className="flex-[2] py-5 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] bg-blue-600 text-white hover:bg-blue-500 transition-all shadow-2xl shadow-blue-600/20 active:scale-[0.98] disabled:opacity-50"
                        >
                            {processing ? 'MEMPROSES...' : 'SIMPAN DATA STAFF'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
