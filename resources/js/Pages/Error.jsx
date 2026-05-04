/**
 * Error Page — Global error handler untuk 403, 404, 500, dll.
 * Dirender oleh Inertia sesuai implementation_plan.md:
 * "Laravel exceptions (404, 500, 422) akan diteruskan langsung ke Inertia.js
 *  untuk me-render custom Error Pages di React, serta memicu Toast Notifications
 *  secara aman tanpa layar crash."
 */
export default function Error({ status, message }) {
    const config = {
        403: {
            emoji: '🔒',
            title: 'Akses Ditolak',
            color: 'from-amber-500 to-orange-600',
            glow: 'shadow-amber-500/20',
        },
        404: {
            emoji: '🔍',
            title: 'Halaman Tidak Ditemukan',
            color: 'from-blue-500 to-cyan-600',
            glow: 'shadow-cyan-500/20',
        },
        419: {
            emoji: '⏱️',
            title: 'Sesi Berakhir',
            color: 'from-violet-500 to-purple-600',
            glow: 'shadow-purple-500/20',
        },
        500: {
            emoji: '⚠️',
            title: 'Kesalahan Server',
            color: 'from-red-500 to-rose-600',
            glow: 'shadow-red-500/20',
        },
        503: {
            emoji: '🔧',
            title: 'Sedang Pemeliharaan',
            color: 'from-slate-500 to-slate-600',
            glow: 'shadow-slate-500/20',
        },
    };

    const cfg = config[status] ?? config[500];

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 font-sans">
            {/* Background glow */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full blur-3xl opacity-10 bg-gradient-to-br ${cfg.color}`} />
            </div>

            <div className="relative text-center max-w-md w-full">
                {/* Status code */}
                <div className={`inline-flex items-center justify-center w-24 h-24 rounded-2xl mb-8 bg-gradient-to-br ${cfg.color} shadow-2xl ${cfg.glow} mx-auto`}>
                    <span className="text-4xl">{cfg.emoji}</span>
                </div>

                <p className={`text-7xl font-black mb-4 bg-gradient-to-r ${cfg.color} bg-clip-text text-transparent`}>
                    {status}
                </p>

                <h1 className="text-2xl font-bold text-slate-100 mb-3">
                    {cfg.title}
                </h1>

                <p className="text-slate-400 mb-8 leading-relaxed">
                    {message}
                </p>

                <a
                    href="/"
                    className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white
                        bg-gradient-to-r ${cfg.color} hover:opacity-90 transition-opacity shadow-lg`}
                >
                    ← Kembali ke Beranda
                </a>
            </div>
        </div>
    );
}
