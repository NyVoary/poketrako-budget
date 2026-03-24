<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EventResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                   => $this->id,
            'name'                 => $this->name,
            'description'          => $this->description,
            'estimated_budget'     => $this->estimated_budget,
            'start_date'           => $this->start_date?->format('Y-m-d'),
            'end_date'             => $this->end_date?->format('Y-m-d'),
            'status'               => $this->status,
            'completed_at'         => $this->completed_at?->toISOString(),
            'actual_spent'         => $this->when(array_key_exists('transactions_sum_amount', $this->resource->getAttributes()), (float) ($this->transactions_sum_amount ?? 0)),
            'monthly_reservation'  => $this->when(array_key_exists('transactions_sum_amount', $this->resource->getAttributes()), $this->monthly_reservation),
            'goal'                 => new GoalResource($this->whenLoaded('goal')),
            'category'             => new CategoryResource($this->whenLoaded('category')),
            'transactions'         => TransactionResource::collection($this->whenLoaded('transactions')),
            'created_at'           => $this->created_at,
        ];
    }
}
