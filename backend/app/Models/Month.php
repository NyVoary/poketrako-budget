<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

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

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    public function monthFixedCharges(): HasMany
    {
        return $this->hasMany(MonthFixedCharge::class);
    }

    public function recalculateBalance(): void
    {
        $incomes  = $this->transactions()->where('type', 'income')->sum('amount');
        $expenses = $this->transactions()->where('type', 'expense')->sum('amount');

        $this->balance = $this->revenue + $incomes - $expenses;
        $this->save();
    }
}
