<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTransactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        $month = $this->user()->months()->find($this->route('month'));

        return $month && $month->status !== 'closed';
    }

    public function rules(): array
    {
        return [
            'type'        => 'required|in:expense,income',
            'amount'      => 'required|numeric|gt:0',
            'category_id' => 'required_if:type,expense|nullable|exists:categories,id',
            'description'      => 'nullable|string|max:255',
            'date'             => 'required|date',
            'is_unexpected'    => 'boolean',
            'is_settled'       => 'boolean',
            'remaining_amount' => 'nullable|numeric|gte:0',
            'event_id'         => 'nullable|exists:events,id',
        ];
    }
}
