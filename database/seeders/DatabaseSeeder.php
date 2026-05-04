<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Unit;
use App\Models\User;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\Transaction;
use App\Models\TransactionItem;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     * Menyiapkan data awal untuk development & testing.
     */
    public function run(): void
    {
        // -------------------------------------------------------
        // 1. Users: Admin & Kasir default
        // -------------------------------------------------------
        User::firstOrCreate(
            ['email' => 'admin@obatku.test'],
            [
                'name'     => 'Admin ObatKu',
                'password' => Hash::make('password'),
                'role'     => 'admin',
            ]
        );

        User::firstOrCreate(
            ['email' => 'kasir@obatku.test'],
            [
                'name'     => 'Kasir Utama',
                'password' => Hash::make('password'),
                'role'     => 'cashier',
            ]
        );

        // -------------------------------------------------------
        // 2. Master Data: Kategori Obat
        // -------------------------------------------------------
        $categories = [
            ['name' => 'Antibiotik',       'description' => 'Obat untuk membunuh atau menghambat pertumbuhan bakteri.'],
            ['name' => 'Analgesik',        'description' => 'Obat pereda nyeri (paracetamol, ibuprofen, dll).'],
            ['name' => 'Vitamin & Suplemen','description' => 'Suplemen untuk menjaga kesehatan dan imunitas.'],
            ['name' => 'Antasida',         'description' => 'Obat untuk gangguan lambung dan maag.'],
            ['name' => 'Antihistamin',     'description' => 'Obat untuk alergi.'],
            ['name' => 'Antihipertensi',   'description' => 'Obat untuk menurunkan tekanan darah tinggi.'],
            ['name' => 'Antidiabetes',     'description' => 'Obat untuk mengendalikan kadar gula darah.'],
            ['name' => 'Obat Batuk & Flu', 'description' => 'Obat untuk mengatasi gejala batuk, pilek, dan flu.'],
            ['name' => 'Lainnya',          'description' => 'Kategori umum untuk obat-obatan lainnya.'],
        ];

        foreach ($categories as $cat) {
            Category::firstOrCreate(['name' => $cat['name']], $cat);
        }

        // -------------------------------------------------------
        // 3. Master Data: Satuan Obat
        // -------------------------------------------------------
        $units = ['Tablet', 'Kapsul', 'Botol', 'Strip', 'Ampul', 'Sachet', 'Tube', 'Pcs'];

        foreach ($units as $unit) {
            Unit::firstOrCreate(['name' => $unit]);
        }

        // -------------------------------------------------------
        // 4. Dummy Data: Produk & Stok
        // -------------------------------------------------------
        $admin = User::where('email', 'admin@obatku.test')->first();
        $cashier = User::where('email', 'kasir@obatku.test')->first();

        $productNames = [
            'Paracetamol 500mg', 'Amoxicillin 500mg', 'Ibuprofen 400mg', 'Vitamin C 1000mg', 
            'Omeprazole 20mg', 'Loratadine 10mg', 'Amlodipine 5mg', 'Metformin 500mg',
            'Bodrex', 'Panadol', 'Promag', 'Decolgen', 'Sanmol', 'Imboost', 'Tolak Angin',
            'Neurobion', 'Mylanta', 'Antangin', 'OBH Combi', 'Siladex'
        ];

        $products = [];
        foreach ($productNames as $index => $name) {
            $stock = ($index % 5 === 0) ? rand(2, 5) : rand(20, 100); // Simulasi stok menipis tiap kelipatan 5
            $expiredAt = ($index % 7 === 0) ? Carbon::now()->addDays(rand(5, 20)) : Carbon::now()->addMonths(rand(3, 24)); // Simulasi expired dekat

            $product = Product::firstOrCreate(['name' => $name], [
                'category_id' => Category::inRandomOrder()->first()->id,
                'unit_id' => Unit::inRandomOrder()->first()->id,
                'barcode' => '899' . str_pad($index + 1, 9, '0', STR_PAD_LEFT),
                'sku' => 'SKU-' . str_pad($index + 1, 4, '0', STR_PAD_LEFT),
                'description' => 'Dummy obat ' . $name,
                'stock' => $stock,
                'min_stock' => 10,
                'purchase_price' => rand(5, 50) * 1000,
                'selling_price' => rand(6, 60) * 1000,
                'expired_at' => $expiredAt,
                'is_active' => true,
            ]);

            $products[] = $product;

            if ($product->wasRecentlyCreated) {
                StockMovement::create([
                    'product_id' => $product->id,
                    'user_id' => $admin->id,
                    'type' => 'in',
                    'quantity' => $stock,
                    'stock_before' => 0,
                    'stock_after' => $stock,
                    'notes' => 'Stok Awal Simulasi',
                    'reference' => 'INIT-001',
                ]);
            }
        }

        // -------------------------------------------------------
        // 5. Dummy Data: Transaksi 7 Hari Terakhir
        // -------------------------------------------------------
        if (Transaction::count() === 0) {
            for ($i = 6; $i >= 0; $i--) {
                $date = Carbon::now()->subDays($i);
                $numTransactions = rand(5, 15);

                for ($j = 0; $j < $numTransactions; $j++) {
                    $txDate = $date->copy()->addHours(rand(8, 20))->addMinutes(rand(0, 59));
                    
                    $transaction = Transaction::create([
                        'user_id' => $cashier->id,
                        'invoice_number' => 'INV-' . $txDate->format('Ymd') . '-' . str_pad(rand(1, 9999), 4, '0', STR_PAD_LEFT),
                        'total_amount' => 0,
                        'paid_amount' => 0,
                        'change_amount' => 0,
                        'payment_method' => ['cash', 'qris', 'transfer'][array_rand(['cash', 'qris', 'transfer'])],
                        'status' => 'completed',
                        'created_at' => $txDate,
                        'updated_at' => $txDate,
                    ]);

                    $numItems = rand(1, 4);
                    $totalAmount = 0;
                    
                    for ($k = 0; $k < $numItems; $k++) {
                        $product = collect($products)->random();
                        $qty = rand(1, 3);
                        $subtotal = $qty * $product->selling_price;
                        
                        TransactionItem::create([
                            'transaction_id' => $transaction->id,
                            'product_id' => $product->id,
                            'product_name' => $product->name,
                            'product_barcode' => $product->barcode,
                            'quantity' => $qty,
                            'unit_price' => $product->selling_price,
                            'subtotal' => $subtotal,
                        ]);

                        $totalAmount += $subtotal;
                    }

                    $paidAmount = ceil($totalAmount / 50000) * 50000;
                    if ($paidAmount == 0) $paidAmount = $totalAmount;

                    $transaction->update([
                        'total_amount' => $totalAmount,
                        'paid_amount' => $paidAmount,
                        'change_amount' => $paidAmount - $totalAmount,
                    ]);
                }
            }
        }
    }
}
