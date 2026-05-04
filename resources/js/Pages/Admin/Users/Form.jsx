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

    const inp = (err) =>
        `w-full bg-slate-800 border ${err ? 'border-red-500' : 'border-slate-700'} rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors`;

    return (
        <AdminLayout header={isEdit ? 'Edit Pengguna' : 'Tambah Pengguna'}>
            <Head title={isEdit ? 'Edit Pengguna' : 'Tambah Pengguna'} />
            
            <div className="max-w-lg">
                <form onSubmit={submit} className="bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-5">
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Nama Lengkap *</label>
                        <input value={data.name} onChange={e => setData('name', e.target.value)} className={inp(errors.name)} />
                        {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Alamat Email *</label>
                        <input type="email" value={data.email} onChange={e => setData('email', e.target.value)} className={inp(errors.email)} />
                        {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Peran (Role) *</label>
                        <select value={data.role} onChange={e => setData('role', e.target.value)} className={inp(errors.role)}>
                            <option value="cashier">Kasir</option>
                            <option value="admin">Administrator</option>
                        </select>
                        {errors.role && <p className="text-xs text-red-400 mt-1">{errors.role}</p>}
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Kata Sandi {isEdit && '(Kosongkan jika tidak ingin mengubah)'}</label>
                        <input type="password" value={data.password} onChange={e => setData('password', e.target.value)} className={inp(errors.password)} />
                        {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password}</p>}
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Konfirmasi Kata Sandi</label>
                        <input type="password" value={data.password_confirmation} onChange={e => setData('password_confirmation', e.target.value)} className={inp(false)} />
                    </div>
                    <div className="flex items-center gap-4 pt-2">
                        <button type="submit" disabled={processing}
                            className="px-6 py-2.5 rounded-xl font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:opacity-90 disabled:opacity-50 transition-opacity">
                            {processing ? 'Menyimpan...' : 'Simpan Akun'}
                        </button>
                        <Link href={route('admin.users.index')} className="text-sm text-slate-500 hover:text-slate-300 transition-colors">Batal</Link>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
