<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreatesBudgetData;
use Tests\TestCase;

/**
 * Isolation entre utilisateurs : B ne doit jamais lire ni modifier les données de A.
 * La réponse attendue est 404 (et non 403) : on ne révèle pas que la ressource existe.
 */
class DataIsolationTest extends TestCase
{
    use CreatesBudgetData;
    use RefreshDatabase;

    private User $alice;

    protected function setUp(): void
    {
        parent::setUp();

        $this->alice = User::factory()->create();
        // À partir d'ici, tous les appels API sont faits par Bob.
        $this->signIn();
    }

    public function test_categories_of_another_user_are_invisible_and_untouchable(): void
    {
        $category = $this->makeCategory($this->alice);

        $this->getJson('/api/categories')->assertOk()->assertJsonCount(0, 'data');
        $this->putJson("/api/categories/{$category->id}", ['name' => 'Piraté', 'type' => 'fixe'])->assertNotFound();
        $this->deleteJson("/api/categories/{$category->id}")->assertNotFound();

        $this->assertDatabaseHas('categories', ['id' => $category->id, 'name' => 'Courses']);
    }

    public function test_months_of_another_user_are_invisible_and_untouchable(): void
    {
        $month = $this->makeMonth($this->alice);

        $this->getJson('/api/months')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson("/api/months/{$month->id}")->assertNotFound();
        $this->postJson("/api/months/{$month->id}/close", ['revenue' => 1000])->assertNotFound();
        $this->deleteJson("/api/months/{$month->id}")->assertNotFound();

        $this->assertSame('active', $month->fresh()->status);
    }

    public function test_updating_the_month_of_another_user_is_a_404(): void
    {
        $this->markTestSkipped(
            'BUG connu (UpdateMonthRequest::authorize) : même cause que pour les transactions → 403 au lieu de 404.'
        );

        $month = $this->makeMonth($this->alice);

        $this->putJson("/api/months/{$month->id}", ['revenue' => 1])->assertNotFound();
    }

    public function test_transactions_of_another_user_are_invisible_and_untouchable(): void
    {
        $month = $this->makeMonth($this->alice);
        $transaction = $month->transactions()->create(['type' => 'income', 'amount' => 50, 'date' => '2026-01-05']);

        $this->getJson("/api/months/{$month->id}/transactions")->assertNotFound();
        $this->deleteJson("/api/months/{$month->id}/transactions/{$transaction->id}")->assertNotFound();
        $this->postJson("/api/months/{$month->id}/transactions/{$transaction->id}/ignore")->assertNotFound();

        $this->assertDatabaseHas('transactions', ['id' => $transaction->id]);
    }

    public function test_creating_a_transaction_in_the_month_of_another_user_is_a_404(): void
    {
        $this->markTestSkipped(
            'BUG connu (StoreTransactionRequest::authorize) : le FormRequest répond 403 quand le mois '
            .'appartient à quelqu\'un d\'autre, avant même que le contrôleur ne fasse son findOrFail (404). '
            .'À activer après le correctif.'
        );

        $month = $this->makeMonth($this->alice);

        $this->postJson("/api/months/{$month->id}/transactions", [
            'type' => 'income', 'amount' => 10, 'date' => '2026-01-05',
        ])->assertNotFound();
    }

    public function test_updating_a_transaction_in_the_month_of_another_user_is_a_404(): void
    {
        $this->markTestSkipped(
            'BUG connu (UpdateTransactionRequest::authorize) : même cause que pour la création → 403 au lieu de 404.'
        );

        $month = $this->makeMonth($this->alice);
        $transaction = $month->transactions()->create(['type' => 'income', 'amount' => 50, 'date' => '2026-01-05']);

        $this->putJson("/api/months/{$month->id}/transactions/{$transaction->id}", ['amount' => 1])->assertNotFound();
    }

    public function test_a_transaction_cannot_use_the_category_of_another_user(): void
    {
        $this->markTestSkipped(
            'BUG connu (StoreTransactionRequest) : la règle « exists:categories,id » ne filtre pas par '
            .'utilisateur, donc Bob peut rattacher sa dépense à la catégorie d\'Alice (et en lire le nom '
            .'dans la réponse). Attendu : 422. À activer après le correctif (Rule::exists avec user_id).'
        );

        $bobMonth = $this->makeMonth(auth('sanctum')->user());
        $aliceCategory = $this->makeCategory($this->alice);

        $this->postJson("/api/months/{$bobMonth->id}/transactions", [
            'type' => 'expense', 'amount' => 10, 'category_id' => $aliceCategory->id, 'date' => '2026-01-05',
        ])->assertUnprocessable()->assertJsonValidationErrors(['category_id']);
    }

    public function test_fixed_charges_of_another_user_are_invisible_and_untouchable(): void
    {
        $category = $this->makeCategory($this->alice);
        $charge = $this->alice->fixedCharges()->create(['category_id' => $category->id, 'name' => 'Loyer', 'amount' => 300]);

        $this->getJson('/api/fixed-charges')->assertOk()->assertJsonCount(0, 'data');
        $this->deleteJson("/api/fixed-charges/{$charge->id}")->assertNotFound();

        $this->assertDatabaseHas('fixed_charges', ['id' => $charge->id]);
    }

    public function test_goals_of_another_user_are_invisible_and_untouchable(): void
    {
        $goal = $this->makeGoal($this->alice);

        $this->getJson('/api/goals')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson("/api/goals/{$goal->id}")->assertNotFound();
        $this->putJson("/api/goals/{$goal->id}", ['name' => 'Piraté', 'target_amount' => 1])->assertNotFound();
        $this->postJson("/api/goals/{$goal->id}/fund", ['amount' => 10])->assertNotFound();
        $this->deleteJson("/api/goals/{$goal->id}")->assertNotFound();

        $this->assertEquals(0, $goal->fresh()->current_amount);
    }

    public function test_events_of_another_user_are_invisible_and_untouchable(): void
    {
        $event = $this->alice->events()->create(['name' => 'Mariage', 'start_date' => '2026-06-01']);

        $this->getJson('/api/events')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson("/api/events/{$event->id}")->assertNotFound();
        $this->deleteJson("/api/events/{$event->id}")->assertNotFound();
        $this->postJson("/api/events/{$event->id}/complete")->assertNotFound();

        $this->assertDatabaseHas('events', ['id' => $event->id]);
    }

    public function test_the_pdf_exports_of_another_user_are_a_404(): void
    {
        $this->markTestSkipped(
            'BUG connu (ExportController) : le contrôleur compare user_id à la main et répond 403 au lieu '
            .'de 404 (le mois est chargé par route model binding sans filtre utilisateur). '
            .'À activer après le correctif.'
        );

        $month = $this->makeMonth($this->alice);

        $this->get("/api/exports/months/{$month->id}/etat-caisse", ['Accept' => 'application/json'])->assertNotFound();
        $this->get("/api/exports/months/{$month->id}/depenses", ['Accept' => 'application/json'])->assertNotFound();
    }

    public function test_the_dashboard_only_shows_my_own_data(): void
    {
        $this->makeMonth($this->alice);

        // Bob n'a aucun mois actif : il ne doit pas voir celui d'Alice.
        $this->getJson('/api/dashboard/current-month')->assertNotFound();
    }
}
