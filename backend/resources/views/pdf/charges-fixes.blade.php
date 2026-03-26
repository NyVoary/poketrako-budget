<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Rapport des charges fixes</title>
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
        .summary .label-cell { background: #E9F5F0; color: #1F543E; font-weight: 600; font-size: 11px; width: 220px; border-bottom: 2px solid #fff; }
        .summary .value-cell { text-align: right; font-size: 12px; font-weight: 600; border-bottom: 2px solid #f5f5f5; }
        .summary .total-label { background: #2D6A4F; color: #fff; font-size: 12px; font-weight: 700; }
        .summary .total-value { background: #2D6A4F; color: #fff; font-size: 14px; font-weight: 700; text-align: right; }

        /* ── Table ── */
        table.data { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        table.data th { background: #2D6A4F; color: #fff; padding: 8px 10px; text-align: left; font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; }
        table.data th:last-child { text-align: right; }
        table.data td { padding: 7px 10px; border-bottom: 1px solid #EDF2F9; font-size: 10px; }
        table.data tr:nth-child(even) { background: #FAFCFE; }
        .amount { text-align: right; font-weight: 600; }
        .status-active { color: #2D6A4F; font-weight: 700; }
        .status-inactive { color: #8A99B4; }
        .total-row { background: #E9F5F0 !important; border-top: 2px solid #2D6A4F; }
        .total-row td { font-weight: 700; font-size: 11px; color: #1F543E; }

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
                <h1>Charges fixes</h1>
                <div class="subtitle">Rapport de toutes les charges</div>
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
                <td class="label-cell">Nombre total de charges</td>
                <td class="value-cell">{{ count($charges) }}</td>
            </tr>
            <tr>
                <td class="label-cell">Charges actives</td>
                <td class="value-cell">{{ $activeCount }}</td>
            </tr>
            <tr>
                <td class="total-label">Total mensuel actif</td>
                <td class="total-value">{{ number_format($totalActive, 2, ',', ' ') }} Ar</td>
            </tr>
        </table>

        @if(count($charges) > 0)
        <table class="data">
            <thead>
                <tr>
                    <th>#</th>
                    <th>Nom</th>
                    <th>Catégorie</th>
                    <th>Statut</th>
                    <th style="text-align: right;">Montant</th>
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
        <p style="color: #8A99B4; font-style: italic; padding: 20px 0;">Aucune charge fixe enregistrée.</p>
        @endif

        <div class="footer">
            <div class="footer-left">Poketrako &mdash; Rapport des charges fixes</div>
            <div class="footer-right">Généré le {{ $generatedAt }}</div>
        </div>
    </div>
</body>
</html>
