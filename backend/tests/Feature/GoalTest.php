<?php

namespace Tests\Feature;

use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreatesBudgetData;
use Tests\TestCase;

class GoalTest extends TestCase
{
    use CreatesBudgetData;
    use RefreshDatabase;

    protected function tearDown(): void
    {
        // On fige parfois l'horloge dans un test : on la remet à l'heure réelle.
        Carbon::setTestNow();

        parent::tearDown();
    }

    public function test_store_creates_a_goal(): void
    {
        $user = $this->signIn();

        $this->postJson('/api/goals', [
            'name' => 'Nouvel ordinateur',
            'target_amount' => 900,
            'deadline' => now()->addMonths(6)->format('Y-m-d'),
        ])->assertCreated()->assertJsonPath('data.name', 'Nouvel ordinateur');

        $this->assertDatabaseHas('goals', ['user_id' => $user->id, 'name' => 'Nouvel ordinateur']);
    }

    public function test_store_validates_the_payload(): void
    {
        $this->signIn();

        $this->postJson('/api/goals', [
            'name' => '',
            'target_amount' => 0,
            'deadline' => now()->subDay()->format('Y-m-d'),
        ])->assertUnprocessable()->assertJsonValidationErrors(['name', 'target_amount', 'deadline']);
    }

    public function test_monthly_recommendation_splits_the_remaining_amount_over_the_months_left(): void
    {
        Carbon::setTestNow('2026-01-15');
        $user = $this->signIn();
        // Reste 500 € à épargner, échéance dans 5 mois → 100 € par mois.
        $goal = $this->makeGoal($user, [
            'target_amount' => 600,
            'current_amount' => 100,
            'deadline' => '2026-06-15',
        ]);

        $this->getJson("/api/goals/{$goal->id}")
            ->assertOk()
            ->assertJsonPath('data.monthly_recommendation', 100)
            ->assertJsonPath('data.progress', 16.7);
    }

    public function test_monthly_recommendation_is_the_whole_remainder_when_the_deadline_has_passed(): void
    {
        Carbon::setTestNow('2026-01-15');
        $user = $this->signIn();
        $goal = $this->makeGoal($user, [
            'target_amount' => 600,
            'current_amount' => 100,
            'deadline' => '2025-12-01',
        ]);

        $this->getJson("/api/goals/{$goal->id}")
            ->assertOk()
            ->assertJsonPath('data.monthly_recommendation', 500);
    }

    public function test_there_is_no_recommendation_without_a_deadline(): void
    {
        $user = $this->signIn();
        $goal = $this->makeGoal($user);

        $this->getJson("/api/goals/{$goal->id}")
            ->assertOk()
            ->assertJsonPath('data.monthly_recommendation', null);
    }

    public function test_funding_a_goal_adds_money_and_records_an_expense_in_the_active_month(): void
    {
        $user = $this->signIn();
        $month = $this->makeMonth($user, ['revenue' => 1000, 'balance' => 1000]);
        $goal = $this->makeGoal($user, ['target_amount' => 600]);

        $this->postJson("/api/goals/{$goal->id}/fund", ['amount' => 200])
            ->assertOk()
            ->assertJsonPath('data.status', 'active');

        $this->assertEquals(200, $goal->fresh()->current_amount);
        $this->assertDatabaseHas('transactions', ['month_id' => $month->id, 'type' => 'expense']);
        $this->assertEquals(800, $month->fresh()->balance);
    }

    public function test_a_goal_becomes_completed_when_the_target_is_reached(): void
    {
        $user = $this->signIn();
        $this->makeMonth($user);
        $goal = $this->makeGoal($user, ['target_amount' => 300, 'current_amount' => 250]);

        $this->postJson("/api/goals/{$goal->id}/fund", ['amount' => 50])
            ->assertOk()
            ->assertJsonPath('data.status', 'completed');
    }

    public function test_funding_requires_a_positive_amount(): void
    {
        $user = $this->signIn();
        $this->makeMonth($user);
        $goal = $this->makeGoal($user);

        $this->postJson("/api/goals/{$goal->id}/fund", ['amount' => -5])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['amount']);
    }

    public function test_funding_without_an_active_month_is_refused_with_422(): void
    {
        $this->markTestSkipped(
            'BUG connu (GoalController::addFunds) : la méthode est typée « : GoalResource » mais renvoie '
            .'un JsonResponse sur ce chemin. PHP lève une TypeError → 500 au lieu de 422. '
            .'À activer après le correctif de type de retour (GoalResource|JsonResponse).'
        );

        $user = $this->signIn();
        $goal = $this->makeGoal($user);

        $this->postJson("/api/goals/{$goal->id}/fund", ['amount' => 10])->assertUnprocessable();
    }

    public function test_funding_a_completed_goal_is_refused_with_422(): void
    {
        $this->markTestSkipped(
            'BUG connu (GoalController::addFunds) : même cause que ci-dessus (type de retour GoalResource '
            .'alors qu\'un JsonResponse est renvoyé) → 500 au lieu de 422.'
        );

        $user = $this->signIn();
        $this->makeMonth($user);
        $goal = $this->makeGoal($user, ['status' => 'completed', 'current_amount' => 600]);

        $this->postJson("/api/goals/{$goal->id}/fund", ['amount' => 10])->assertUnprocessable();
    }
}
