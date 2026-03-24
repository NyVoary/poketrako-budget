<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>État de caisse - {{ $monthName }} {{ $year }}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #333; padding: 30px; }
        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 15px; margin-bottom: 20px; }
        .header h1 { font-size: 20px; margin-bottom: 4px; }
        .header h2 { font-size: 14px; font-weight: normal; color: #555; }
        .header .date { font-size: 10px; color: #777; margin-top: 6px; }
        .stats { width: 100%; margin-bottom: 25px; }
        .stats td { padding: 8px 12px; }
        .stats .label { font-weight: bold; width: 200px; background: #f5f5f5; }
        .stats .value { text-align: right; }
        .stats .positive { color: #2e7d32; }
        .stats .negative { color: #c62828; }
        h3 { font-size: 13px; margin: 20px 0 8px; padding-bottom: 4px; border-bottom: 1px solid #ccc; }
        table.transactions { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
        table.transactions th { background: #333; color: #fff; padding: 6px 8px; text-align: left; font-size: 10px; }
        table.transactions td { padding: 5px 8px; border-bottom: 1px solid #ddd; font-size: 10px; }
        table.transactions tr:nth-child(even) { background: #fafafa; }
        .amount { text-align: right; }
        .expense { color: #c62828; }
        .income { color: #2e7d32; }
        .total-row { font-weight: bold; background: #f0f0f0 !important; border-top: 2px solid #333; }
        .footer { margin-top: 30px; text-align: center; font-size: 9px; color: #999; border-top: 1px solid #ddd; padding-top: 10px; }
        .badge { display: inline-block; padding: 2px 8px; border-radius: 3px; font-size: 9px; font-weight: bold; }
        .badge-active { background: #e8f5e9; color: #2e7d32; }
        .badge-closed { background: #fce4ec; color: #c62828; }
    </style>
</head>
<body>
    <div class="header">
        <h1>ÉTAT DE CAISSE</h1>
        <h2>{{ $monthName }} {{ $year }}
            <span class="badge {{ $status === 'active' ? 'badge-active' : 'badge-closed' }}">
                {{ $status === 'active' ? 'Actif' : 'Clôturé' }}
            </span>
        </h2>
        <div class="date">Généré le {{ $generatedAt }}</div>
    </div>

    <table class="stats">
        <tr>
            <td class="label">Revenu</td>
            <td class="value">{{ number_format($revenue, 2, ',', ' ') }} Ar</td>
        </tr>
        <tr>
            <td class="label">Total des dépenses</td>
            <td class="value expense">- {{ number_format($totalExpenses, 2, ',', ' ') }} Ar</td>
        </tr>
        <tr>
            <td class="label">Revenus additionnels</td>
            <td class="value income">+ {{ number_format($totalIncomes, 2, ',', ' ') }} Ar</td>
        </tr>
        <tr>
            <td class="label" style="font-size: 13px;">Solde restant</td>
            <td class="value {{ $balance >= 0 ? 'positive' : 'negative' }}" style="font-size: 13px; font-weight: bold;">
                {{ number_format($balance, 2, ',', ' ') }} Ar
            </td>
        </tr>
    </table>

    <h3>Transactions ({{ count($transactions) }})</h3>
    @if(count($transactions) > 0)
    <table class="transactions">
        <thead>
            <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Catégorie</th>
                <th>Type</th>
                <th class="amount">Montant</th>
            </tr>
        </thead>
        <tbody>
            @foreach($transactions as $t)
            <tr>
                <td>{{ \Carbon\Carbon::parse($t->date)->format('d/m/Y') }}</td>
                <td>
                    {{ $t->description ?? '-' }}
                    @if($t->is_unexpected)
                        <span style="color: #e65100; font-size: 9px;">(Imprévu{{ !$t->is_settled ? ' - Non réglé' : '' }})</span>
                    @endif
                </td>
                <td>{{ $t->category?->name ?? '-' }}</td>
                <td>{{ $t->type === 'expense' ? 'Dépense' : 'Revenu' }}</td>
                <td class="amount {{ $t->type === 'expense' ? 'expense' : 'income' }}">
                    {{ $t->type === 'expense' ? '-' : '+' }} {{ number_format($t->amount, 2, ',', ' ') }} Ar
                </td>
            </tr>
            @endforeach
            <tr class="total-row">
                <td colspan="4">TOTAL</td>
                <td class="amount {{ ($totalIncomes - $totalExpenses) >= 0 ? 'positive' : 'negative' }}">
                    {{ number_format($totalIncomes - $totalExpenses, 2, ',', ' ') }} Ar
                </td>
            </tr>
        </tbody>
    </table>
    @else
    <p style="color: #999; font-style: italic;">Aucune transaction pour ce mois.</p>
    @endif

    <div class="footer">
        Poketrako — État de caisse {{ $monthName }} {{ $year }}
    </div>
</body>
</html>
