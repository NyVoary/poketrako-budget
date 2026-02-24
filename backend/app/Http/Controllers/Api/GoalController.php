<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\FundGoalRequest;
use App\Http\Requests\StoreGoalRequest;
use App\Http\Requests\UpdateGoalRequest;
use App\Http\Resources\GoalResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class GoalController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $goals = $request->user()->goals()
            ->orderByRaw("CASE WHEN status = 'active' THEN 0 ELSE 1 END")
            ->orderBy('deadline')
            ->orderBy('name')
            ->get();

        return GoalResource::collection($goals);
    }

    public function store(StoreGoalRequest $request): GoalResource
    {
        $goal = $request->user()->goals()->create($request->validated());

        return new GoalResource($goal);
    }

    public function show(Request $request, int $id): GoalResource
    {
        $goal = $request->user()->goals()->findOrFail($id);

        return new GoalResource($goal);
    }

    public function update(UpdateGoalRequest $request, int $id): GoalResource
    {
        $goal = $request->user()->goals()->findOrFail($id);
        $goal->update($request->validated());

        return new GoalResource($goal);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $request->user()->goals()->findOrFail($id)->delete();

        return response()->json(null, 204);
    }

    public function addFunds(FundGoalRequest $request, int $id): GoalResource
    {
        $goal = $request->user()->goals()->findOrFail($id);

        if ($goal->status === 'completed') {
            return response()->json(['message' => 'Cet objectif est déjà atteint.'], 422);
        }

        $month = $request->user()->months()->where('status', 'active')->first();

        if (!$month) {
            return response()->json(['message' => 'Aucun mois actif trouvé. Créez un mois avant d\'alimenter un objectif.'], 422);
        }

        $amount = $request->validated('amount');

        DB::transaction(function () use ($goal, $month, $amount) {
            $goal->increment('current_amount', $amount);

            $month->transactions()->create([
                'type'        => 'expense',
                'amount'      => $amount,
                'category_id' => null,
                'description' => "Épargne : {$goal->name}",
                'date'        => now()->format('Y-m-d'),
            ]);

            $month->recalculateBalance();

            if ($goal->fresh()->current_amount >= $goal->target_amount) {
                $goal->update(['status' => 'completed']);
            }
        });

        return new GoalResource($goal->fresh());
    }
}
