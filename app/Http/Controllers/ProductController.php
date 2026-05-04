<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\Unit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    /**
     * Display a listing of products.
     * Eager loading: category & unit dimuat sekaligus (prevents N+1).
     */
    public function index(Request $request): Response
    {
        $query = Product::with(['category', 'unit']) // Eager load — anti N+1
            ->latest();

        // Filter pencarian by name atau barcode (indexed columns)
        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('barcode', 'like', "%{$search}%");
            });
        }

        // Filter kategori
        if ($categoryId = $request->input('category_id')) {
            $query->where('category_id', $categoryId);
        }

        // Filter stok rendah
        if ($request->boolean('low_stock')) {
            $query->whereColumn('stock', '<=', 'min_stock');
        }

        // Filter kadaluarsa dalam 30 hari
        if ($request->boolean('expiring_soon')) {
            $query->whereBetween('expired_at', [now(), now()->addDays(30)]);
        }

        $products   = $query->paginate(20)->withQueryString();
        $categories = Category::orderBy('name')->get(['id', 'name']);

        return Inertia::render('Admin/Products/Index', [
            'products'   => $products,
            'categories' => $categories,
            'filters'    => $request->only(['search', 'category_id', 'low_stock', 'expiring_soon']),
        ]);
    }

    /**
     * Show the form for creating a new product.
     */
    public function create(): Response
    {
        return Inertia::render('Admin/Products/Form', [
            'categories' => Category::orderBy('name')->get(['id', 'name']),
            'units'      => Unit::orderBy('name')->get(['id', 'name']),
        ]);
    }

    /**
     * Store a newly created product in storage.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'category_id'    => ['required', 'exists:categories,id'],
            'unit_id'        => ['required', 'exists:units,id'],
            'barcode'        => ['required', 'string', 'max:100', 'unique:products,barcode'],
            'sku'            => ['nullable', 'string', 'max:100', 'unique:products,sku'],
            'name'           => ['required', 'string', 'max:200'],
            'description'    => ['nullable', 'string'],
            'stock'          => ['required', 'integer', 'min:0'],
            'min_stock'      => ['required', 'integer', 'min:0'],
            'purchase_price' => ['required', 'numeric', 'min:0'],
            'selling_price'  => ['required', 'numeric', 'min:0'],
            'expired_at'     => ['nullable', 'date'],
            'is_active'      => ['boolean'],
        ]);

        DB::transaction(function () use ($validated) {
            $product = Product::create($validated);

            // Catat stok awal sebagai stock_movement (sesuai implementation_plan.md)
            if ($validated['stock'] > 0) {
                StockMovement::create([
                    'product_id'   => $product->id,
                    'user_id'      => auth()->id(),
                    'type'         => 'in',
                    'quantity'     => $validated['stock'],
                    'stock_before' => 0,
                    'stock_after'  => $validated['stock'],
                    'notes'        => 'Stok awal produk baru.',
                ]);
            }
        });

        return redirect()->route('admin.products.index')
            ->with('success', 'Produk berhasil ditambahkan.');
    }

    /**
     * Show product detail.
     * Eager load: category, unit, stockMovements.user (anti N+1).
     */
    public function show(Product $product): Response
    {
        $product->load([
            'category',
            'unit',
            'stockMovements' => fn ($q) => $q->with('user:id,name')->latest()->limit(20),
        ]);

        return Inertia::render('Admin/Products/Show', [
            'product' => $product,
        ]);
    }

    /**
     * Show the form for editing a product.
     */
    public function edit(Product $product): Response
    {
        return Inertia::render('Admin/Products/Form', [
            'product'    => $product,
            'categories' => Category::orderBy('name')->get(['id', 'name']),
            'units'      => Unit::orderBy('name')->get(['id', 'name']),
        ]);
    }

    /**
     * Update the specified product. Note: stock changes must go through
     * StockController (restock) to maintain the audit trail.
     */
    public function update(Request $request, Product $product): RedirectResponse
    {
        $validated = $request->validate([
            'category_id'    => ['required', 'exists:categories,id'],
            'unit_id'        => ['required', 'exists:units,id'],
            'barcode'        => ['required', 'string', 'max:100', Rule::unique('products', 'barcode')->ignore($product->id)],
            'sku'            => ['nullable', 'string', 'max:100', Rule::unique('products', 'sku')->ignore($product->id)],
            'name'           => ['required', 'string', 'max:200'],
            'description'    => ['nullable', 'string'],
            'min_stock'      => ['required', 'integer', 'min:0'],
            'purchase_price' => ['required', 'numeric', 'min:0'],
            'selling_price'  => ['required', 'numeric', 'min:0'],
            'expired_at'     => ['nullable', 'date'],
            'is_active'      => ['boolean'],
        ]);

        $product->update($validated);

        return redirect()->route('admin.products.index')
            ->with('success', 'Produk berhasil diperbarui.');
    }

    /**
     * Soft-delete the specified product.
     */
    public function destroy(Product $product): RedirectResponse
    {
        $product->delete(); // SoftDelete — data tetap terjaga untuk audit

        return redirect()->route('admin.products.index')
            ->with('success', 'Produk berhasil diarsipkan.');
    }

    /**
     * API endpoint: Cari produk by barcode atau nama untuk POS.
     */
    public function findByBarcode(Request $request)
    {
        $search = $request->input('barcode'); // Using same param name to avoid frontend breaking change
        
        $query = Product::with(['category:id,name', 'unit:id,name'])
            ->where('is_active', true);

        // Jika input adalah barcode persis
        $exactProduct = (clone $query)->where('barcode', $search)->first();
        if ($exactProduct) {
            return response()->json($exactProduct);
        }

        // Jika tidak ada barcode persis, cari berdasarkan nama atau barcode (LIKE)
        $products = $query->where(function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('barcode', 'like', "%{$search}%");
            })
            ->limit(10)
            ->get();

        if ($products->isEmpty()) {
            return response()->json(['message' => 'Produk tidak ditemukan.'], 404);
        }

        // Jika hanya ada 1 hasil, kembalikan objek tunggal (kompatibilitas POS)
        if ($products->count() === 1) {
            return response()->json($products->first());
        }

        // Jika banyak hasil, kembalikan array (frontend harus handle)
        return response()->json(['multiple' => true, 'data' => $products]);
    }
}
