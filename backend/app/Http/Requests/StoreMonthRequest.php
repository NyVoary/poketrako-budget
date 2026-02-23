<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreMonthRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'year'    => 'required|integer|min:2020|max:2100',
            'month'   => 'required|integer|min:1|max:12',
            'revenue' => 'required|numeric|min:0',
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator) {
                $exists = $this->user()->months()
                    ->where('year', $this->year)
                    ->where('month', $this->month)
                    ->exists();

                if ($exists) {
                    $validator->errors()->add('month', 'Ce mois existe déjà.');
                }
            },
        ];
    }
}
