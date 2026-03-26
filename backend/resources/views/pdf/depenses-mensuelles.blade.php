<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Dépenses mensuelles - {{ $monthName }} {{ $year }}</title>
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

        /* ── Summary ── */
        .summary { width: 100%; margin-bottom: 28px; border-collapse: collapse; }
        .summary td { padding: 12px 16px; }
        .summary .label-cell { background: #E9F5F0; color: #1F543E; font-weight: 600; font-size: 11px; width: 200px; border-bottom: 2px solid #fff; }
        .summary .value-cell { text-align: right; font-size: 12px; font-weight: 600; border-bottom: 2px solid #f5f5f5; }
        .red { color: #C25B3F; }

        /* ── Category section ── */
        .category-section { margin-bottom: 20px; }
        .category-title { font-size: 12px; font-weight: 700; color: #1F543E; background: #E9F5F0; padding: 8px 14px; border-left: 4px solid #2D6A4F; margin-bottom: 6px; }

        /* ── Table ── */
        table.data { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
        table.data th { background: #2D6A4F; color: #fff; padding: 7px 10px; text-align: left; font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; }
        table.data th:last-child { text-align: right; }
        table.data td { padding: 6px 10px; border-bottom: 1px solid #EDF2F9; font-size: 10px; }
        table.data tr:nth-child(even) { background: #FAFCFE; }
        .amount { text-align: right; font-weight: 600; }
        .subtotal-row { background: #F0F7F4 !important; border-top: 1px solid #95D5B2; }
        .subtotal-row td { font-weight: 700; font-size: 10px; color: #1F543E; }
        .tag-unexpected { display: inline-block; padding: 2px 8px; border-radius: 10px; background: #FDF1ED; color: #C25B3F; font-size: 8px; font-weight: 700; }

        /* ── Grand total ── */
        .grand-total { margin-top: 24px; padding: 14px 20px; background: #2D6A4F; color: #fff; font-size: 14px; text-align: right; border-radius: 6px; }
        .grand-total span { font-weight: 700; }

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
                <h1>Dépenses mensuelles</h1>
                <div class="subtitle">{{ $monthName }} {{ $year }}</div>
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
                <td class="value-cell red">{{ number_format($totalExpenses, 2, ',', ' ') }} Ar</td>
            </tr>
            <tr>
                <td class="label-cell">Nombre de dépenses</td>
                <td class="value-cell">{{ $expenseCount }}</td>
            </tr>
        </table>

        @foreach($byCategory as $categoryName => $group)
        <div class="category-section">
            <div class="category-title">{{ $categoryName }} ({{ count($group['transactions']) }})</div>
            <table class="data">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Description</th>
                        <th style="text-align: right;">Montant</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($group['transactions'] as $t)
                    <tr>
                        <td>{{ \Carbon\Carbon::parse($t->date)->format('d/m/Y') }}</td>
                        <td>
                            {{ $t->description ?? '-' }}
                            @if($t->is_unexpected)
                                <span class="tag-unexpected">Imprévu</span>
                            @endif
                        </td>
                        <td class="amount">{{ number_format($t->amount, 2, ',', ' ') }} Ar</td>
                    </tr>
                    @endforeach
                    <tr class="subtotal-row">
                        <td colspan="2">Sous-total {{ $categoryName }}</td>
                        <td class="amount">{{ number_format($group['total'], 2, ',', ' ') }} Ar</td>
                    </tr>
                </tbody>
            </table>
        </div>
        @endforeach

        <div class="grand-total">
            Total général des dépenses : <span>{{ number_format($totalExpenses, 2, ',', ' ') }} Ar</span>
        </div>

        <div class="footer">
            <div class="footer-left">Poketrako &mdash; Dépenses {{ $monthName }} {{ $year }}</div>
            <div class="footer-right">Généré le {{ $generatedAt }}</div>
        </div>
    </div>
</body>
</html>
