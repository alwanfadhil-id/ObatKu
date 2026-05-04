<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Tabel utama produk/obat.
     * INDEX STRATEGY (sesuai implementation_plan.md):
     *   - barcode  : unique index  -> fast POS scan lookup
     *   - name     : index         -> fast search by product name
     *   - expired_at: index        -> fast expiry monitoring queries
     *   - stock    : index         -> fast low-stock filter queries
     */
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained('categories')->cascadeOnDelete();
            $table->foreignId('unit_id')->constrained('units')->cascadeOnDelete();

            // Kolom utama produk
            $table->string('barcode', 100)->unique();    // INDEX: POS scan lookup
            $table->string('sku', 100)->unique()->nullable();
            $table->string('name', 200);                // INDEX: nama obat
            $table->text('description')->nullable();

            // Harga & stok
            $table->unsignedInteger('stock')->default(0);   // INDEX: low-stock filter
            $table->unsignedInteger('min_stock')->default(5); // Alert threshold
            $table->decimal('purchase_price', 12, 2)->default(0); // Harga beli
            $table->decimal('selling_price', 12, 2)->default(0);  // Harga jual

            // Expiry - WAJIB diindex untuk monitoring
            $table->date('expired_at')->nullable();         // INDEX: expiry monitoring

            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();

            // Explicit indexes sesuai implementation_plan.md
            $table->index('name');           // Fast search by product name
            $table->index('expired_at');     // Fast expiry monitoring
            $table->index('stock');          // Fast low-stock filter
            $table->index('is_active');      // Frequently filtered by active status
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
