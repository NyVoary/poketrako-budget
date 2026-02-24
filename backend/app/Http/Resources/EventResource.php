<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EventResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'          => $this->id,
            'name'        => $this->name,
            'description' => $this->description,
            'budget'      => $this->budget,
            'start_date'  => $this->start_date?->format('Y-m-d'),
            'end_date'    => $this->end_date?->format('Y-m-d'),
            'goal'        => new GoalResource($this->whenLoaded('goal')),
            'category'    => new CategoryResource($this->whenLoaded('category')),
            'created_at'  => $this->created_at,
        ];
    }
}
