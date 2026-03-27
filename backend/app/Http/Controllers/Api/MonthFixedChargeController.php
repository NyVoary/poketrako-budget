<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\MonthFixedChargeResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class MonthFixedChargeController extends Controller
{
    public function index(Request $request, int $monthId): AnonymousResourceCollection
    {
        $month = $request->user()->months()->findOrFail($monthId);

        $charges = $month->monthFixedCharges()
            ->with('fixedCharge.category')
            ->get();

        return MonthFixedChargeResource::collection($charges);
    }

    public function pay(Request $request, int $monthId, int $fixedChargeId): MonthFixedChargeResource
    {
        $month = $request->user()->months()->findOrFail($monthId);

        if ($month->status !== 'active') {
            abort(403, 'Ce mois est clôturé.');
        }

        $mfc = $month->monthFixedCharges()
            ->with('fixedCharge.category')
            ->where('fixed_charge_id', $fixedChargeId)
            ->firstOrFail();

        if ($mfc->is_paid) {
            abort(422, 'Cette charge est déjà réglée.');
        }

        $charge = $mfc->fixedCharge;

        // Créer la transaction expense
        $transaction = $month->transactions()->create([
            'category_id' => $charge->category_id,
            'type'        => 'expense',
            'amount'      => $charge->amount,
            'description' => $charge->name . ' (charge fixe)',
            'date'        => now()->format('Y-m-d'),
        ]);

        $mfc->update([
            'is_paid'        => true,
            'transaction_id' => $transaction->id,
        ]);

        $month->recalculateBalance();

        $mfc->load('fixedCharge.category');

        return new MonthFixedChargeResource($mfc);
    }

    public function ignore(Request $request, int $monthId, int $fixedChargeId): MonthFixedChargeResource
    {
        $month = $request->user()->months()->findOrFail($monthId);

        $mfc = $month->monthFixedCharges()
            ->with('fixedCharge.category')
            ->where('fixed_charge_id', $fixedChargeId)
            ->firstOrFail();

        if ($mfc->is_paid) {
            abort(422, 'Cette charge est déjà réglée.');
        }

        // Marquer comme payé sans créer de transaction (ignorer la dette)
        $mfc->update(['is_paid' => true]);

        $mfc->load('fixedCharge.category');

        return new MonthFixedChargeResource($mfc);
    }

    public function unpay(Request $request, int $monthId, int $fixedChargeId): MonthFixedChargeResource
    {
        $month = $request->user()->months()->findOrFail($monthId);

        if ($month->status !== 'active') {
            abort(403, 'Ce mois est clôturé.');
        }

        $mfc = $month->monthFixedCharges()
            ->with('fixedCharge.category')
            ->where('fixed_charge_id', $fixedChargeId)
            ->firstOrFail();

        if (!$mfc->is_paid) {
            abort(422, 'Cette charge n\'est pas encore réglée.');
        }

        // Supprimer la transaction liée
        if ($mfc->transaction_id) {
            $month->transactions()->where('id', $mfc->transaction_id)->delete();
        }

        $mfc->update([
            'is_paid'        => false,
            'transaction_id' => null,
        ]);

        $month->recalculateBalance();

        $mfc->load('fixedCharge.category');

        return new MonthFixedChargeResource($mfc);
    }
}
