<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMonthRequest;
use App\Http\Requests\UpdateMonthRequest;
use App\Http\Resources\MonthResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class MonthController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $months = $request->user()->months()
            ->orderByDesc('year')
            ->orderByDesc('month')
            ->get();

        return MonthResource::collection($months);
    }

    public function store(StoreMonthRequest $request): MonthResource
    {
        // Fermer le mois actif précédent
        $request->user()->months()
            ->where('status', 'active')
            ->update(['status' => 'closed']);

        $month = $request->user()->months()->create([
            ...$request->validated(),
            'balance' => $request->revenue,
        ]);

        // Appliquer les charges fixes actives comme transactions
        $fixedCharges = $request->user()->fixedCharges()
            ->with('category')
            ->where('is_active', true)
            ->get();

        foreach ($fixedCharges as $charge) {
            $month->transactions()->create([
                'category_id' => $charge->category_id,
                'type'        => 'expense',
                'amount'      => $charge->amount,
                'description' => $charge->category->name . ' (charge fixe)',
                'date'        => now()->format('Y-m-d'),
            ]);
        }

        if ($fixedCharges->isNotEmpty()) {
            $month->recalculateBalance();
        }

        return new MonthResource($month);
    }

    public function show(Request $request, int $id): MonthResource
    {
        $month = $request->user()->months()->findOrFail($id);

        return new MonthResource($month);
    }

    public function update(UpdateMonthRequest $request, int $id): MonthResource
    {
        $month = $request->user()->months()->findOrFail($id);
        $month->update($request->validated());

        return new MonthResource($month);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $request->user()->months()->findOrFail($id)->delete();

        return response()->json(null, 204);
    }
}
