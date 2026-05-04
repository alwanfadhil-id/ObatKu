import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function CategoryIndex({ categories }) {
    const destroy = (id) => {
        if (confirm('Hapus kategori ini?')) router.delete(route('admin.categories.destroy', id));
    };

    return (
        <AdminLayout header="Kategori Obat">
            <Head title="Kategori" />

            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-slate-100">Daftar Kategori</h2>
                <Link
                    href={route('admin.categories.create')}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:opacity-90 transition-opacity"
                >
                    + Tambah Kategori
                </Link>
            </div>

            <div className="rounded-2xl border border-slate-800 overflow-hidden bg-slate-900">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-slate-800 text-slate-500 text-xs uppercase tracking-wider">
                            <th className="text-left px-5 py-4">Kategori</th>
                            <th className="text-left px-4 py-4">Deskripsi</th>
                            <th className="text-center px-4 py-4">Jumlah Produk</th>
                            <th className="text-right px-4 py-4">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                        {categories.data.length === 0 && (
                            <tr><td colSpan={4} className="text-center py-12 text-slate-600">Tidak ada kategori ditemukan.</td></tr>
                        )}
                        {categories.data.map(c => (
                            <tr key={c.id} className="hover:bg-slate-800/40 transition-colors">
                                <td className="px-5 py-3.5 font-medium text-slate-200">{c.name}</td>
                                <td className="px-4 py-3.5 text-slate-400">{c.description || '-'}</td>
                                <td className="px-4 py-3.5 text-center">
                                    <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-800 border border-slate-700 text-slate-300">
                                        {c.products_count}
                                    </span>
                                </td>
                                <td className="px-4 py-3.5">
                                    <div className="flex items-center justify-end gap-2">
                                        <Link href={route('admin.categories.edit', c.id)} className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700 transition-colors">Edit</Link>
                                        <button onClick={() => destroy(c.id)} className="text-xs px-2.5 py-1.5 rounded-lg bg-red-900/20 text-red-500 hover:bg-red-900/40 border border-red-800/30 transition-colors">Hapus</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {categories.links?.length > 3 && (
                <div className="flex justify-center gap-1 mt-6">
                    {categories.links.map((link, i) => (
                        <Link key={i} href={link.url ?? '#'}
                            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${link.active ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'} ${!link.url ? 'opacity-40 pointer-events-none' : ''}`}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ))}
                </div>
            )}
        </AdminLayout>
    );
}
