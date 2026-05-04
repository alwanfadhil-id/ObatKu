import { Head } from '@inertiajs/react';
import { useEffect } from 'react';

/**
 * PrintReceipt Component - Dioptimalkan untuk printer thermal (58mm/80mm)
 * Bersih dari gaya dark mode, khusus hitam-putih dan text-aligned.
 */
export default function PrintReceipt({ transaction }) {
    useEffect(() => {
        // Auto trigger print dialogue upon loading
        setTimeout(() => {
            window.print();
            // Opsional: Tutup jendela setelah nge-print (jika dibuka dari popup)
            window.onafterprint = () => window.close();
        }, 500);
    }, []);

    const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
    const date = new Date(transaction.created_at).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' });

    return (
        <>
            <Head title={`Struk ${transaction.invoice_number}`} />
            
            {/* CSS inline untuk mengatur styling yang bersih dari sistem CSS global jika perlu */}
            <style dangerouslySetInnerHTML={{__html: `
                @page { margin: 0; }
                body { background-color: white; color: black; font-family: monospace; font-size: 12px; margin: 0; padding: 10px; }
                * { box-sizing: border-box; }
                .center { text-align: center; }
                .right { text-align: right; }
                .left { text-align: left; }
                .bold { font-weight: bold; }
                .w-full { width: 100%; }
                .mb-1 { margin-bottom: 4px; }
                .mb-2 { margin-bottom: 8px; }
                .mb-4 { margin-bottom: 16px; }
                .border-dashed { border-top: 1px dashed black; border-bottom: 1px dashed black; padding: 4px 0; }
                .border-top-dashed { border-top: 1px dashed black; padding-top: 4px; mt-1 }
                
                table { width: 100%; border-collapse: collapse; }
                td, th { vertical-align: top; }
                
                @media print {
                    .no-print { display: none; }
                }
            `}} />

            <div style={{ maxWidth: '300px', margin: '0 auto' }}>
                <div className="center mb-4">
                    <h2 style={{ margin: '0 0 4px 0', fontSize: '18px' }}>APOTEK OBATKU</h2>
                    <p style={{ margin: 0 }}>Jl. Sehat Selalu No. 123</p>
                    <p style={{ margin: 0 }}>Telp: 0812-3456-7890</p>
                </div>

                <div className="mb-2">
                    <table className="w-full">
                        <tbody>
                            <tr>
                                <td>No</td>
                                <td>: {transaction.invoice_number}</td>
                            </tr>
                            <tr>
                                <td>Tgl</td>
                                <td>: {date}</td>
                            </tr>
                            <tr>
                                <td>Kasir</td>
                                <td>: {transaction.user?.name}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div className="border-dashed mb-2">
                    <table className="w-full">
                        <tbody>
                            {transaction.items.map((item, idx) => (
                                <tr key={idx}>
                                    <td colSpan="3" style={{ paddingBottom: '2px' }}>{item.product_name}</td>
                                </tr>
                            ))}
                            {transaction.items.map((item, idx) => (
                                <tr key={`price-${idx}`}>
                                    <td style={{ width: '40%' }}>{item.quantity} x</td>
                                    <td style={{ width: '30%' }} className="right">{fmt(item.unit_price)}</td>
                                    <td style={{ width: '30%' }} className="right">{fmt(item.subtotal)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="mb-4">
                    <table className="w-full">
                        <tbody>
                            <tr>
                                <td>Total</td>
                                <td className="right bold">{fmt(transaction.total_amount)}</td>
                            </tr>
                            <tr>
                                <td>Tunai</td>
                                <td className="right">{fmt(transaction.paid_amount)}</td>
                            </tr>
                            <tr>
                                <td>Kembali</td>
                                <td className="right">{fmt(transaction.change_amount)}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div className="center border-top-dashed pt-2">
                    <p style={{ margin: '0 0 4px 0' }}>Terima kasih atas kunjungan Anda!</p>
                    <p style={{ margin: 0 }}>Semoga lekas sembuh.</p>
                </div>
                
                <div className="no-print center mt-4" style={{ marginTop: '20px' }}>
                    <button onClick={() => window.print()} style={{ padding: '8px 16px', background: '#eee', border: '1px solid #ccc', cursor: 'pointer' }}>
                        Cetak Ulang
                    </button>
                    <button onClick={() => window.close()} style={{ padding: '8px 16px', marginLeft: '8px', background: '#eee', border: '1px solid #ccc', cursor: 'pointer' }}>
                        Tutup
                    </button>
                </div>
            </div>
        </>
    );
}
