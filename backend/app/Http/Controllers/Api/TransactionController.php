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

        if ($month->status === 'closed') {
            return response()->json(['message' => 'Ce mois est clôturé, aucune modification possible.'], 403);
        }

        $month->transactions()->findOrFail($id)->delete();
        $month->recalculateBalance();

        return response()->json(null, 204);
    }

    public function settle(Request $request, int $monthId, int $id): TransactionResource|JsonResponse
    {
        $request->validate([
            'amount' => 'required|numeric|gt:0',
        ]);

        $month = $request->user()->months()->findOrFail($monthId);

        if ($month->status === 'closed') {
            return response()->json(['message' => 'Ce mois est clôturé, aucune modification possible.'], 403);
        }

        $transaction = $month->transactions()->findOrFail($id);

        if (!$transaction->is_unexpected || $transaction->is_settled) {
            return response()->json(['message' => 'Cette transaction ne peut pas être réglée.'], 422);
        }

        $amount = $request->input('amount');

        $transaction->remaining_amount = max(0, $transaction->remaining_amount - $amount);

        if ($transaction->remaining_amount <= 0) {
            $transaction->is_settled = true;
            $transaction->remaining_amount = 0;
        }

        $transaction->save();
        $month->recalculateBalance();

        $transaction->load('category');

        return new TransactionResource($transaction);
    }

    public function ignore(Request $request, int $monthId, int $id): TransactionResource|JsonResponse
    {
        $month = $request->user()->months()->findOrFail($monthId);

        $transaction = $month->transactions()->findOrFail($id);

        if (!$transaction->is_unexpected || $transaction->is_settled) {
            return response()->json(['message' => 'Cette transaction ne peut pas être ignorée.'], 422);
        }

        // Marquer comme réglé sans créer de dépense
        $transaction->is_settled = true;
        $transaction->remaining_amount = 0;
        $transaction->save();

        $transaction->load('category');

        return new TransactionResource($transaction);
    }
}
