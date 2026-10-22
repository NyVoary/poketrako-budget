<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreatesBudgetData;
use Tests\TestCase;

class CategoryTest extends TestCase
{
    use CreatesBudgetData;
    use RefreshDatabase;

    public function test_index_lists_only_my_categories_sorted_by_name(): void
    {
        $user = $this->signIn();
        $this->makeCategory($user, ['name' => 'Transport']);
        $this->makeCategory($user, ['name' => 'Alimentation']);

        $this->getJson('/api/categories')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.name', 'Alimentation')
            ->assertJsonPath('data.1.name', 'Transport');
    }

    public function test_store_creates_a_category_for_the_current_user(): void
    {
        $user = $this->signIn();

        $this->postJson('/api/categories', ['name' => 'Loisirs', 'type' => 'variable'])
            ->assertCreated()
            ->assertJsonPath('data.name', 'Loisirs');

        $this->assertDatabaseHas('categories', [
            'user_id' => $user->id,
            'name' => 'Loisirs',
            'type' => 'variable',
        ]);
    }

    public function test_store_validates_the_payload(): void
    {
        $this->signIn();

        $this->postJson('/api/categories', ['name' => '', 'type' => 'inconnu'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'type']);
    }

    public function test_update_changes_the_category(): void
    {
        $user = $this->signIn();
        $category = $this->makeCategory($user);

        $this->putJson("/api/categories/{$category->id}", ['name' => 'Supermarché', 'type' => 'fixe'])
            ->assertOk()
            ->assertJsonPath('data.name', 'Supermarché');

        $this->assertDatabaseHas('categories', ['id' => $category->id, 'name' => 'Supermarché', 'type' => 'fixe']);
    }

    public function test_destroy_deletes_the_category(): void
    {
        $user = $this->signIn();
        $category = $this->makeCategory($user);

        $this->deleteJson("/api/categories/{$category->id}")->assertNoContent();

        $this->assertDatabaseMissing('categories', ['id' => $category->id]);
    }
}
