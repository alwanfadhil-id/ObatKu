<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Transaction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReportTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_reports()
    {
        $admin = User::factory()->create(['role' => 'admin']);
        
        $response = $this->actingAs($admin)->get(route('admin.reports.index'));
        $response->assertStatus(200);
    }

    public function test_cashier_cannot_view_reports()
    {
        $cashier = User::factory()->create(['role' => 'cashier']);
        
        $response = $this->actingAs($cashier)->get(route('admin.reports.index'));
        $response->assertStatus(403);
    }
}
