<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Dépenses mensuelles - {{ $monthName }} {{ $year }}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #333; padding: 30px; }
        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 15px; margin-bottom: 20px; }
        .header h1 { font-size: 20px; margin-bottom: 4px; }
        .header h2 { font-size: 14px; font-weight: normal; color: #555; }
        .header .date { font-size: 10px; color: #777; margin-top: 6px; }
        .category-section { margin-bottom: 18px; }
        .category-title { font-size: 12px; font-weight: bold; background: #f5f5f5; padding: 6px 10px; margin-bottom: 4px; border-left: 3px solid #333; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
        th { background: #555; color: #fff; padding: 5px 8px; text-align: left; font-size: 10px; }
        td { padding: 4px 8px; border-bottom: 1px solid #eee; font-size: 10px; }
        tr:nth-child(even) { background: #fafafa; }
        .amount { text-align: right; }
        .subtotal { font-weight: bold; background: #f0f0f0 !important; border-top: 1px solid #999; }
        .grand-total { margin-top: 20px; padding: 12px; background: #333; color: #fff; font-size: 14px; text-align: right; }
        .grand-total span { font-weight: bold; }
        .footer { margin-top: 30px; text-align: center; font-size: 9px; color: #999; border-top: 1px solid #ddd; padding-top: 10px; }
        .summary { margin-bottom: 20px; }
        .summary td { padding: 6px 10px; }
        .summary .label { font-weight: bold; width: 200px; background: #f5f5f5; }
        .summary .value { text-align: right; }
    </style>
</head>
<body>
    <div class="header">
        <h1>FACTURE DES DÉPENSES MENSUELLES</h1>
        <h2>{{ $monthName }} {{ $year }}</h2>
        <div class="date">Généré le {{ $generatedAt }}</div>
    </div>

    <table class="summary">
        <tr>
            <td class="label">Revenu du mois</td>
            <td class="value">{{ number_format($revenue, 2, ',', ' ') }} Ar</td>
        </tr>
        <tr>
            <td class="label">Total des dépenses</td>
            <td class="value" style="color: #c62828; font-weight: bold;">{{ number_format($totalExpenses, 2, ',', ' ') }} Ar</td>
        </tr>
        <tr>
            <td class="label">Nombre de dépenses</td>
            <td class="value">{{ $expenseCount }}</td>
        </tr>
    </table>

    @foreach($byCategory as $categoryName => $group)
    <div class="category-section">
        <div class="category-title">{{ $categoryName }} ({{ count($group['transactions']) }})</div>
        <table>
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Description</th>
                    <th class="amount">Montant</th>
                </tr>
            </thead>
            <tbody>
                @foreach($group['transactions'] as $t)
                <tr>
                    <td>{{ \Carbon\Carbon::parse($t->date)->format('d/m/Y') }}</td>
                    <td>
                        {{ $t->description ?? '-' }}
                        @if($t->is_unexpected)
                            <span style="color: #e65100; font-size: 9px;">(Imprévu)</span>
                        @endif
                    </td>
                    <td class="amount">{{ number_format($t->amount, 2, ',', ' ') }} Ar</td>
                </tr>
                @endforeach
                <tr class="subtotal">
                    <td colspan="2">Sous-total {{ $categoryName }}</td>
                    <td class="amount">{{ number_format($group['total'], 2, ',', ' ') }} Ar</td>
                </tr>
            </tbody>
        </table>
    </div>
    @endforeach

    <div class="grand-total">
        TOTAL GÉNÉRAL DES DÉPENSES : <span>{{ number_format($totalExpenses, 2, ',', ' ') }} Ar</span>
    </div>

    <div class="footer">
        Poketrako — Facture des dépenses {{ $monthName }} {{ $year }}
    </div>
</body>
</html>
