<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Tabel audit trail pergerakan stok (masuk/keluar).
     * Sesuai implementation_plan.md: Setiap penambahan stok WAJIB membuat
     * record di sini terlebih dahulu sebelum update tabel products.
     *
     * INDEX STRATEGY:
     *   - product_id : index -> frequent join ke products
     *   - type       : index -> filter IN/OUT movements
     *   - created_at : index -> date-range queries untuk laporan
     */
    public function up(): void
    {
        Schema::create('stock_movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete(); // Who did the action

            $table->enum('type', ['in', 'out']); // 'in' = restock, 'out' = sale/adjustment
            $table->unsignedInteger('quantity');
            $table->unsignedInteger('stock_before'); // Snapshot stok sebelum
            $table->unsignedInteger('stock_after');  // Snapshot stok sesudah
            $table->decimal('purchase_price', 12, 2)->nullable(); // Harga beli saat restock (type='in')
            $table->text('notes')->nullable();       // Keterangan tambahan
            $table->string('reference', 100)->nullable(); // e.g., nomor faktur supplier

            $table->timestamps();

            // Explicit indexes untuk laporan & audit
            $table->index('type');                    // Filter IN/OUT
            $table->index('created_at');             // Laporan harian/bulanan
            $table->index(['product_id', 'created_at']); // Compound: riwayat stok per produk
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stock_movements');
    }
};
