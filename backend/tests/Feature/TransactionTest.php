<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreatesBudgetData;
use Tests\TestCase;

class TransactionTest extends TestCase
{
    use CreatesBudgetData;
    use RefreshDatabase;

    public function test_an_expense_is_created_and_lowers_the_month_balance(): void
    {
        $user = $this->signIn();
        $month = $this->makeMonth($user, ['revenue' => 1000, 'balance' => 1000]);
        $category = $this->makeCategory($user);

        $this->postJson("/api/months/{$month->id}/transactions", [
            'type' => 'expense',
            'amount' => 200,
            'category_id' => $category->id,
            'description' => 'Courses de la semaine',
            'date' => '2026-01-10',
        ])
            ->assertCreated()
            ->assertJsonPath('data.description', 'Courses de la semaine');

        $this->assertDatabaseHas('transactions', ['month_id' => $month->id, 'type' => 'expense']);
        $this->assertEquals(800, $month->fresh()->balance);
    }

    public function test_an_income_raises_the_month_balance_and_needs_no_category(): void
    {
        $user = $this->signIn();
        $month = $this->makeMonth($user, ['revenue' => 1000, 'balance' => 1000]);

        $this->postJson("/api/months/{$month->id}/transactions", [
            'type' => 'income',
            'amount' => 150,
            'date' => '2026-01-12',
        ])->assertCreated();

        $this->assertEquals(1150, $month->fresh()->balance);
    }

    public function test_validation_errors_are_returned_for_an_empty_payload(): void
    {
        $user = $this->signIn();
        $month = $this->makeMonth($user);

        $this->postJson("/api/months/{$month->id}/transactions", [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['type', 'amount', 'date']);
    }

    public function test_amount_must_be_strictly_positive(): void
    {
        $user = $this->signIn();
        $month = $this->makeMonth($user);

        $this->postJson("/api/months/{$month->id}/transactions", [
            'type' => 'income',
            'amount' => 0,
            'date' => '2026-01-12',
        ])->assertUnprocessable()->assertJsonValidationErrors(['amount']);
    }

    public function test_an_expense_requires_a_category(): void
    {
        $user = $this->signIn();
        $month = $this->makeMonth($user);

        $this->postJson("/api/months/{$month->id}/transactions", [
            'type' => 'expense',
            'amount' => 10,
            'date' => '2026-01-12',
        ])->assertUnprocessable()->assertJsonValidationErrors(['category_id']);
    }

    public function test_type_must_be_expense_or_income(): void
    {
        $user = $this->signIn();
        $month = $this->makeMonth($user);

        $this->postJson("/api/months/{$month->id}/transactions", [
            'type' => 'cadeau',
            'amount' => 10,
            'date' => '2026-01-12',
        ])->assertUnprocessable()->assertJsonValidationErrors(['type']);
    }

    public function test_a_closed_month_refuses_new_transactions(): void
    {
        $user = $this->signIn();
        $month = $this->makeMonth($user, ['status' => 'closed']);

        $this->postJson("/api/months/{$month->id}/transactions", [
            'type' => 'income',
            'amount' => 10,
            'date' => '2026-01-12',
        ])->assertForbidden();

        $this->assertDatabaseCount('transactions', 0);
    }

    public function test_index_lists_the_transactions_of_the_month(): void
    {
        $user = $this->signIn();
        $month = $this->makeMonth($user);
        $month->transactions()->create(['type' => 'income', 'amount' => 50, 'date' => '2026-01-05']);

        $this->getJson("/api/months/{$month->id}/transactions")
            ->assertOk()
            ->assertJsonCount(1, 'data');
    }

    public function test_destroy_deletes_the_transaction_and_recomputes_the_balance(): void
    {
        $user = $this->signIn();
        $month = $this->makeMonth($user, ['revenue' => 1000, 'balance' => 1000]);
        $transaction = $month->transactions()->create(['type' => 'income', 'amount' => 50, 'date' => '2026-01-05']);
        $month->recalculateBalance();

        $this->deleteJson("/api/months/{$month->id}/transactions/{$transaction->id}")->assertNoContent();

        $this->assertDatabaseMissing('transactions', ['id' => $transaction->id]);
        $this->assertEquals(1000, $month->fresh()->balance);
    }
}
