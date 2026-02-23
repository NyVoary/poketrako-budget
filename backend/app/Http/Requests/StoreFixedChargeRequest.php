<?php

namespace App\Http\Requests;

use App\Models\Category;
use Illuminate\Foundation\Http\FormRequest;

class StoreFixedChargeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'category_id' => 'required|exists:categories,id',
            'name'        => 'required|string|max:255',
            'amount'      => 'required|numeric|gt:0',
            'is_active'   => 'boolean',
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            // Vérifier que la catégorie est de type "fixe"
            if ($this->category_id) {
                $category = Category::find($this->category_id);
                if ($category && $category->type !== 'fixe') {
                    $validator->errors()->add('category_id', 'La catégorie doit être de type fixe.');
                }
            }

            // Vérifier qu'il n'y a pas déjà une charge active pour cette catégorie
            $isActive = $this->is_active ?? true;
            if ($isActive && $this->category_id) {
                $exists = $this->user()->fixedCharges()
                    ->where('category_id', $this->category_id)
                    ->where('is_active', true)
                    ->exists();

                if ($exists) {
                    $validator->errors()->add('category_id', 'Une charge fixe active existe déjà pour cette catégorie.');
                }
            }
        });
    }
}
