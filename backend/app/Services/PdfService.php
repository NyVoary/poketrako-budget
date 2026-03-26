<?php

namespace App\Services;

use App\Models\Month;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;

class PdfService
{
    private const MONTH_NAMES = [
        1 => 'Janvier', 2 => 'Février', 3 => 'Mars', 4 => 'Avril',
        5 => 'Mai', 6 => 'Juin', 7 => 'Juillet', 8 => 'Août',
        9 => 'Septembre', 10 => 'Octobre', 11 => 'Novembre', 12 => 'Décembre',
    ];

    private function logoBase64(): string
    {
        $path = public_path('logo.png');
        if (file_exists($path)) {
            return 'data:image/png;base64,' . base64_encode(file_get_contents($path));
        }
        return '';
    }

    public function generateEtatDeCaisse(Month $month): \Barryvdh\DomPDF\PDF
    {
        $transactions = $month->transactions()->with('category')->orderBy('date')->get();
        $totalExpenses = $transactions->where('type', 'expense')->sum('amount');
        $totalIncomes = $transactions->where('type', 'income')->sum('amount');

        return Pdf::loadView('pdf.etat-caisse', [
            'logo'          => $this->logoBase64(),
            'monthName'     => self::MONTH_NAMES[$month->month],
            'year'          => $month->year,
            'status'        => $month->status,
            'revenue'       => $month->revenue,
            'balance'       => $month->balance,
            'totalExpenses' => $totalExpenses,
            'totalIncomes'  => $totalIncomes,
            'transactions'  => $transactions,
            'generatedAt'   => Carbon::now()->format('d/m/Y à H:i'),
        ])->setPaper('a4', 'portrait');
    }

    public function generateDepensesMensuelles(Month $month): \Barryvdh\DomPDF\PDF
    {
        $expenses = $month->transactions()
            ->where('type', 'expense')
            ->with('category')
            ->orderBy('date')
            ->get();

        $byCategory = $expenses->groupBy(fn ($t) => $t->category?->name ?? 'Sans catégorie')
            ->map(fn ($group, $name) => [
                'transactions' => $group,
                'total'        => $group->sum('amount'),
            ])
            ->sortByDesc('total');

        $totalExpenses = $expenses->sum('amount');

        return Pdf::loadView('pdf.depenses-mensuelles', [
            'logo'          => $this->logoBase64(),
            'monthName'     => self::MONTH_NAMES[$month->month],
            'year'          => $month->year,
            'revenue'       => $month->revenue,
            'totalExpenses' => $totalExpenses,
            'expenseCount'  => $expenses->count(),
            'byCategory'    => $byCategory,
            'generatedAt'   => Carbon::now()->format('d/m/Y à H:i'),
        ])->setPaper('a4', 'portrait');
    }

    public function generateChargesFixes(User $user): \Barryvdh\DomPDF\PDF
    {
        $charges = $user->fixedCharges()->with('category')->orderBy('name')->get();
        $activeCharges = $charges->where('is_active', true);

        return Pdf::loadView('pdf.charges-fixes', [
            'logo'        => $this->logoBase64(),
            'charges'     => $charges,
            'activeCount' => $activeCharges->count(),
            'totalActive' => $activeCharges->sum('amount'),
            'generatedAt' => Carbon::now()->format('d/m/Y à H:i'),
        ])->setPaper('a4', 'portrait');
    }
}
