<?php

namespace App\Http\Resources;

use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MonthResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'              => $this->id,
            'year'            => $this->year,
            'month'           => $this->month,
            'revenue'         => $this->revenue,
            'balance'         => $this->balance,
            'status'          => $this->status,
            'fixed_charges'   => MonthFixedChargeResource::collection($this->whenLoaded('monthFixedCharges')),
            'previous_debts'  => $this->when(
                $this->status === 'active',
                fn() => $this->getPreviousDebts()
            ),
            'created_at'      => $this->created_at,
        ];
    }

    private function getPreviousDebts(): array
    {
        $monthNames = [
            'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
            'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
        ];

        $debts = Transaction::query()
            ->join('months', 'transactions.month_id', '=', 'months.id')
            ->where('months.user_id', $this->user_id)
            ->where('months.id', '!=', $this->id)
            ->where('transactions.is_unexpected', true)
            ->where('transactions.is_settled', false)
            ->with(['category', 'month:id,year,month'])
            ->select('transactions.*')
            ->orderByDesc('months.year')
            ->orderByDesc('months.month')
            ->get();

        return $debts->map(fn($debt) => [
            'id'               => $debt->id,
            'month_id'         => $debt->month_id,
            'description'      => $debt->description,
            'amount'           => $debt->amount,
            'remaining_amount' => $debt->remaining_amount,
            'category'         => $debt->category ? [
                'id'   => $debt->category->id,
                'name' => $debt->category->name,
            ] : null,
            'month_label'      => $monthNames[$debt->month->month - 1] . ' ' . $debt->month->year,
        ])->toArray();
    }
}
