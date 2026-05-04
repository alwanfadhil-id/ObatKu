<?php

use App\Http\Controllers\CategoryController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\StockController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\UnitController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Web Routes — ObatKu Pharmacy Management System
|--------------------------------------------------------------------------
*/

// Root: redirect ke dashboard sesuai role jika sudah login, atau ke login
Route::get('/', function () {
    if (auth()->check()) {
        return auth()->user()->isAdmin()
            ? redirect()->route('admin.dashboard')
            : redirect()->route('cashier.pos');
    }
    return redirect()->route('login');
});

// Fallback dashboard untuk Laravel Breeze default tests/redirects
Route::get('/dashboard', function () {
    if (auth()->check()) {
        return auth()->user()->isAdmin()
            ? redirect()->route('admin.dashboard')
            : redirect()->route('cashier.pos');
    }
    return redirect()->route('login');
})->middleware(['auth', 'verified'])->name('dashboard');

/*
|--------------------------------------------------------------------------
| Admin Routes (hanya role 'admin')
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'verified', 'admin'])->prefix('admin')->name('admin.')->group(function () {

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Master Data: Kategori
    Route::resource('categories', CategoryController::class)
        ->except(['show']);

    // Master Data: Satuan
    Route::resource('units', UnitController::class)
        ->except(['show', 'create', 'edit']);

    // Manajemen Produk/Obat
    Route::resource('products', ProductController::class);

    // Manajemen Stok (Restock masuk)
    Route::get('/products/{product}/restock', [StockController::class, 'create'])->name('stock.create');
    Route::post('/products/{product}/restock', [StockController::class, 'store'])->name('stock.store');
    Route::get('/stock-movements', [StockController::class, 'index'])->name('stock.index');

    // Riwayat Transaksi & Pembatalan
    Route::get('/transactions', [TransactionController::class, 'history'])->name('transactions.index');
    Route::get('/transactions/{transaction}', [TransactionController::class, 'show'])->name('transactions.show');
    Route::patch('/transactions/{transaction}/cancel', [TransactionController::class, 'cancel'])->name('transactions.cancel');

    // Laporan Penjualan
    Route::get('/reports', [\App\Http\Controllers\ReportController::class, 'index'])->name('reports.index');

    // Manajemen Pengguna
    Route::resource('users', \App\Http\Controllers\UserController::class)->except(['show']);

    // Profile
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

/*
|--------------------------------------------------------------------------
| Cashier Routes (semua role yang sudah login)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'verified'])->prefix('kasir')->name('cashier.')->group(function () {

    // Tampilan utama POS
    Route::get('/', [TransactionController::class, 'index'])->name('pos');

    // API: Cari produk by barcode (untuk POS scanner)
    Route::get('/products/barcode', [ProductController::class, 'findByBarcode'])->name('products.barcode');

    // API: Proses checkout (POST, returns JSON)
    Route::post('/checkout', [TransactionController::class, 'checkout'])->name('checkout');

    // Cetak Struk (Thermal)
    Route::get('/transactions/{transaction}/print', [TransactionController::class, 'print'])->name('transactions.print');

    // Profile kasir
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
