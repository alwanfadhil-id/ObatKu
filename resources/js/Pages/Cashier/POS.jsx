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
        }, 300); // Tunggu 300ms setelah berhenti mengetik

        return () => clearTimeout(delayDebounceFn);
    }, [barcode]);

    const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

    // Cart calculations
    const subtotal = cart.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);
    const total = subtotal; // Assuming no tax/discount globally for now
    const change = Number(paidAmount) - total;
    const isValidPayment = Number(paidAmount) >= total && cart.length > 0;

    const scanBarcode = (e) => {
        e.preventDefault();
        if (!barcode) return;
        performSearch(barcode, true); // true = autoAdd jika ketemu exact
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

            // Jika dipicu oleh Enter/Scanner, atau jika pencarian live menemukan hasil tunggal yang SANGAT spesifik (barcode)
            if (autoAdd || res.data.barcode === query) {
                addProductToCart(res.data);
            } else {
                // Tampilkan di dropdown jika pencarian live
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
                <div className="flex h-screen items-center justify-center bg-slate-950 p-6">
                    <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800 max-w-sm w-full text-center">
                        <div className="w-20 h-20 bg-emerald-900/30 text-emerald-400 rounded-full flex items-center justify-center text-4xl mx-auto mb-6 border border-emerald-500/30">
                            ✓
                        </div>
                        <h2 className="text-2xl font-bold text-slate-100 mb-2">Transaksi Berhasil</h2>
                        <p className="text-slate-400 mb-6 font-mono text-sm">{receipt.invoice_number}</p>
                        
                        <div className="bg-slate-800 rounded-xl p-4 mb-6 text-left">
                            <div className="flex justify-between text-sm text-slate-300 mb-2">
                                <span>Total Belanja</span>
                                <span>{fmt(receipt.total_amount)}</span>
                            </div>
                            <div className="flex justify-between text-sm text-slate-300 mb-2">
                                <span>Tunai</span>
                                <span>{fmt(receipt.paid_amount)}</span>
                            </div>
                            <div className="flex justify-between text-lg font-bold text-cyan-400 pt-2 border-t border-slate-700 mt-2">
                                <span>Kembali</span>
                                <span>{fmt(receipt.change_amount)}</span>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button onClick={resetPOS} className="flex-1 py-3 rounded-xl font-bold bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors border border-slate-700">
                                Transaksi Baru
                            </button>
                            <button onClick={() => window.open(route('cashier.transactions.print', receipt.id), '_blank', 'width=400,height=600')} className="flex-1 py-3 rounded-xl font-bold bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:opacity-90 transition-opacity shadow-lg shadow-cyan-500/20">
                                🖨️ Cetak Struk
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
            <div className="flex h-screen overflow-hidden">
                {/* Kiri: Keranjang */}
                <div className="flex-1 flex flex-col bg-slate-950 border-r border-slate-800">
                    {/* Header */}
                    <div className="h-16 flex items-center px-6 border-b border-slate-800 bg-slate-900 justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center font-bold">Rx</div>
                            <span className="font-bold text-lg bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">ObatKu POS</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-sm text-slate-400">Kasir: <span className="font-medium text-slate-200">{auth.user.name}</span></span>
                            <button onClick={() => router.post(route('logout'))} className="text-xs text-red-400 hover:text-red-300 border border-red-900 px-3 py-1.5 rounded-lg">Logout</button>
                        </div>
                    </div>

                    {/* Scanner Input & Search Results */}
                    <div className="p-4 bg-slate-900 border-b border-slate-800 relative">
                        <form onSubmit={scanBarcode} className="flex gap-2">
                            <input 
                                ref={inputRef}
                                value={barcode}
                                onChange={e => setBarcode(e.target.value)}
                                placeholder="Scan Barcode atau masukkan secara manual..."
                                className="flex-1 bg-slate-950 border border-slate-700 focus:border-cyan-500 rounded-xl px-4 py-3 text-lg text-slate-100 placeholder-slate-600 outline-none"
                                autoFocus
                            />
                            <button type="submit" className="px-6 rounded-xl bg-slate-800 text-slate-200 font-semibold hover:bg-slate-700">Enter</button>
                        </form>
                        {error && <p className="text-red-400 text-sm mt-2">{error}</p>}

                        {/* Search Results Dropdown */}
                        {searchResults.length > 0 && (
                            <div className="absolute left-4 right-4 mt-2 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden max-h-60 overflow-y-auto">
                                <div className="p-2 border-b border-slate-700 text-xs font-bold text-slate-500 uppercase px-4 py-2">
                                    Hasil Pencarian
                                </div>
                                {searchResults.map(p => (
                                    <button 
                                        key={p.id}
                                        onClick={() => addProductToCart(p)}
                                        className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-700 transition-colors border-b border-slate-700/50 last:border-0"
                                    >
                                        <div className="text-left">
                                            <p className="font-bold text-slate-200">{p.name}</p>
                                            <p className="text-xs text-slate-500 font-mono">{p.barcode} • Stok: {p.stock}</p>
                                        </div>
                                        <p className="font-bold text-cyan-400">{fmt(p.selling_price)}</p>
                                    </button>
                                ))}
                                <button 
                                    onClick={() => setSearchResults([])}
                                    className="w-full py-2 text-xs text-slate-500 bg-slate-900 hover:text-slate-300"
                                >
                                    Tutup
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Cart Items */}
                    <div className="flex-1 overflow-auto p-4 space-y-2">
                        {cart.length === 0 ? (
                            <div className="h-full flex items-center justify-center text-slate-600 flex-col gap-2">
                                <span className="text-4xl opacity-50">🛒</span>
                                <p>Keranjang kosong</p>
                            </div>
                        ) : (
                            cart.map(item => (
                                <div key={item.product_id} className="flex items-center justify-between bg-slate-900 border border-slate-800 p-3 rounded-xl">
                                    <div className="flex-1">
                                        <p className="font-bold text-slate-200 text-lg">{item.name}</p>
                                        <p className="text-cyan-400 font-medium">{fmt(item.unit_price)}</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center bg-slate-950 rounded-lg border border-slate-700">
                                            <button onClick={() => updateQty(item.product_id, -1)} className="w-10 h-10 flex items-center justify-center text-slate-300 hover:text-white">-</button>
                                            <div className="w-10 text-center font-bold text-slate-100">{item.quantity}</div>
                                            <button onClick={() => updateQty(item.product_id, 1)} className="w-10 h-10 flex items-center justify-center text-slate-300 hover:text-white">+</button>
                                        </div>
                                        <div className="w-24 text-right font-bold text-slate-100 text-lg">
                                            {fmt(item.unit_price * item.quantity)}
                                        </div>
                                        <button onClick={() => remove(item.product_id)} className="w-10 h-10 flex items-center justify-center text-red-500 hover:bg-red-900/20 rounded-lg ml-2">
                                            ✕
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Kanan: Pembayaran */}
                <div className="w-96 bg-slate-900 flex flex-col p-6 border-l border-slate-800">
                    <h2 className="text-lg font-bold text-slate-100 mb-6">Ringkasan</h2>
                    
                    <div className="space-y-4 mb-8">
                        <div className="flex justify-between text-slate-400">
                            <span>Subtotal</span>
                            <span>{fmt(subtotal)}</span>
                        </div>
                        <div className="flex justify-between text-3xl font-black text-cyan-400 py-4 border-y border-slate-800">
                            <span>Total</span>
                            <span>{fmt(total)}</span>
                        </div>
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-slate-400 mb-2">Metode Pembayaran</label>
                        <div className="grid grid-cols-3 gap-2">
                            {['cash', 'transfer', 'qris'].map(m => (
                                <button 
                                    key={m}
                                    onClick={() => setPaymentMethod(m)}
                                    className={`py-2 rounded-lg text-sm font-semibold border uppercase transition-colors
                                        ${paymentMethod === m ? 'bg-cyan-900/30 border-cyan-500 text-cyan-400' : 'bg-slate-950 border-slate-800 text-slate-400'}`}
                                >
                                    {m}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mb-8 flex-1">
                        <label className="block text-sm font-medium text-slate-400 mb-2">Uang Diterima</label>
                        <input 
                            type="number"
                            value={paidAmount}
                            onChange={e => setPaidAmount(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-700 focus:border-cyan-500 rounded-xl px-4 py-4 text-2xl font-bold text-slate-100 outline-none text-right placeholder-slate-700"
                            placeholder="0"
                        />
                        
                        {paidAmount !== '' && (
                            <div className={`mt-4 p-4 rounded-xl border ${change >= 0 ? 'bg-emerald-900/20 border-emerald-800 text-emerald-400' : 'bg-red-900/20 border-red-800 text-red-400'}`}>
                                <div className="text-sm opacity-80">{change >= 0 ? 'Kembalian' : 'Kurang'}</div>
                                <div className="text-2xl font-bold">{fmt(Math.abs(change))}</div>
                            </div>
                        )}
                    </div>

                    <button 
                        onClick={checkout}
                        disabled={!isValidPayment || loading}
                        className={`w-full py-4 rounded-xl font-bold text-lg text-white transition-all
                            ${isValidPayment && !loading ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-90 shadow-lg shadow-cyan-500/25' : 'bg-slate-800 opacity-50 cursor-not-allowed'}`}
                    >
                        {loading ? 'Memproses...' : 'BAYAR SEKARANG'}
                    </button>
                </div>
            </div>
        </CashierLayout>
    );
}
