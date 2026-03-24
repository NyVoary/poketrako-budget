<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Rapport des charges fixes</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #333; padding: 30px; }
        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 15px; margin-bottom: 20px; }
        .header h1 { font-size: 20px; margin-bottom: 4px; }
        .header .date { font-size: 10px; color: #777; margin-top: 6px; }
        .summary { margin-bottom: 20px; }
        .summary td { padding: 8px 12px; }
        .summary .label { font-weight: bold; width: 220px; background: #f5f5f5; }
        .summary .value { text-align: right; }
        table.charges { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
        table.charges th { background: #333; color: #fff; padding: 6px 8px; text-align: left; font-size: 10px; }
        table.charges td { padding: 5px 8px; border-bottom: 1px solid #ddd; font-size: 10px; }
        table.charges tr:nth-child(even) { background: #fafafa; }
        .amount { text-align: right; }
        .status-active { color: #2e7d32; font-weight: bold; }
        .status-inactive { color: #999; }
        .total-row { font-weight: bold; background: #f0f0f0 !important; border-top: 2px solid #333; }
        .footer { margin-top: 30px; text-align: center; font-size: 9px; color: #999; border-top: 1px solid #ddd; padding-top: 10px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>RAPPORT DES CHARGES FIXES</h1>
        <div class="date">Généré le {{ $generatedAt }}</div>
    </div>

    <table class="summary">
        <tr>
            <td class="label">Nombre total de charges</td>
            <td class="value">{{ count($charges) }}</td>
        </tr>
        <tr>
            <td class="label">Charges actives</td>
            <td class="value">{{ $activeCount }}</td>
        </tr>
        <tr>
            <td class="label">Total mensuel actif</td>
            <td class="value" style="font-weight: bold; font-size: 13px;">{{ number_format($totalActive, 2, ',', ' ') }} Ar</td>
        </tr>
    </table>

    @if(count($charges) > 0)
    <table class="charges">
        <thead>
            <tr>
                <th>#</th>
                <th>Nom</th>
                <th>Catégorie</th>
                <th>Statut</th>
                <th class="amount">Montant</th>
            </tr>
        </thead>
        <tbody>
            @foreach($charges as $index => $charge)
            <tr>
                <td>{{ $index + 1 }}</td>
                <td>{{ $charge->name }}</td>
                <td>{{ $charge->category?->name ?? '-' }}</td>
                <td class="{{ $charge->is_active ? 'status-active' : 'status-inactive' }}">
                    {{ $charge->is_active ? 'Actif' : 'Inactif' }}
                </td>
                <td class="amount">{{ number_format($charge->amount, 2, ',', ' ') }} Ar</td>
            </tr>
            @endforeach
            <tr class="total-row">
                <td colspan="4">TOTAL CHARGES ACTIVES</td>
                <td class="amount">{{ number_format($totalActive, 2, ',', ' ') }} Ar</td>
            </tr>
        </tbody>
    </table>
    @else
    <p style="color: #999; font-style: italic;">Aucune charge fixe enregistrée.</p>
    @endif

    <div class="footer">
        Poketrako — Rapport des charges fixes
    </div>
</body>
</html>
