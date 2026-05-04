<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Carbon\Carbon;

class ReportController extends Controller
{
    public function index(Request $request): Response
    {
        $period = $request->get('period', 'daily'); // 'daily' or 'monthly'
        $month = $request->get('month', date('Y-m'));

        $query = Transaction::where('status', 'completed');

        if ($period === 'monthly') {
            $year = substr($month, 0, 4);
            $query->whereYear('created_at', $year);
            // Group by month
            $sales = $query->selectRaw('DATE_FORMAT(created_at, "%Y-%m") as date, SUM(total_amount) as total, COUNT(id) as count')
                ->groupBy('date')
                ->orderBy('date', 'desc')
                ->get();
        } else {
            // Daily for the selected month
            $year = substr($month, 0, 4);
            $mon = substr($month, 5, 2);
            $query->whereYear('created_at', $year)->whereMonth('created_at', $mon);
            
            $sales = $query->selectRaw('DATE(created_at) as date, SUM(total_amount) as total, COUNT(id) as count')
                ->groupBy('date')
                ->orderBy('date', 'desc')
                ->get();
        }

        $totalRevenue = $sales->sum('total');
        $totalTransactions = $sales->sum('count');

        // Top Selling Products this period
        $startDate = $period === 'daily' ? Carbon::parse($month)->startOfMonth() : Carbon::parse($month)->startOfYear();
        $endDate = $period === 'daily' ? Carbon::parse($month)->endOfMonth() : Carbon::parse($month)->endOfYear();

        $topProducts = \DB::table('transaction_items')
            ->join('transactions', 'transaction_items.transaction_id', '=', 'transactions.id')
            ->where('transactions.status', 'completed')
            ->whereBetween('transactions.created_at', [$startDate, $endDate])
            ->selectRaw('transaction_items.product_name, SUM(transaction_items.quantity) as qty, SUM(transaction_items.subtotal) as revenue')
            ->groupBy('transaction_items.product_name', 'transaction_items.product_id') // Group by ID also in case of name change
            ->orderByDesc('qty')
            ->limit(5)
            ->get();

        return Inertia::render('Admin/Reports/Index', [
            'sales' => $sales,
            'summary' => [
                'revenue' => $totalRevenue,
                'transactions' => $totalTransactions,
                'period' => $period,
                'month' => $month,
            ],
            'topProducts' => $topProducts,
        ]);
    }
}
