<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Goal extends Model
{
    protected $fillable = ['name', 'target_amount', 'current_amount', 'deadline', 'status'];

    protected function casts(): array
    {
        return [
            'target_amount'  => 'decimal:2',
            'current_amount' => 'decimal:2',
            'deadline'       => 'date',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function getProgressAttribute(): float
    {
        if ($this->target_amount <= 0) {
            return 0;
        }

        return min(100, round(($this->current_amount / $this->target_amount) * 100, 1));
    }

    public function getMonthlyRecommendationAttribute(): ?float
    {
        if (!$this->deadline || $this->status === 'completed') {
            return null;
        }

        $remaining = $this->target_amount - $this->current_amount;
        if ($remaining <= 0) {
            return 0;
        }

        $monthsLeft = Carbon::now()->diffInMonths($this->deadline, false);
        if ($monthsLeft <= 0) {
            return $remaining;
        }

        return round($remaining / $monthsLeft, 2);
    }

    public function events(): HasMany
    {
        return $this->hasMany(Event::class);
    }
}
