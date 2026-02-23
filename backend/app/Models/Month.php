<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Month extends Model
{
    protected $fillable = [
        'year',
        'month',
        'revenue',
        'balance',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'year'    => 'integer',
            'month'   => 'integer',
            'revenue' => 'decimal:2',
            'balance' => 'decimal:2',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
