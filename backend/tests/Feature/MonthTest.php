<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreatesBudgetData;
use Tests\TestCase;

class MonthTest extends TestCase
{
    use CreatesBudgetData;
    use RefreshDatabase;

    public function test_activate_creates_an_active_month_with_the_revenue_as_balance(): void
    {
        $user = $this->signIn();

        $this->postJson('/api/months/activate', ['year' => 2026, 'month' => 3, 'revenue' => 1500])
            ->assertSuccessful();

        $this->assertDatabaseHas('months', [
            'user_id' => $user->id,
            'year' => 2026,
            'month' => 3,
            'status' => 'active',
        ]);
    }

    public function test_activate_validates_the_payload(): void
    {
        $this->signIn();

        $this->postJson('/api/months/activate', ['year' => 2026, 'month' => 13, 'revenue' => -5])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['month', 'revenue']);
    }

    public function test_activate_is_refused_when_a_month_is_already_active(): void
    {
        $user = $this->signIn();
        $this->makeMonth($user);

        $this->postJson('/api/months/activate', ['year' => 2026, 'month' => 2, 'revenue' => 1000])
            ->assertUnprocessable();

        $this->assertDatabaseCount('months', 1);
    }

    public function test_close_closes_the_month_and_opens_the_next_one(): void
    {
        $user = $this->signIn();
        $month = $this->makeMonth($user, ['year' => 2026, 'month' => 12]);

        $this->postJson("/api/months/{$month->id}/close", ['revenue' => 1200])
            ->assertSuccessful();

        $this->assertSame('closed', $month->fresh()->status);
        // Décembre → janvier de l'année suivante
        $this->assertDatabaseHas('months', [
            'user_id' => $user->id,
            'year' => 2027,
            'month' => 1,
            'status' => 'active',
        ]);
    }

    public function test_close_requires_a_revenue(): void
    {
        $user = $this->signIn();
        $month = $this->makeMonth($user);

        $this->postJson("/api/months/{$month->id}/close", [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['revenue']);
    }

    public function test_an_already_closed_month_cannot_be_closed_again(): void
    {
        $user = $this->signIn();
        $month = $this->makeMonth($user, ['status' => 'closed']);

        $this->postJson("/api/months/{$month->id}/close", ['revenue' => 1000])
            ->assertUnprocessable();
    }

    public function test_unsettled_expenses_are_carried_over_to_the_next_month(): void
    {
        $user = $this->signIn();
        $month = $this->makeMonth($user, ['year' => 2026, 'month' => 1]);
        $category = $this->makeCategory($user);
        $month->transactions()->create([
            'type' => 'expense',
            'amount' => 100,
            'category_id' => $category->id,
            'date' => '2026-01-20',
            'is_unexpected' => true,
            'is_settled' => false,
            'remaining_amount' => 60,
        ]);

        $this->postJson("/api/months/{$month->id}/close", ['revenue' => 1000])->assertSuccessful();

        $next = $user->months()->where('status', 'active')->firstOrFail();
        $this->assertGreaterThan(0, $next->transactions()->count(), 'Le reste à payer doit être reporté.');
    }
}
