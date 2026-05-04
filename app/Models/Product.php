<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'category_id',
        'unit_id',
        'barcode',
        'sku',
        'name',
        'description',
        'stock',
        'min_stock',
        'purchase_price',
        'selling_price',
        'expired_at',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'expired_at'     => 'date',
            'is_active'      => 'boolean',
            'purchase_price' => 'decimal:2',
            'selling_price'  => 'decimal:2',
        ];
    }

    // -------------------------------------------------------
    // Relationships — ALWAYS use with() to prevent N+1
    // -------------------------------------------------------

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function unit()
    {
        return $this->belongsTo(Unit::class);
    }

    public function stockMovements()
    {
        return $this->hasMany(StockMovement::class);
    }

    public function transactionItems()
    {
        return $this->hasMany(TransactionItem::class);
    }

    // -------------------------------------------------------
    // Helper / Business Logic
    // -------------------------------------------------------

    /**
     * Cek apakah stok di bawah minimum.
     */
    public function isLowStock(): bool
    {
        return $this->stock <= $this->min_stock;
    }

    /**
     * Cek apakah obat sudah/mendekati kadaluarsa (dalam 30 hari).
     */
    public function isExpiringSoon(int $days = 30): bool
    {
        if (! $this->expired_at) {
            return false;
        }

        return $this->expired_at->diffInDays(now()) <= $days && $this->expired_at->isFuture();
    }

    /**
     * Cek apakah obat sudah kadaluarsa.
     */
    public function isExpired(): bool
    {
        return $this->expired_at && $this->expired_at->isPast();
    }
}
