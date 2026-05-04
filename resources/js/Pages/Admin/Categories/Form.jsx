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

    return (
        <AdminLayout header={isEdit ? 'Edit Klasifikasi Obat' : 'Tambah Klasifikasi Baru'}>
            <Head title={isEdit ? 'Edit Kategori' : 'Tambah Kategori'} />
            <div className="max-w-2xl mx-auto">
                <form onSubmit={submit} className="bg-[#0f172a] border border-slate-800 rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full -mr-16 -mt-16 blur-3xl" />
                    
                    <div className="flex items-center gap-3 mb-10">
                        <div className="w-1 h-6 bg-blue-500 rounded-full shadow-lg shadow-blue-500/50" />
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Parameter Klasifikasi</h3>
                    </div>

                    <div className="space-y-8 mb-10">
                        <div>
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Nama Kategori / Golongan <span className="text-blue-500">*</span></label>
                            <input 
                                value={data.name} 
                                onChange={e => setData('name', e.target.value)} 
                                className={`w-full bg-[#0a0f1e] border ${errors.name ? 'border-rose-500' : 'border-slate-800'} focus:border-blue-500/50 rounded-2xl px-6 py-5 text-xl font-black text-white outline-none transition-all shadow-inner placeholder-slate-900 uppercase tracking-tight`}
                                placeholder="CONTOH: ANTIBIOTIK" 
                                autoFocus
                            />
                            {errors.name && <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mt-3">{errors.name}</p>}
                        </div>

                        <div>
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Deskripsi / Definisi Medis</label>
                            <textarea 
                                value={data.description} 
                                onChange={e => setData('description', e.target.value)} 
                                rows={5} 
                                className="w-full bg-[#0a0f1e] border border-slate-800 focus:border-blue-500/50 rounded-2xl px-6 py-5 text-sm font-bold text-white outline-none transition-all shadow-inner resize-none placeholder-slate-900" 
                                placeholder="Masukkan penjelasan teknis mengenai kategori ini..." 
                            />
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <Link 
                            href={route('admin.categories.index')} 
                            className="flex-1 py-5 rounded-2xl text-center font-black text-[10px] uppercase tracking-[0.3em] text-slate-500 hover:text-slate-100 hover:bg-slate-800 transition-all border border-slate-800"
                        >
                            Batal
                        </Link>
                        <button 
                            type="submit" 
                            disabled={processing}
                            className="flex-[2] py-5 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] bg-blue-600 text-white hover:bg-blue-500 transition-all shadow-2xl shadow-blue-600/20 active:scale-[0.98] disabled:opacity-50"
                        >
                            {processing ? 'MEMPROSES...' : 'SIMPAN KLASIFIKASI'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
