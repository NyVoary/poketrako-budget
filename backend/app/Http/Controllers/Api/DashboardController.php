<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\EventResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function currentMonth(Request $request): JsonResponse
    {
        $month = $request->user()->months()
            ->where('status', 'active')
            ->first();

        if (!$month) {
            return response()->json(['message' => 'Aucun mois actif.'], 404);
        }

        $transactions = $month->transactions()->with('category')->get();

        $totalExpenses = $transactions->where('type', 'expense')->sum('amount');
        $totalIncomes  = $transactions->where('type', 'income')->sum('amount');

        $byCategory = $transactions
            ->where('type', 'expense')
            ->groupBy(fn ($t) => $t->category?->name ?? 'Sans catégorie')
            ->map(fn ($group, $name) => [
                'name'   => $name,
                'amount' => round($group->sum('amount'), 2),
            ])
            ->sortByDesc('amount')
            ->values();

        $fixedChargesTotal = $request->user()->fixedCharges()
            ->where('is_active', true)
            ->sum('amount');

        // Event forecasts: upcoming/in_progress events with budget
        $upcomingEvents = $request->user()->events()
            ->whereIn('status', ['upcoming', 'in_progress'])
            ->whereNotNull('estimated_budget')
            ->where('estimated_budget', '>', 0)
            ->with(['category'])
            ->withSum('transactions', 'amount')
            ->orderBy('start_date')
            ->get();

        $eventForecasts = $upcomingEvents->map(fn ($event) => [
            'id'                  => $event->id,
            'name'                => $event->name,
            'start_date'          => $event->start_date->format('Y-m-d'),
            'end_date'            => $event->end_date?->format('Y-m-d'),
            'estimated_budget'    => (float) $event->estimated_budget,
            'actual_spent'        => (float) ($event->transactions_sum_amount ?? 0),
            'monthly_reservation' => $event->monthly_reservation,
            'category'            => $event->category ? ['id' => $event->category->id, 'name' => $event->category->name] : null,
            'status'              => $event->status,
        ])->filter(fn ($f) => $f['monthly_reservation'] > 0)->values();

        $totalReserved = $eventForecasts->sum('monthly_reservation');

        return response()->json([
            'month' => [
                'id'      => $month->id,
                'year'    => $month->year,
                'month'   => $month->month,
                'revenue' => $month->revenue,
                'balance' => $month->balance,
            ],
            'total_expenses'      => round($totalExpenses, 2),
            'total_incomes'       => round($totalIncomes, 2),
            'transaction_count'   => $transactions->count(),
            'fixed_charges_total' => round($fixedChargesTotal, 2),
            'by_category'         => $byCategory,
            'event_forecasts'     => $eventForecasts,
            'total_reserved'      => round($totalReserved, 2),
            'available_balance'   => round($month->balance - $totalReserved, 2),
        ]);
    }

    public function evolution(Request $request): JsonResponse
    {
        $count = min((int) $request->query('months', 6), 24);

        $months = $request->user()->months()
            ->orderByDesc('year')
            ->orderByDesc('month')
            ->limit($count)
            ->get();

        $data = $months->map(function ($month) {
            $expenses = $month->transactions()->where('type', 'expense')->sum('amount');
            $incomes  = $month->transactions()->where('type', 'income')->sum('amount');

            return [
                'year'           => $month->year,
                'month'          => $month->month,
                'label'          => str_pad($month->month, 2, '0', STR_PAD_LEFT) . '/' . $month->year,
                'revenue'        => round($month->revenue, 2),
                'total_expenses' => round($expenses, 2),
                'total_incomes'  => round($incomes, 2),
                'balance'        => round($month->balance, 2),
            ];
        })->reverse()->values();

        return response()->json(['data' => $data]);
    }

    public function comparison(Request $request): JsonResponse
    {
        $month = $request->user()->months()
            ->where('status', 'active')
            ->first();

        if (!$month) {
            return response()->json(['message' => 'Aucun mois actif.'], 404);
        }

        $fixedCharges = $request->user()->fixedCharges()
            ->where('is_active', true)
            ->with('category')
            ->get();

        $expenses = $month->transactions()
            ->where('type', 'expense')
            ->with('category')
            ->get();

        $categories = [];

        foreach ($fixedCharges as $fc) {
            $catName = $fc->category?->name ?? 'Sans catégorie';
            if (!isset($categories[$catName])) {
                $categories[$catName] = ['name' => $catName, 'planned' => 0, 'actual' => 0];
            }
            $categories[$catName]['planned'] += $fc->amount;
        }

        foreach ($expenses as $exp) {
            $catName = $exp->category?->name ?? 'Sans catégorie';
            if (!isset($categories[$catName])) {
                $categories[$catName] = ['name' => $catName, 'planned' => 0, 'actual' => 0];
            }
            $categories[$catName]['actual'] += $exp->amount;
        }

        $result = collect($categories)->map(fn ($item) => [
            'name'    => $item['name'],
            'planned' => round($item['planned'], 2),
            'actual'  => round($item['actual'], 2),
        ])->sortByDesc('actual')->values();

        return response()->json(['data' => $result]);
    }
}
