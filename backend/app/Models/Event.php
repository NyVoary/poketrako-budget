<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Event extends Model
{
    protected $fillable = [
        'name',
        'description',
        'estimated_budget',
        'start_date',
        'end_date',
        'goal_id',
        'category_id',
        'status',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'estimated_budget' => 'decimal:2',
            'start_date'       => 'date',
            'end_date'         => 'date',
            'completed_at'     => 'datetime',
        ];
    }

    public function getMonthlyReservationAttribute(): float
    {
        if ($this->status === 'completed') {
            return 0;
        }

        $budget    = (float) ($this->estimated_budget ?? 0);
        $spent     = (float) ($this->transactions_sum_amount ?? 0);
        $remaining = $budget - $spent;

        if ($remaining <= 0) {
            return 0;
        }

        $monthsLeft = max(1, (int) ceil(Carbon::now()->diffInMonths($this->start_date, false)));

        return round($remaining / $monthsLeft, 2);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function goal(): BelongsTo
    {
        return $this->belongsTo(Goal::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }
}
