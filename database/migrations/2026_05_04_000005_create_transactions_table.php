<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Tabel header transaksi kasir (POS).
     * Sesuai implementation_plan.md: Dibuat hanya setelah DB::commit() sukses.
     *
     * INDEX STRATEGY:
     *   - invoice_number : unique -> fast receipt lookup
     *   - user_id        : index  -> filter transaksi per kasir
     *   - created_at     : index  -> laporan harian/bulanan
     *   - status         : index  -> filter completed/cancelled
     */
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete(); // Kasir

            // Identifikasi transaksi
            $table->string('invoice_number', 50)->unique(); // INDEX: e.g., INV-20260504-0001
            $table->enum('status', ['completed', 'cancelled'])->default('completed');

            // Kalkulasi harga
            $table->decimal('subtotal', 14, 2)->default(0);
            $table->decimal('tax_amount', 14, 2)->default(0);
            $table->decimal('discount_amount', 14, 2)->default(0);
            $table->decimal('total_amount', 14, 2)->default(0);  // Grand total
            $table->decimal('paid_amount', 14, 2)->default(0);   // Uang yang dibayar
            $table->decimal('change_amount', 14, 2)->default(0); // Uang kembalian

            $table->enum('payment_method', ['cash', 'transfer', 'qris'])->default('cash');
            $table->text('notes')->nullable();

            $table->timestamps();

            // Explicit indexes untuk laporan & filter
            $table->index('status');                        // Filter completed/cancelled
            $table->index('created_at');                   // Laporan harian/bulanan
            $table->index(['user_id', 'created_at']);      // Compound: laporan per kasir per hari
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};
