<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\StockMovement;
use App\Models\Transaction;
use App\Models\TransactionItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class TransactionController extends Controller
{
    /**
     * Tampilan utama kasir (POS).
     */
    public function index(): Response
    {
        return Inertia::render('Cashier/POS');
    }

    /**
     * Riwayat transaksi (Admin).
     * Eager loading: user (kasir) — anti N+1.
     */
    public function history(Request $request): Response
    {
        $transactions = Transaction::with('user:id,name')
            ->when($request->input('date'), function ($q, $date) {
                $q->whereDate('created_at', $date);
            })
            ->when($request->input('status'), fn ($q, $s) => $q->where('status', $s))
            ->latest()
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Admin/Transactions/Index', [
            'transactions' => $transactions,
            'filters'      => $request->only(['date', 'status']),
        ]);
    }

    /**
     * Detail transaksi & struk.
     * Eager loading: user, items.product — anti N+1.
     */
    public function show(Transaction $transaction): Response
    {
        return Inertia::render('Admin/Transactions/Show', [
            'transaction' => $transaction->load(['user', 'items'])
        ]);
    }

    /**
     * Tampilan cetak struk untuk kasir (Thermal format).
     */
    public function print(Transaction $transaction): Response
    {
        return Inertia::render('Cashier/PrintReceipt', [
            'transaction' => $transaction->load(['user', 'items'])
        ]);
    }

    /**
     * Proses checkout POS.
     *
     * Sesuai implementation_plan.md — Alur Kasir (POS Checkout) & Anti-Race Condition:
     * Tahap 1: Validasi request (sudah di-handle di sini)
     * Tahap 2: Bungkus dalam DB::transaction
     * Tahap 3: lockForUpdate() pada setiap produk
     * Tahap 4: Final validation stok setelah lock
     * Tahap 5: Commit (potong stok, buat transaksi) atau Rollback (lempar 422)
     */
    public function checkout(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'items'                  => ['required', 'array', 'min:1'],
            'items.*.product_id'     => ['required', 'exists:products,id'],
            'items.*.quantity'       => ['required', 'integer', 'min:1'],
            'items.*.unit_price'     => ['required', 'numeric', 'min:0'],
            'items.*.discount_amount'=> ['nullable', 'numeric', 'min:0'],
            'paid_amount'            => ['required', 'numeric', 'min:0'],
            'payment_method'         => ['required', 'in:cash,transfer,qris'],
            'tax_amount'             => ['nullable', 'numeric', 'min:0'],
            'discount_amount'        => ['nullable', 'numeric', 'min:0'],
            'notes'                  => ['nullable', 'string', 'max:500'],
        ]);

        try {
            $result = DB::transaction(function () use ($validated) {
                $subtotal        = 0;
                $itemsToInsert   = [];
                $productIds      = collect($validated['items'])->pluck('product_id');

                // -------------------------------------------------------
                // TAHAP 3: lockForUpdate — Anti Race Condition
                // Mengunci baris produk di DB level, kasir lain yang
                // memproses produk yang sama akan mengantri di sini.
                // -------------------------------------------------------
                $lockedProducts = Product::whereIn('id', $productIds)
                    ->lockForUpdate()
                    ->get()
                    ->keyBy('id');

                foreach ($validated['items'] as $item) {
                    $product        = $lockedProducts->get($item['product_id']);
                    $itemDiscount   = $item['discount_amount'] ?? 0;
                    $itemSubtotal   = ($item['unit_price'] - $itemDiscount) * $item['quantity'];

                    // -------------------------------------------------------
                    // TAHAP 4: Final Validation Stok (setelah dikunci)
                    // -------------------------------------------------------
                    if ($product->stock < $item['quantity']) {
                        throw new \Exception(
                            "Stok {$product->name} tidak mencukupi. Tersisa: {$product->stock} unit.",
                            422
                        );
                    }

                    if (! $product->is_active) {
                        throw new \Exception("Produk {$product->name} tidak aktif.", 422);
                    }

                    $subtotal += $itemSubtotal;

                    $itemsToInsert[] = [
                        'product_id'      => $product->id,
                        'product_name'    => $product->name,    // snapshot
                        'product_barcode' => $product->barcode, // snapshot
                        'quantity'        => $item['quantity'],
                        'unit_price'      => $item['unit_price'],
                        'discount_amount' => $itemDiscount,
                        'subtotal'        => $itemSubtotal,
                    ];
                }

                // -------------------------------------------------------
                // TAHAP 5: COMMIT — Potong stok, buat transaksi & struk
                // -------------------------------------------------------
                $taxAmount      = $validated['tax_amount'] ?? 0;
                $discountAmount = $validated['discount_amount'] ?? 0;
                $totalAmount    = $subtotal + $taxAmount - $discountAmount;
                $paidAmount     = $validated['paid_amount'];
                $changeAmount   = $paidAmount - $totalAmount;

                if ($changeAmount < 0) {
                    throw new \Exception('Uang bayar kurang dari total transaksi.', 422);
                }

                // Buat header transaksi
                $transaction = Transaction::create([
                    'user_id'         => auth()->id(),
                    'invoice_number'  => Transaction::generateInvoiceNumber(),
                    'status'          => 'completed',
                    'subtotal'        => $subtotal,
                    'tax_amount'      => $taxAmount,
                    'discount_amount' => $discountAmount,
                    'total_amount'    => $totalAmount,
                    'paid_amount'     => $paidAmount,
                    'change_amount'   => $changeAmount,
                    'payment_method'  => $validated['payment_method'],
                    'notes'           => $validated['notes'] ?? null,
                ]);

                // Buat line items & potong stok + catat movement
                foreach ($itemsToInsert as $itemData) {
                    $transaction->items()->create($itemData);

                    $product      = $lockedProducts->get($itemData['product_id']);
                    $stockBefore  = $product->stock;
                    $stockAfter   = $stockBefore - $itemData['quantity'];

                    // Potong stok
                    $product->decrement('stock', $itemData['quantity']);

                    // Audit trail pergerakan stok (sesuai implementation_plan.md)
                    StockMovement::create([
                        'product_id'   => $product->id,
                        'user_id'      => auth()->id(),
                        'type'         => 'out',
                        'quantity'     => $itemData['quantity'],
                        'stock_before' => $stockBefore,
                        'stock_after'  => $stockAfter,
                        'notes'        => "Terjual via transaksi {$transaction->invoice_number}",
                        'reference'    => $transaction->invoice_number,
                    ]);
                }

                return $transaction->load('items');
            });

            return response()->json([
                'status'      => 200,
                'message'     => 'Transaksi berhasil.',
                'transaction' => $result,
            ]);

        } catch (\Exception $e) {
            // DB::transaction auto-rollback saat exception dilempar
            $statusCode = $e->getCode() === 422 ? 422 : 500;

            return response()->json([
                'status'  => $statusCode,
                'message' => $e->getMessage(),
            ], $statusCode);
        }
    }

    /**
     * Batalkan transaksi (Admin only).
     */
    public function cancel(Transaction $transaction): RedirectResponse
    {
        if ($transaction->status === 'cancelled') {
            return back()->with('error', 'Transaksi sudah dibatalkan.');
        }

        DB::transaction(function () use ($transaction) {
            // Kembalikan stok untuk setiap item
            foreach ($transaction->items as $item) {
                $product = Product::lockForUpdate()->find($item->product_id);
                if ($product) {
                    $stockBefore = $product->stock;
                    $product->increment('stock', $item->quantity);

                    StockMovement::create([
                        'product_id'   => $product->id,
                        'user_id'      => auth()->id(),
                        'type'         => 'in',
                        'quantity'     => $item->quantity,
                        'stock_before' => $stockBefore,
                        'stock_after'  => $stockBefore + $item->quantity,
                        'notes'        => "Stok dikembalikan dari pembatalan {$transaction->invoice_number}",
                        'reference'    => $transaction->invoice_number,
                    ]);
                }
            }

            $transaction->update(['status' => 'cancelled']);
        });

        return redirect()->route('admin.transactions.index')
            ->with('success', "Transaksi {$transaction->invoice_number} berhasil dibatalkan.");
    }
}
