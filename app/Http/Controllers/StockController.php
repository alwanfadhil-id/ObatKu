<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class StockController extends Controller
{
    /**
     * Show restock form untuk produk tertentu.
     */
    public function create(Product $product): Response
    {
        return Inertia::render('Admin/Stock/Restock', [
            'product' => $product->load(['category:id,name', 'unit:id,name']),
        ]);
    }

    /**
     * Proses restock obat masuk.
     *
     * Sesuai implementation_plan.md - Alur Inventaris / Restock Mutlak:
     * 1. Catat record ke stock_movements DULU
     * 2. BARU update stock di products
     * Dibungkus DB::transaction untuk atomicity.
     */
    public function store(Request $request, Product $product): RedirectResponse
    {
        $validated = $request->validate([
            'quantity'       => ['required', 'integer', 'min:1'],
            'purchase_price' => ['nullable', 'numeric', 'min:0'],
            'notes'          => ['nullable', 'string', 'max:500'],
            'reference'      => ['nullable', 'string', 'max:100'],
        ]);

        DB::transaction(function () use ($validated, $product) {
            $stockBefore = $product->stock;
            $stockAfter  = $stockBefore + $validated['quantity'];

            // Step 1: Catat movement DULU (audit trail)
            StockMovement::create([
                'product_id'     => $product->id,
                'user_id'        => auth()->id(),
                'type'           => 'in',
                'quantity'       => $validated['quantity'],
                'stock_before'   => $stockBefore,
                'stock_after'    => $stockAfter,
                'purchase_price' => $validated['purchase_price'] ?? null,
                'notes'          => $validated['notes'] ?? null,
                'reference'      => $validated['reference'] ?? null,
            ]);

            // Step 2: Update stok di products
            $product->increment('stock', $validated['quantity']);

            // Update harga beli jika diisi
            if (! empty($validated['purchase_price'])) {
                $product->update(['purchase_price' => $validated['purchase_price']]);
            }
        });

        return redirect()->route('admin.products.index')
            ->with('success', "Stok {$product->name} berhasil ditambah sebanyak {$validated['quantity']} unit.");
    }

    /**
     * Riwayat pergerakan stok semua produk (laporan).
     * Eager loading: product & user (anti N+1).
     */
    public function index(Request $request): Response
    {
        $movements = StockMovement::with([
            'product' => fn($q) => $q->withTrashed()->select('id', 'name', 'barcode', 'deleted_at'),
            'user:id,name'
        ])
            ->when($request->input('type'), fn ($q, $type) => $q->where('type', $type))
            ->when($request->input('product_id'), fn ($q, $id) => $q->where('product_id', $id))
            ->latest()
            ->paginate(25)
            ->withQueryString();

        return Inertia::render('Admin/Stock/Index', [
            'movements' => $movements,
            'filters'   => $request->only(['type', 'product_id']),
        ]);
    }
}
