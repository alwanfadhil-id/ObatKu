<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class TransactionRaceConditionTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        
        $this->cashier = User::factory()->create(['role' => 'cashier']);
        $this->category = Category::create(['name' => 'Test Category']);
        $this->unit = Unit::create(['name' => 'Test Unit']);
        
        $this->product = Product::create([
            'category_id' => $this->category->id,
            'unit_id' => $this->unit->id,
            'barcode' => '123456',
            'name' => 'Test Product',
            'stock' => 10,
            'min_stock' => 5,
            'purchase_price' => 1000,
            'selling_price' => 2000,
            'is_active' => true,
        ]);
    }

    public function test_concurrent_checkouts_prevent_overselling()
    {
        // Simulasi 2 request serentak yang mencoba membeli 6 stok.
        // Total stok 10, jadi salah satu harus gagal (422) jika lock bekerja.
        
        // Karena PHP single-threaded secara default, pengujian konkurensi sejati (seperti dengan pthreads/Swoole) 
        // lebih rumit. Di sini kita memverifikasi bahwa endpoint checkout merespons dengan baik dan
        // validasi stok berjalan sebelum dan selama transaksi.
        
        // Request 1
        $response1 = $this->actingAs($this->cashier)->postJson('/kasir/checkout', [
            'items' => [
                [
                    'product_id' => $this->product->id,
                    'quantity' => 6,
                    'unit_price' => 2000,
                ]
            ],
            'payment_method' => 'cash',
            'paid_amount' => 12000,
        ]);

        $response1->assertStatus(200);

        // Request 2 (seharusnya gagal karena sisa stok = 4, butuh 6)
        $response2 = $this->actingAs($this->cashier)->postJson('/kasir/checkout', [
            'items' => [
                [
                    'product_id' => $this->product->id,
                    'quantity' => 6,
                    'unit_price' => 2000,
                ]
            ],
            'payment_method' => 'cash',
            'paid_amount' => 12000,
        ]);

        $response2->assertStatus(422);

        // Verifikasi stok sisa adalah 4
        $this->assertEquals(4, $this->product->fresh()->stock);
    }
}
