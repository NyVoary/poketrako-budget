<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>État de caisse - {{ $monthName }} {{ $year }}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #2a2a2a; }

        .page { padding: 40px 45px; }

        /* ── Header ── */
        .header { display: table; width: 100%; margin-bottom: 30px; }
        .header-left { display: table-cell; vertical-align: middle; }
        .header-right { display: table-cell; vertical-align: middle; text-align: right; }
        .header h1 { font-size: 26px; color: #2D6A4F; margin-bottom: 4px; letter-spacing: -0.5px; }
        .header .subtitle { font-size: 13px; color: #6C7A91; font-weight: 400; }
        .header .logo { width: 56px; height: 56px; border-radius: 50%; }

        /* ── Divider ── */
        .divider { height: 3px; background: linear-gradient(90deg, #2D6A4F, #95D5B2); border-radius: 2px; margin-bottom: 25px; }

        /* ── Summary cards ── */
        .summary { width: 100%; margin-bottom: 28px; border-collapse: collapse; }
        .summary td { padding: 12px 16px; }
        .summary .label-cell { background: #E9F5F0; color: #1F543E; font-weight: 600; font-size: 11px; width: 200px; border-bottom: 2px solid #fff; }
        .summary .value-cell { text-align: right; font-size: 12px; font-weight: 600; border-bottom: 2px solid #f5f5f5; }
        .summary .total-label { background: #2D6A4F; color: #fff; font-size: 13px; font-weight: 700; }
        .summary .total-value { background: #2D6A4F; color: #fff; font-size: 14px; font-weight: 700; text-align: right; }
        .green { color: #2D6A4F; }
        .red { color: #C25B3F; }

        /* ── Section title ── */
        .section-title { font-size: 13px; font-weight: 700; color: #2D6A4F; margin-bottom: 10px; padding-bottom: 6px; border-bottom: 2px solid #E9F5F0; }

        /* ── Table ── */
        table.data { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        table.data th { background: #2D6A4F; color: #fff; padding: 8px 10px; text-align: left; font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; }
        table.data th:last-child { text-align: right; }
        table.data td { padding: 7px 10px; border-bottom: 1px solid #EDF2F9; font-size: 10px; }
        table.data tr:nth-child(even) { background: #FAFCFE; }
        table.data .amount { text-align: right; font-weight: 600; }
        table.data .expense { color: #C25B3F; }
        table.data .income { color: #2D6A4F; }
        .total-row { background: #E9F5F0 !important; border-top: 2px solid #2D6A4F; }
        .total-row td { font-weight: 700; font-size: 11px; color: #1F543E; }
        .tag { display: inline-block; padding: 2px 8px; border-radius: 10px; font-size: 8px; font-weight: 700; }
        .tag-active { background: #E9F5F0; color: #2D6A4F; }
        .tag-closed { background: #FEF3E2; color: #B45309; }
        .tag-unexpected { background: #FDF1ED; color: #C25B3F; font-size: 8px; }

        /* ── Footer ── */
        .footer { margin-top: 35px; padding-top: 12px; border-top: 2px solid #E9F5F0; display: table; width: 100%; font-size: 9px; color: #8A99B4; }
        .footer-left { display: table-cell; }
        .footer-right { display: table-cell; text-align: right; }
    </style>
</head>
<body>
    <div class="page">
        <div class="header">
            <div class="header-left">
                <h1>État de caisse</h1>
                <div class="subtitle">
                    {{ $monthName }} {{ $year }}
                    <span class="tag {{ $status === 'active' ? 'tag-active' : 'tag-closed' }}">
                        {{ $status === 'active' ? 'Actif' : 'Clôturé' }}
                    </span>
                </div>
            </div>
            <div class="header-right">
                @if($logo)
                    <img src="{{ $logo }}" class="logo" alt="Logo">
                @endif
            </div>
        </div>

        <div class="divider"></div>

        <table class="summary">
            <tr>
                <td class="label-cell">Revenu du mois</td>
                <td class="value-cell">{{ number_format($revenue, 2, ',', ' ') }} Ar</td>
            </tr>
            <tr>
                <td class="label-cell">Total des dépenses</td>
                <td class="value-cell red">- {{ number_format($totalExpenses, 2, ',', ' ') }} Ar</td>
            </tr>
            <tr>
                <td class="label-cell">Revenus additionnels</td>
                <td class="value-cell green">+ {{ number_format($totalIncomes, 2, ',', ' ') }} Ar</td>
            </tr>
            <tr>
                <td class="total-label">Solde restant</td>
                <td class="total-value">{{ number_format($balance, 2, ',', ' ') }} Ar</td>
            </tr>
        </table>

        <div class="section-title">Transactions ({{ count($transactions) }})</div>

        @if(count($transactions) > 0)
        <table class="data">
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Description</th>
                    <th>Catégorie</th>
                    <th>Type</th>
                    <th style="text-align: right;">Montant</th>
                </tr>
            </thead>
            <tbody>
                @foreach($transactions as $t)
                <tr>
                    <td>{{ \Carbon\Carbon::parse($t->date)->format('d/m/Y') }}</td>
                    <td>
                        {{ $t->description ?? '-' }}
                        @if($t->is_unexpected)
                            <span class="tag tag-unexpected">Imprévu{{ !$t->is_settled ? ' · Non réglé' : '' }}</span>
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
                    <td class="amount">{{ number_format($totalIncomes - $totalExpenses, 2, ',', ' ') }} Ar</td>
                </tr>
            </tbody>
        </table>
        @else
        <p style="color: #8A99B4; font-style: italic; padding: 20px 0;">Aucune transaction pour ce mois.</p>
        @endif

        <div class="footer">
            <div class="footer-left">Poketrako &mdash; État de caisse {{ $monthName }} {{ $year }}</div>
            <div class="footer-right">Généré le {{ $generatedAt }}</div>
        </div>
    </div>
</body>
</html>
