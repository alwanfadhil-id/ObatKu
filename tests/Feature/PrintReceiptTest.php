<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Transaction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PrintReceiptTest extends TestCase
{
    use RefreshDatabase;

    public function test_cashier_can_access_print_receipt_view()
    {
        $cashier = User::factory()->create(['role' => 'cashier']);
        
        $transaction = Transaction::create([
            'user_id' => $cashier->id,
            'invoice_number' => 'INV-TEST-001',
            'total_amount' => 10000,
            'paid_amount' => 10000,
            'change_amount' => 0,
            'payment_method' => 'cash',
            'status' => 'completed',
        ]);

        $response = $this->actingAs($cashier)->get(route('cashier.transactions.print', $transaction->id));
        $response->assertStatus(200);
    }
}
