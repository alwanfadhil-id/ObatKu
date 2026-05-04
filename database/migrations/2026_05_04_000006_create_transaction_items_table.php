<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Tabel detail item per transaksi (line items di struk).
     * Menyimpan snapshot harga saat transaksi terjadi (immutable).
     *
     * INDEX STRATEGY:
     *   - transaction_id : index (via FK) -> join ke transactions
     *   - product_id     : index (via FK) -> laporan produk terlaris
     */
    public function up(): void
    {
        Schema::create('transaction_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('transaction_id')->constrained('transactions')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();

            // Snapshot data produk saat transaksi (immutable history)
            $table->string('product_name', 200); // Snapshot nama produk
            $table->string('product_barcode', 100); // Snapshot barcode
            $table->unsignedInteger('quantity');
            $table->decimal('unit_price', 12, 2);     // Harga jual saat transaksi
            $table->decimal('discount_amount', 12, 2)->default(0); // Diskon per item
            $table->decimal('subtotal', 12, 2);       // (unit_price - discount) * quantity

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('transaction_items');
    }
};
