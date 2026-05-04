<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'description'];

    /**
     * Semua produk dalam kategori ini.
     * Eager loading wajib digunakan saat join ke products.
     */
    public function products()
    {
        return $this->hasMany(Product::class);
    }
}
