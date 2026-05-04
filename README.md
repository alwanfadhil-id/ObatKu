# 💊 ObatKu - Sistem Manajemen Apotek & POS

ObatKu adalah aplikasi manajemen apotek modern berbasis web yang dirancang untuk efisiensi inventaris, transaksi kasir (POS), dan pelaporan penjualan yang akurat. Dibangun dengan teknologi terbaru untuk memastikan performa tinggi dan keamanan data.

## 🚀 Fitur Utama

- **Point of Sale (POS)**: Antarmuka kasir yang cepat dengan fitur *live search* produk dan dukungan barcode scanner.
- **Manajemen Inventaris**: Pelacakan stok secara real-time, riwayat mutasi stok, dan peringatan stok rendah.
- **Cetak Struk Thermal**: Format struk yang dioptimalkan untuk printer thermal (58mm/80mm).
- **Laporan Penjualan**: Laporan harian dan bulanan yang mendalam, termasuk analisis produk terlaris.
- **Manajemen Pengguna**: Sistem berbasis peran (Admin & Kasir) dengan kontrol akses yang ketat.
- **Keamanan Data**: Perlindungan terhadap *race condition* stok menggunakan Database Locking.

## 💎 Clinical Standards & Data Integrity

Sistem ini dirancang dengan standar tinggi untuk menjaga akurasi data apotek:

1.  **Clinical UX System**: Antarmuka yang konsisten menggunakan palet warna *dark-themed* yang dioptimalkan untuk mengurangi kelelahan mata staf medis (SIMRS Style).
2.  **Audit Trail (Riwayat Aktivitas)**: Pencatatan otomatis setiap mutasi stok (masuk/keluar) dengan sistem *log* yang kebal terhadap penghapusan produk (Data History Persistence).
3.  **Soft Delete (Sistem Arsip)**: Data produk, kategori, dan satuan yang dihapus tidak benar-benar hilang, melainkan **Terarsip**. Ini menjaga integritas laporan penjualan lama agar tetap memiliki referensi data yang jelas.
4.  **Snapshot Integrity**: Nama produk dan harga saat transaksi dikunci secara permanen di dalam invoice, sehingga perubahan data di masa depan tidak merusak laporan sejarah.
5.  **Deletion Guard**: Keamanan berlapis yang mencegah penghapusan parameter (kategori/satuan) jika masih memiliki relasi produk aktif, guna mencegah *error* sistem.

## 🛠️ Tech Stack

- **Backend**: Laravel 11 (PHP 8.2+)
- **Frontend**: React.js & Inertia.js
- **Styling**: Tailwind CSS (Custom Dark Aesthetic)
- **Database**: MySQL / SQLite
- **Tools**: Vite, Axios, Lucide Icons

## 📦 Instalasi

1. **Clone Repository**
   ```bash
   git clone https://github.com/username/ObatKu.git
   cd ObatKu
   ```

2. **Install Dependensi**
   ```bash
   composer install
   npm install
   ```

3. **Konfigurasi Environment**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

4. **Migrasi & Seed Data**
   ```bash
   php artisan migrate --seed
   ```

5. **Jalankan Aplikasi**
   ```bash
   # Terminal 1
   php artisan serve
   
   # Terminal 2
   npm run dev
   ```

## 🔐 Akun Demo

- **Admin**: `admin@obatku.test` / `password`
- **Kasir**: `kasir@obatku.test` / `password`

## 📄 Lisensi

Proyek ini dikembangkan untuk kebutuhan internal manajemen apotek.
