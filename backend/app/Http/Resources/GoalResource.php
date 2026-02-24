<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class GoalResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                     => $this->id,
            'name'                   => $this->name,
            'target_amount'          => $this->target_amount,
            'current_amount'         => $this->current_amount,
            'deadline'               => $this->deadline?->format('Y-m-d'),
            'status'                 => $this->status,
            'progress'               => $this->progress,
            'monthly_recommendation' => $this->monthly_recommendation,
            'created_at'             => $this->created_at,
        ];
    }
}
