import CashierLayout from '@/Layouts/CashierLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { useState, useRef, useEffect } from 'react';
import axios from 'axios';

export default function POS() {
    const { auth } = usePage().props;
    const [barcode, setBarcode] = useState('');
    const [cart, setCart] = useState([]);
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [paidAmount, setPaidAmount] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [receipt, setReceipt] = useState(null);
    const [searchResults, setSearchResults] = useState([]);
    const inputRef = useRef(null);

    useEffect(() => {
        // Focus the input automatically for barcode scanner
        inputRef.current?.focus();
    }, []);

    // Live Search with Debounce
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (barcode.length >= 2) {
                performSearch(barcode);
            } else {
                setSearchResults([]);
            }
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [barcode]);

    const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

    const subtotal = cart.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);
    const total = subtotal;
    const change = Number(paidAmount) - total;
    const isValidPayment = Number(paidAmount) >= total && cart.length > 0;

    const scanBarcode = (e) => {
        e.preventDefault();
        if (!barcode) return;
        performSearch(barcode, true);
    };

    const performSearch = async (query, autoAdd = false) => {
        if (!query) return;
        setError('');
        
        try {
            const res = await axios.get(route('cashier.products.barcode'), { params: { barcode: query } });
            
            if (res.data.multiple) {
                setSearchResults(res.data.data);
                return;
            }

            if (autoAdd || res.data.barcode === query) {
                addProductToCart(res.data);
            } else {
                setSearchResults([res.data]);
            }
        } catch (err) {
            if (autoAdd) {
                setError(err.response?.data?.message || 'Produk tidak ditemukan');
            }
        }
    };

    const addProductToCart = (product) => {
        setCart(prev => {
            const existing = prev.find(item => item.product_id === product.id);
            if (existing) {
                if (existing.quantity + 1 > product.stock) {
                    setError(`Stok ${product.name} tidak cukup.`);
                    return prev;
                }
                return prev.map(item => item.product_id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
            } else {
                if (product.stock < 1) {
                    setError(`Stok ${product.name} kosong.`);
                    return prev;
                }
                return [...prev, {
                    product_id: product.id,
                    name: product.name,
                    unit_price: product.selling_price,
                    quantity: 1,
                    stock: product.stock
                }];
            }
        });
        setSearchResults([]);
        setBarcode('');
        setTimeout(() => inputRef.current?.focus(), 100);
    };

    const updateQty = (id, delta) => {
        setCart(prev => prev.map(item => {
            if (item.product_id === id) {
                const newQty = item.quantity + delta;
                if (newQty < 1) return item;
                if (newQty > item.stock) {
                    setError(`Stok maksimal ${item.name} adalah ${item.stock}`);
                    return item;
                }
                return { ...item, quantity: newQty };
            }
            return item;
        }));
    };

    const remove = (id) => setCart(prev => prev.filter(item => item.product_id !== id));

    const checkout = async () => {
        if (!isValidPayment || loading) return;
        setLoading(true);
        setError('');

        try {
            const res = await axios.post(route('cashier.checkout'), {
                items: cart,
                paid_amount: Number(paidAmount),
                payment_method: paymentMethod,
            });

            setReceipt(res.data.transaction);
            setCart([]);
            setPaidAmount('');
        } catch (err) {
            setError(err.response?.data?.message || 'Terjadi kesalahan saat checkout');
        } finally {
            setLoading(false);
        }
    };

    const resetPOS = () => {
        setReceipt(null);
        setCart([]);
        setPaidAmount('');
        setError('');
        setTimeout(() => inputRef.current?.focus(), 100);
    };

    if (receipt) {
        return (
            <CashierLayout>
                <div className="flex h-screen items-center justify-center bg-[#0a0f1e] p-6">
                    <div className="bg-[#111827] p-10 rounded-[2.5rem] border border-slate-800/50 max-w-md w-full text-center shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500" />
                        <div className="w-24 h-24 bg-emerald-500/10 text-emerald-500 rounded-3xl flex items-center justify-center text-5xl mx-auto mb-8 border border-emerald-500/20 shadow-inner">
                            ✓
                        </div>
                        <h2 className="text-3xl font-black text-white mb-2 tracking-tight">TRANSAKSI BERHASIL</h2>
                        <p className="text-slate-500 mb-8 font-black uppercase tracking-widest text-[10px]">{receipt.invoice_number}</p>
                        
                        <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 mb-8 text-left space-y-3">
                            <div className="flex justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
                                <span>Total Tagihan</span>
                                <span className="text-slate-300">{fmt(receipt.total_amount)}</span>
                            </div>
                            <div className="flex justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
                                <span>Bayar Tunai</span>
                                <span className="text-slate-300">{fmt(receipt.paid_amount)}</span>
                            </div>
                            <div className="flex justify-between items-center pt-4 border-t border-slate-800 mt-2">
                                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Kembalian</span>
                                <span className="text-2xl font-black text-emerald-400 tracking-tighter">{fmt(receipt.change_amount)}</span>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button onClick={resetPOS} className="flex-1 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest bg-slate-800 text-slate-400 hover:bg-slate-700 transition-all border border-slate-700">
                                Transaksi Baru
                            </button>
                            <button onClick={() => window.open(route('cashier.transactions.print', receipt.id), '_blank', 'width=400,height=600')} className="flex-1 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest bg-blue-600 text-white hover:bg-blue-500 transition-all shadow-lg shadow-blue-600/30">
                                Cetak Struk
                            </button>
                        </div>
                    </div>
                </div>
            </CashierLayout>
        );
    }

    return (
        <CashierLayout>
            <Head title="POS Kasir" />
            <div className="flex h-screen overflow-hidden bg-[#0a0f1e]">
                {/* Main POS (Left) */}
                <div className="flex-1 flex flex-col min-w-0 border-r border-slate-800/50">
                    
                    {/* Top Bar */}
                    <div className="h-16 flex items-center px-6 bg-[#0f172a] border-b border-slate-800/50 justify-between shadow-sm z-30">
                        <div className="flex items-center gap-4">
                            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 font-black text-xs">RX</div>
                            <div>
                                <h1 className="text-sm font-black tracking-widest text-white leading-none">OBATKU <span className="text-blue-500">POS</span></h1>
                                <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter mt-0.5">Sistem Informasi Farmasi Klinis</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/50 flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{auth.user.name}</span>
                            </div>
                            <button onClick={() => router.post(route('logout'))} className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                            </button>
                        </div>
                    </div>

                    {/* Search Section */}
                    <div className="p-4 bg-[#111827] border-b border-slate-800/50 relative z-20 shadow-md">
                        <div className="max-w-4xl mx-auto relative group">
                            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-blue-500 transition-colors">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                            </div>
                            <input 
                                ref={inputRef}
                                value={barcode}
                                onChange={e => setBarcode(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && scanBarcode(e)}
                                placeholder="Cari Nama Obat atau Scan Barcode..."
                                className="w-full bg-[#0a0f1e] border border-slate-700/50 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 rounded-2xl pl-12 pr-4 py-4 text-base text-white font-bold placeholder-slate-600 outline-none transition-all shadow-inner"
                                autoFocus
                            />
                            
                            {/* Dropdown Hasil Pencarian */}
                            {searchResults.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-[#1e293b] border border-slate-700 shadow-2xl rounded-2xl overflow-hidden z-[100] max-h-80 overflow-y-auto">
                                    <div className="px-4 py-2 bg-slate-900/50 border-b border-slate-700/50 text-[10px] font-black text-slate-500 uppercase tracking-widest flex justify-between items-center">
                                        <span>Hasil Pencarian</span>
                                        <span>{searchResults.length} Produk</span>
                                    </div>
                                    {searchResults.map(p => (
                                        <button 
                                            key={p.id}
                                            onClick={() => addProductToCart(p)}
                                            className="w-full flex items-center justify-between px-4 py-3 hover:bg-blue-600 group transition-colors border-b border-slate-700/30 last:border-0"
                                        >
                                            <div className="text-left">
                                                <p className="font-bold text-slate-100 group-hover:text-white">{p.name}</p>
                                                <p className="text-[10px] text-slate-500 group-hover:text-blue-100 font-mono">{p.barcode} • Stok: {p.stock}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-black text-blue-400 group-hover:text-white">{fmt(p.selling_price)}</p>
                                                <p className="text-[9px] text-slate-600 group-hover:text-blue-200 uppercase">{p.unit?.name}</p>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Daftar Keranjang */}
                    <div className="flex-1 overflow-y-auto p-6 bg-[#0a0f1e] custom-scrollbar">
                        {cart.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center opacity-30">
                                <div className="w-20 h-20 rounded-full border-4 border-dashed border-slate-800 flex items-center justify-center mb-4">
                                    <svg className="w-10 h-10 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                                </div>
                                <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-600">Daftar Belanja Kosong</p>
                            </div>
                        ) : (
                            <div className="max-w-4xl mx-auto space-y-3">
                                {cart.map((item, idx) => (
                                    <div key={item.product_id} className="flex items-center gap-4 bg-[#111827]/80 border border-slate-800/50 p-4 rounded-2xl hover:border-blue-500/30 transition-all group">
                                        <div className="w-8 text-xs font-black text-slate-700">{idx + 1}</div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-black text-white tracking-tight truncate">{item.name}</h3>
                                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{fmt(item.unit_price)} / unit</p>
                                        </div>
                                        
                                        <div className="flex items-center bg-slate-900/50 rounded-xl border border-slate-800 p-1">
                                            <button onClick={() => updateQty(item.product_id, -1)} className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-white rounded-lg">-</button>
                                            <input type="number" value={item.quantity} readOnly className="w-10 bg-transparent border-none text-center font-black text-white text-sm focus:ring-0 p-0" />
                                            <button onClick={() => updateQty(item.product_id, 1)} className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-white rounded-lg">+</button>
                                        </div>

                                        <div className="w-32 text-right">
                                            <p className="text-[10px] font-black text-slate-600 uppercase tracking-tighter leading-none mb-1">Subtotal</p>
                                            <p className="font-black text-white tracking-tighter">{fmt(item.unit_price * item.quantity)}</p>
                                        </div>

                                        <button onClick={() => remove(item.product_id)} className="p-2 text-slate-700 hover:text-red-500 transition-colors">
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Footer Info */}
                    <div className="h-8 px-6 bg-[#0f172a] border-t border-slate-800/50 flex items-center justify-end text-[8px] font-black text-slate-700 uppercase tracking-[0.2em]">
                        VERSI 1.0.4-STABLE
                    </div>
                </div>

                {/* Right Column: Checkout Sidebar */}
                <div className="w-[400px] flex flex-col bg-[#0f172a] shadow-2xl relative z-40">
                    <div className="p-8 flex-1 overflow-y-auto">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-1 h-6 bg-blue-600 rounded-full" />
                            <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Rincian Transaksi</h2>
                        </div>

                        <div className="space-y-6 mb-10">
                            <div className="flex justify-between items-center text-slate-500">
                                <span className="text-[10px] font-black uppercase tracking-widest">Total Item</span>
                                <span className="text-sm font-bold text-slate-300">{cart.length} Produk</span>
                            </div>
                            <div className="p-6 rounded-3xl bg-blue-600/5 border border-blue-500/20 shadow-inner">
                                <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.3em] mb-2 text-center">TOTAL TAGIHAN</p>
                                <p className="text-5xl font-black text-white tracking-tighter text-center leading-none">{fmt(total)}</p>
                            </div>
                        </div>

                        <div className="mb-8">
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 text-center">Metode Pembayaran</label>
                            <div className="grid grid-cols-3 gap-2">
                                {['cash', 'transfer', 'qris'].map(m => (
                                    <button key={m} onClick={() => setPaymentMethod(m)} className={`py-3 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all ${paymentMethod === m ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/20' : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'}`}>
                                        {m}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="mb-6">
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 text-center">Tunai Diterima</label>
                            <div className="relative">
                                <input type="number" value={paidAmount} onChange={e => setPaidAmount(e.target.value)} placeholder="0" className="w-full bg-[#0a0f1e] border border-slate-800 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 rounded-2xl py-5 text-4xl font-black text-white text-center outline-none transition-all placeholder-slate-900 shadow-inner" />
                            </div>
                        </div>

                        {paidAmount !== '' && (
                            <div className={`p-6 rounded-3xl border transition-all duration-500 ${change >= 0 ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/5 border-rose-500/20 text-rose-400'}`}>
                                <p className="text-[10px] font-black uppercase tracking-widest text-center mb-1 opacity-60">{change >= 0 ? 'Kembalian' : 'Kekurangan'}</p>
                                <p className="text-3xl font-black tracking-tighter text-center">{fmt(Math.abs(change))}</p>
                            </div>
                        )}
                        
                        {error && (
                            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-[10px] font-black text-red-400 uppercase tracking-widest text-center animate-shake">
                                {error}
                            </div>
                        )}
                    </div>

                    <div className="p-8 border-t border-slate-800/50 bg-[#0f172a]">
                        <button onClick={checkout} disabled={!isValidPayment || loading} className={`w-full py-5 rounded-2xl font-black text-xs uppercase tracking-[0.4em] text-white transition-all shadow-2xl ${isValidPayment && !loading ? 'bg-blue-600 hover:bg-blue-500 shadow-blue-600/30 active:scale-[0.98]' : 'bg-slate-800 text-slate-600 cursor-not-allowed'}`}>
                            {loading ? 'MEMPROSES...' : 'SELESAIKAN PEMBAYARAN'}
                        </button>
                    </div>
                </div>
            </div>
        </CashierLayout>
    );
}
