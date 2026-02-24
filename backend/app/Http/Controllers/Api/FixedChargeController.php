<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreFixedChargeRequest;
use App\Http\Requests\UpdateFixedChargeRequest;
use App\Http\Resources\FixedChargeResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class FixedChargeController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $charges = $request->user()->fixedCharges()
            ->with('category')
            ->orderBy('name')
            ->get();

        return FixedChargeResource::collection($charges);
    }

    public function store(StoreFixedChargeRequest $request): FixedChargeResource
    {
        $charge = $request->user()->fixedCharges()->create($request->validated());
        $charge->load('category');

        return new FixedChargeResource($charge);
    }

    public function update(UpdateFixedChargeRequest $request, int $id): FixedChargeResource
    {
        $charge = $request->user()->fixedCharges()->findOrFail($id);
        $charge->update($request->validated());
        $charge->load('category');

        return new FixedChargeResource($charge);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $request->user()->fixedCharges()->findOrFail($id)->delete();

        return response()->json(null, 204);
    }
}
