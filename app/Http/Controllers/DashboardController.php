<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Transaction;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Admin dashboard — ringkasan KPI apotek hari ini.
     * Semua query menggunakan indexed columns untuk performa.
     */
    public function index(): Response
    {
        // KPI hari ini
        $today = now()->toDateString();

        $todaySales = Transaction::where('status', 'completed')
            ->whereDate('created_at', $today)
            ->sum('total_amount');

        $todayTransactionCount = Transaction::where('status', 'completed')
            ->whereDate('created_at', $today)
            ->count();

        // Stok rendah — pakai indexed column
        $lowStockCount = Product::whereColumn('stock', '<=', 'min_stock')
            ->where('is_active', true)
            ->count();

        // Produk kadaluarsa dalam 30 hari
        $expiringCount = Product::where('is_active', true)
            ->whereBetween('expired_at', [now(), now()->addDays(30)])
            ->count();

        // 5 produk stok paling rendah (untuk alert)
        $lowStockProducts = Product::with(['category:id,name', 'unit:id,name'])
            ->whereColumn('stock', '<=', 'min_stock')
            ->where('is_active', true)
            ->orderBy('stock')
            ->limit(5)
            ->get();

        // Penjualan 7 hari terakhir untuk chart
        $weeklySales = Transaction::select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('SUM(total_amount) as total'),
                DB::raw('COUNT(*) as count')
            )
            ->where('status', 'completed')
            ->whereBetween('created_at', [now()->subDays(6)->startOfDay(), now()->endOfDay()])
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'today_sales'            => $todaySales,
                'today_transaction_count'=> $todayTransactionCount,
                'low_stock_count'        => $lowStockCount,
                'expiring_count'         => $expiringCount,
            ],
            'low_stock_products' => $lowStockProducts,
            'weekly_sales'       => $weeklySales,
        ]);
    }
}
