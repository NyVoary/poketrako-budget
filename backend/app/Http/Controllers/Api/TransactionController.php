<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTransactionRequest;
use App\Http\Requests\UpdateTransactionRequest;
use App\Http\Resources\TransactionResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class TransactionController extends Controller
{
    public function index(Request $request, int $monthId): AnonymousResourceCollection
    {
        $month = $request->user()->months()->findOrFail($monthId);

        $transactions = $month->transactions()
            ->with('category')
            ->orderByDesc('date')
            ->get();

        return TransactionResource::collection($transactions);
    }

    public function store(StoreTransactionRequest $request, int $monthId): TransactionResource
    {
        $month = $request->user()->months()->findOrFail($monthId);

        $transaction = $month->transactions()->create($request->validated());
        $month->recalculateBalance();

        $transaction->load('category');

        return new TransactionResource($transaction);
    }

    public function update(UpdateTransactionRequest $request, int $monthId, int $id): TransactionResource
    {
        $month = $request->user()->months()->findOrFail($monthId);
        $transaction = $month->transactions()->findOrFail($id);

        $transaction->update($request->validated());
        $month->recalculateBalance();

        $transaction->load('category');

        return new TransactionResource($transaction);
    }

    public function destroy(Request $request, int $monthId, int $id): JsonResponse
    {
        $month = $request->user()->months()->findOrFail($monthId);
        $month->transactions()->findOrFail($id)->delete();
        $month->recalculateBalance();

        return response()->json(null, 204);
    }
}
