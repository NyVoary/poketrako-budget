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
            'revenue_details' => $this->getRevenueDetails(),
            'created_at'      => $this->created_at,
        ];
    }

    private function getPreviousDebts(): array
    {
        $monthNames = $this->getMonthNames();
        $debts = collect();

        // 1. Imprévus non réglés des mois précédents
        $unexpectedDebts = Transaction::query()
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

        foreach ($unexpectedDebts as $debt) {
            $debts->push([
                'id'               => $debt->id,
                'debt_type'        => 'unexpected',
                'month_id'         => $debt->month_id,
                'description'      => $debt->description,
                'amount'           => $debt->amount,
                'remaining_amount' => $debt->remaining_amount,
                'category'         => $debt->category ? [
                    'id'   => $debt->category->id,
                    'name' => $debt->category->name,
                ] : null,
                'month_label'      => $monthNames[$debt->month->month - 1] . ' ' . $debt->month->year,
            ]);
        }

        // 2. Charges fixes impayées des mois précédents clôturés
        $unpaidCharges = \App\Models\MonthFixedCharge::query()
            ->join('months', 'month_fixed_charges.month_id', '=', 'months.id')
            ->where('months.user_id', $this->user_id)
            ->where('months.id', '!=', $this->id)
            ->where('months.status', 'closed')
            ->where('month_fixed_charges.is_paid', false)
            ->with(['fixedCharge.category', 'month:id,year,month'])
            ->select('month_fixed_charges.*')
            ->orderByDesc('months.year')
            ->orderByDesc('months.month')
            ->get();

        foreach ($unpaidCharges as $mfc) {
            $charge = $mfc->fixedCharge;
            $debts->push([
                'id'               => $mfc->id,
                'debt_type'        => 'fixed_charge',
                'month_id'         => $mfc->month_id,
                'description'      => $charge->name . ' (charge fixe)',
                'amount'           => $charge->amount,
                'remaining_amount' => $charge->amount,
                'category'         => $charge->category ? [
                    'id'   => $charge->category->id,
                    'name' => $charge->category->name,
                ] : null,
                'month_label'      => $monthNames[$mfc->month->month - 1] . ' ' . $mfc->month->year,
            ]);
        }

        return $debts->toArray();
    }

    private function getRevenueDetails(): array
    {
        $transactions = $this->transactions()
            ->where('type', 'income')
            ->with('category')
            ->orderByDesc('date')
            ->get();

        $carryForward = [];
        $exceptionalIncomes = [];

        foreach ($transactions as $tx) {
            $item = [
                'id'          => $tx->id,
                'amount'      => $tx->amount,
                'description' => $tx->description,
                'date'        => $tx->date,
                'category'    => $tx->category ? [
                    'id'   => $tx->category->id,
                    'name' => $tx->category->name,
                ] : null,
            ];

            if (str_starts_with($tx->description ?? '', 'Report :')) {
                $carryForward[] = $item;
            } else {
                $exceptionalIncomes[] = $item;
            }
        }

        return [
            'base_revenue'        => $this->revenue,
            'carry_forward'       => $carryForward,
            'exceptional_incomes' => $exceptionalIncomes,
        ];
    }

    private function getMonthNames(): array
    {
        return [
            'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
            'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
        ];
    }
}
