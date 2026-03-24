<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreEventRequest;
use App\Http\Requests\UpdateEventRequest;
use App\Http\Resources\EventResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class EventController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $events = $request->user()->events()
            ->with(['goal', 'category'])
            ->withSum('transactions', 'amount')
            ->orderBy('start_date')
            ->get();

        return EventResource::collection($events);
    }

    public function store(StoreEventRequest $request): EventResource
    {
        $event = $request->user()->events()->create($request->validated());
        $event->load(['goal', 'category']);
        $event->loadSum('transactions', 'amount');

        return new EventResource($event);
    }

    public function show(Request $request, int $id): EventResource
    {
        $event = $request->user()->events()
            ->with(['goal', 'category', 'transactions.category'])
            ->withSum('transactions', 'amount')
            ->findOrFail($id);

        return new EventResource($event);
    }

    public function complete(Request $request, int $id): EventResource
    {
        $event = $request->user()->events()->findOrFail($id);
        $event->update([
            'status'       => 'completed',
            'completed_at' => now(),
        ]);
        $event->load(['goal', 'category']);
        $event->loadSum('transactions', 'amount');

        return new EventResource($event);
    }

    public function update(UpdateEventRequest $request, int $id): EventResource
    {
        $event = $request->user()->events()->findOrFail($id);
        $event->update($request->validated());
        $event->load(['goal', 'category']);
        $event->loadSum('transactions', 'amount');

        return new EventResource($event);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $request->user()->events()->findOrFail($id)->delete();

        return response()->json(null, 204);
    }
}
