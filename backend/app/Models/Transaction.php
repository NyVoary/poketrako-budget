<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transaction extends Model
{
    protected $fillable = [
        'category_id',
        'event_id',
        'type',
        'amount',
        'description',
        'date',
        'is_unexpected',
        'is_settled',
        'remaining_amount',
    ];

    protected function casts(): array
    {
        return [
            'amount'           => 'decimal:2',
            'date'             => 'date',
            'is_unexpected'    => 'boolean',
            'is_settled'       => 'boolean',
            'remaining_amount' => 'decimal:2',
        ];
    }

    public function month(): BelongsTo
    {
        return $this->belongsTo(Month::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }
}
