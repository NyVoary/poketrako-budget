<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateEventRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name'        => 'required|string|max:255',
            'description' => 'nullable|string',
            'estimated_budget' => 'nullable|numeric|gte:0',
            'start_date'  => 'required|date',
            'end_date'    => 'nullable|date|after_or_equal:start_date',
            'goal_id'     => 'nullable|exists:goals,id',
            'category_id' => 'nullable|exists:categories,id',
            'status'      => 'nullable|in:upcoming,in_progress,completed',
        ];
    }
}
