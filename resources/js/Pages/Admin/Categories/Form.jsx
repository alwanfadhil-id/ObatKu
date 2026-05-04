import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function CategoryForm({ category }) {
    const isEdit = !!category;
    const { data, setData, post, put, processing, errors } = useForm({
        name: category?.name ?? '',
        description: category?.description ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        isEdit
            ? put(route('admin.categories.update', category.id))
            : post(route('admin.categories.store'));
    };

    const inp = (err) =>
        `w-full bg-slate-800 border ${err ? 'border-red-500' : 'border-slate-700'} rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors`;

    return (
        <AdminLayout header={isEdit ? 'Edit Kategori' : 'Tambah Kategori'}>
            <Head title={isEdit ? 'Edit Kategori' : 'Tambah Kategori'} />
            <div className="max-w-lg">
                <form onSubmit={submit} className="bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-5">
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Nama Kategori *</label>
                        <input value={data.name} onChange={e => setData('name', e.target.value)} className={inp(errors.name)} placeholder="Contoh: Antibiotik" />
                        {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Deskripsi</label>
                        <textarea value={data.description} onChange={e => setData('description', e.target.value)} rows={4} className={inp(errors.description)} placeholder="Opsional..." />
                        {errors.description && <p className="text-xs text-red-400 mt-1">{errors.description}</p>}
                    </div>
                    <div className="flex items-center gap-4 pt-2">
                        <button type="submit" disabled={processing}
                            className="px-6 py-2.5 rounded-xl font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:opacity-90 disabled:opacity-50 transition-opacity">
                            {processing ? 'Menyimpan...' : 'Simpan'}
                        </button>
                        <Link href={route('admin.categories.index')} className="text-sm text-slate-500 hover:text-slate-300 transition-colors">Batal</Link>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
