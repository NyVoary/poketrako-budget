<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMonthRequest;
use App\Http\Requests\UpdateMonthRequest;
use App\Http\Resources\MonthResource;
use App\Models\Month;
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

        // Créer les MonthFixedCharge records
        $this->createFixedChargeRecords($request->user(), $month);

        // Reporter les imprévus non réglés du dernier mois clôturé
        $this->carryForwardDebts($request->user(), $month);

        // Reporter le solde positif du mois précédent
        $this->carryForwardBalance($request->user(), $month);

        if ($month->transactions()->exists()) {
            $month->recalculateBalance();
        }

        $month->load('monthFixedCharges.fixedCharge.category');

        return new MonthResource($month);
    }

    public function activate(Request $request): MonthResource
    {
        $request->validate([
            'year'    => 'required|integer',
            'month'   => 'required|integer|min:1|max:12',
            'revenue' => 'required|numeric|min:0',
        ]);

        // Vérifier qu'aucun mois actif n'existe
        $hasActive = $request->user()->months()->where('status', 'active')->exists();
        if ($hasActive) {
            abort(422, 'Un mois actif existe déjà. Clôturez-le d\'abord.');
        }

        $month = $request->user()->months()->create([
            'year'    => $request->year,
            'month'   => $request->month,
            'revenue' => $request->revenue,
            'balance' => $request->revenue,
            'status'  => 'active',
        ]);

        // Créer les MonthFixedCharge records
        $this->createFixedChargeRecords($request->user(), $month);

        // Reporter les imprévus non réglés du dernier mois clôturé
        $this->carryForwardDebts($request->user(), $month);

        // Reporter le solde positif du mois précédent
        $this->carryForwardBalance($request->user(), $month);

        if ($month->transactions()->exists()) {
            $month->recalculateBalance();
        }

        $month->load('monthFixedCharges.fixedCharge.category');

        return new MonthResource($month);
    }

    public function close(Request $request, int $id): MonthResource
    {
        $request->validate([
            'revenue' => 'required|numeric|min:0',
        ]);

        $month = $request->user()->months()->findOrFail($id);

        if ($month->status !== 'active') {
            abort(422, 'Seul un mois actif peut être clôturé.');
        }

        // Clôturer le mois
        $month->update(['status' => 'closed']);

        // Calculer le mois suivant
        $nextMonth = $month->month === 12 ? 1 : $month->month + 1;
        $nextYear  = $month->month === 12 ? $month->year + 1 : $month->year;

        // Créer le nouveau mois
        $newMonth = $request->user()->months()->create([
            'year'    => $nextYear,
            'month'   => $nextMonth,
            'revenue' => $request->revenue,
            'balance' => $request->revenue,
            'status'  => 'active',
        ]);

        // Créer les MonthFixedCharge records pour le nouveau mois
        $this->createFixedChargeRecords($request->user(), $newMonth);

        // Reporter les imprévus non réglés du mois qu'on vient de clôturer
        $this->carryForwardDebts($request->user(), $newMonth, $month);

        // Reporter le solde positif du mois qu'on vient de clôturer
        $this->carryForwardBalance($request->user(), $newMonth, $month);

        if ($newMonth->transactions()->exists()) {
            $newMonth->recalculateBalance();
        }

        $newMonth->load('monthFixedCharges.fixedCharge.category');

        return new MonthResource($newMonth);
    }

    public function show(Request $request, int $id): MonthResource
    {
        $month = $request->user()->months()
            ->with('monthFixedCharges.fixedCharge.category')
            ->findOrFail($id);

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

    private function createFixedChargeRecords($user, Month $month): void
    {
        $fixedCharges = $user->fixedCharges()
            ->where('is_active', true)
            ->get();

        foreach ($fixedCharges as $charge) {
            $month->monthFixedCharges()->create([
                'fixed_charge_id' => $charge->id,
                'is_paid'         => false,
            ]);
        }
    }

    private function carryForwardDebts($user, Month $newMonth, ?Month $fromMonth = null): void
    {
        // Dettes non réglées restent dans le mois précédent.
        // Elles seront affichées comme notifications via previous_debts dans MonthResource.
        // (Anciennes données: transactions "Report :" existantes resteront telles quelles.)
    }

    private function carryForwardBalance($user, Month $newMonth, ?Month $fromMonth = null): void
    {
        $previousMonth = $fromMonth ?? $user->months()
            ->where('status', 'closed')
            ->where('id', '!=', $newMonth->id)
            ->orderByDesc('year')
            ->orderByDesc('month')
            ->first();

        if (!$previousMonth || $previousMonth->balance <= 0) {
            return;
        }

        $monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
                       'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
        $label = $monthNames[$previousMonth->month - 1] . ' ' . $previousMonth->year;

        $newMonth->transactions()->create([
            'type'             => 'income',
            'amount'           => $previousMonth->balance,
            'description'      => 'Report : Solde ' . $label,
            'date'             => now()->format('Y-m-d'),
            'is_unexpected'    => false,
            'is_settled'       => true,
            'remaining_amount' => 0,
        ]);
    }
}
