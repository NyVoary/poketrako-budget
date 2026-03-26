<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MonthFixedChargeResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'              => $this->id,
            'fixed_charge_id' => $this->fixed_charge_id,
            'name'            => $this->fixedCharge->name,
            'amount'          => $this->fixedCharge->amount,
            'category'        => $this->fixedCharge->category
                ? ['id' => $this->fixedCharge->category->id, 'name' => $this->fixedCharge->category->name]
                : null,
            'is_paid'         => $this->is_paid,
            'transaction_id'  => $this->transaction_id,
        ];
    }
}
