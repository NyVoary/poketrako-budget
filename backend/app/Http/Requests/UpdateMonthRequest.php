<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateMonthRequest extends FormRequest
{
    public function authorize(): bool
    {
        $month = $this->user()->months()->find($this->route('month'));

        return $month && $month->status !== 'closed';
    }

    public function rules(): array
    {
        return [
            'revenue' => 'required|numeric|min:0',
        ];
    }
}
