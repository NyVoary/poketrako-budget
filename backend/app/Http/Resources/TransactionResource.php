<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TransactionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'          => $this->id,
            'type'        => $this->type,
            'amount'      => $this->amount,
            'description' => $this->description,
            'date'        => $this->date->format('Y-m-d'),
            'category'         => new CategoryResource($this->whenLoaded('category')),
            'is_unexpected'    => $this->is_unexpected,
            'is_settled'       => $this->is_settled,
            'remaining_amount' => $this->remaining_amount,
            'event_id'         => $this->event_id,
            'month_id'         => $this->month_id,
            'created_at'       => $this->created_at,
        ];
    }
}
