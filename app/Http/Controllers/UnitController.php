<?php

namespace App\Http\Controllers;

use App\Models\Unit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class UnitController extends Controller
{
    public function index(): Response
    {
        $units = Unit::orderBy('name')
            ->withCount('products')
            ->paginate(15);

        return Inertia::render('Admin/Units/Index', [
            'units' => $units,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:50', 'unique:units,name'],
        ]);

        Unit::create($validated);

        return redirect()->route('admin.units.index')
            ->with('success', 'Satuan berhasil ditambahkan.');
    }

    public function update(Request $request, Unit $unit): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:50', Rule::unique('units', 'name')->ignore($unit->id)],
        ]);

        $unit->update($validated);

        return redirect()->route('admin.units.index')
            ->with('success', 'Satuan berhasil diperbarui.');
    }

    public function destroy(Unit $unit): RedirectResponse
    {
        if ($unit->products()->exists()) {
            return back()->with('error', 'Satuan tidak bisa dihapus karena masih digunakan oleh produk.');
        }

        $unit->delete();

        return redirect()->route('admin.units.index')
            ->with('success', 'Satuan berhasil dihapus.');
    }
}
