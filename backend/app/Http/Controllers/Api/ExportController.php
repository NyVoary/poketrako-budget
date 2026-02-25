<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Month;
use App\Services\PdfService;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ExportController extends Controller
{
    public function __construct(private PdfService $pdfService) {}

    public function etatDeCaisse(Request $request, Month $month): Response
    {
        if ($month->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $pdf = $this->pdfService->generateEtatDeCaisse($month);
        $filename = "etat-caisse-{$month->month}-{$month->year}.pdf";

        return $pdf->download($filename);
    }

    public function depensesMensuelles(Request $request, Month $month): Response
    {
        if ($month->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $pdf = $this->pdfService->generateDepensesMensuelles($month);
        $filename = "depenses-{$month->month}-{$month->year}.pdf";

        return $pdf->download($filename);
    }

    public function chargesFixes(Request $request): Response
    {
        $pdf = $this->pdfService->generateChargesFixes($request->user());

        return $pdf->download('charges-fixes.pdf');
    }
}
