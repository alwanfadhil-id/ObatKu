import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function ProductsIndex({ products, categories, filters }) {
    const [search, setSearch] = useState(filters?.search ?? '');

    const applyFilter = (extra = {}) => {
        router.get(route('admin.products.index'), { ...filters, search, ...extra }, { preserveState: true, replace: true });
    };

    const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

    const destroy = (id) => {
        if (confirm('Arsipkan produk ini?')) router.delete(route('admin.products.destroy', id));
    };

    return (
        <AdminLayout header="Produk / Obat">
            <Head title="Produk" />

            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1 flex gap-3">
                    <input
                        type="text"
                        placeholder="Cari nama atau barcode..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && applyFilter()}
                        className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                    <select
                        onChange={e => applyFilter({ category_id: e.target.value })}
                        defaultValue={filters?.category_id ?? ''}
                        className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-300 focus:outline-none focus:border-cyan-500"
                    >
                        <option value="">Semua Kategori</option>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={() => applyFilter({ low_stock: filters?.low_stock ? 0 : 1 })}
                        className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition-colors ${filters?.low_stock ? 'bg-amber-900/30 border-amber-500/50 text-amber-400' : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'}`}
                    >
                        📉 Stok Menipis
                    </button>
                    <Link
                        href={route('admin.products.create')}
                        className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:opacity-90 transition-opacity"
                    >
                        + Tambah Produk
                    </Link>
                </div>
            </div>

            {/* Table */}
            <div className="rounded-2xl border border-slate-800 overflow-hidden bg-slate-900">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-slate-800 text-slate-500 text-xs uppercase tracking-wider">
                            <th className="text-left px-5 py-4">Produk</th>
                            <th className="text-left px-4 py-4">Barcode</th>
                            <th className="text-left px-4 py-4">Kategori</th>
                            <th className="text-right px-4 py-4">Harga Jual</th>
                            <th className="text-center px-4 py-4">Stok</th>
                            <th className="text-left px-4 py-4">Kadaluarsa</th>
                            <th className="text-right px-4 py-4">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                        {products.data.length === 0 && (
                            <tr><td colSpan={7} className="text-center py-12 text-slate-600">Tidak ada produk ditemukan.</td></tr>
                        )}
                        {products.data.map(p => {
                            const isLow = p.stock <= p.min_stock;
                            const isExp = p.expired_at && new Date(p.expired_at) < new Date();
                            return (
                                <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-sm flex-shrink-0">💊</div>
                                            <div>
                                                <p className="font-medium text-slate-200">{p.name}</p>
                                                <p className="text-xs text-slate-500">{p.unit?.name}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3.5 font-mono text-xs text-slate-400">{p.barcode}</td>
                                    <td className="px-4 py-3.5">
                                        <span className="px-2 py-1 rounded-md bg-slate-800 text-xs text-slate-400 border border-slate-700">{p.category?.name}</span>
                                    </td>
                                    <td className="px-4 py-3.5 text-right font-medium text-slate-200">{fmt(p.selling_price)}</td>
                                    <td className="px-4 py-3.5 text-center">
                                        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${isLow ? 'bg-amber-900/30 text-amber-400 border border-amber-700/40' : 'bg-emerald-900/20 text-emerald-400 border border-emerald-700/30'}`}>
                                            {p.stock}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3.5 text-xs">
                                        {p.expired_at ? (
                                            <span className={isExp ? 'text-red-400' : 'text-slate-400'}>
                                                {isExp && '⚠️ '}{new Date(p.expired_at).toLocaleDateString('id-ID')}
                                            </span>
                                        ) : <span className="text-slate-700">—</span>}
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link href={route('admin.stock.create', p.id)} className="text-xs px-2.5 py-1.5 rounded-lg bg-emerald-900/30 text-emerald-400 hover:bg-emerald-900/50 border border-emerald-700/30 transition-colors">Restock</Link>
                                            <Link href={route('admin.products.edit', p.id)} className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700 transition-colors">Edit</Link>
                                            <button onClick={() => destroy(p.id)} className="text-xs px-2.5 py-1.5 rounded-lg bg-red-900/20 text-red-500 hover:bg-red-900/40 border border-red-800/30 transition-colors">Hapus</button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {products.links?.length > 3 && (
                <div className="flex justify-center gap-1 mt-6">
                    {products.links.map((link, i) => (
                        <Link
                            key={i}
                            href={link.url ?? '#'}
                            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${link.active ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'} ${!link.url ? 'opacity-40 pointer-events-none' : ''}`}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ))}
                </div>
            )}
        </AdminLayout>
    );
}
