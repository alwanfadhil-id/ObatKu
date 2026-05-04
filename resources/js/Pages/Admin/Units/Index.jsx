import AdminLayout from '@/Layouts/AdminLayout';
import { Head, router, useForm } from '@inertiajs/react';

export default function UnitIndex({ units }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.units.store'), {
            onSuccess: () => reset(),
        });
    };

    const destroy = (id) => {
        if (confirm('Hapus satuan ini?')) router.delete(route('admin.units.destroy', id));
    };

    const inp = (err) =>
        `w-full bg-slate-800 border ${err ? 'border-red-500' : 'border-slate-700'} rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors`;

    return (
        <AdminLayout header="Satuan Obat">
            <Head title="Satuan" />

            <div className="flex flex-col md:flex-row gap-8">
                {/* Form Tambah Satuan */}
                <div className="w-full md:w-1/3">
                    <form onSubmit={submit} className="bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-4 sticky top-6">
                        <h3 className="text-lg font-semibold text-slate-100 mb-2">Tambah Satuan</h3>
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1.5">Nama Satuan *</label>
                            <input value={data.name} onChange={e => setData('name', e.target.value)} className={inp(errors.name)} placeholder="Contoh: Tablet, Botol" />
                            {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
                        </div>
                        <button type="submit" disabled={processing}
                            className="w-full py-2.5 rounded-xl font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:opacity-90 disabled:opacity-50 transition-opacity">
                            {processing ? 'Menyimpan...' : 'Simpan Satuan'}
                        </button>
                    </form>
                </div>

                {/* Tabel Satuan */}
                <div className="w-full md:w-2/3">
                    <div className="rounded-2xl border border-slate-800 overflow-hidden bg-slate-900">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-800 text-slate-500 text-xs uppercase tracking-wider">
                                    <th className="text-left px-5 py-4">Satuan</th>
                                    <th className="text-center px-4 py-4">Jumlah Produk</th>
                                    <th className="text-right px-4 py-4">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {units.data.length === 0 && (
                                    <tr><td colSpan={3} className="text-center py-12 text-slate-600">Tidak ada satuan ditemukan.</td></tr>
                                )}
                                {units.data.map(u => (
                                    <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                                        <td className="px-5 py-3.5 font-medium text-slate-200">{u.name}</td>
                                        <td className="px-4 py-3.5 text-center">
                                            <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-800 border border-slate-700 text-slate-300">
                                                {u.products_count}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <div className="flex items-center justify-end gap-2">
                                                <button onClick={() => destroy(u.id)} className="text-xs px-2.5 py-1.5 rounded-lg bg-red-900/20 text-red-500 hover:bg-red-900/40 border border-red-800/30 transition-colors">Hapus</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
