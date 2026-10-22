<?php

namespace Tests\Concerns;

use App\Models\Category;
use App\Models\Goal;
use App\Models\Month;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

/**
 * Petites fonctions pour fabriquer des données de test sans répéter du code.
 *
 * Les modèles métier n'ont pas de factory : on passe par les relations de
 * l'utilisateur ($user->months()->create(...)), exactement comme le font les
 * contrôleurs. Ça garantit que user_id est toujours bien rempli.
 */
trait CreatesBudgetData
{
    /** Connecte un utilisateur (créé à la volée si besoin) pour les appels API suivants. */
    protected function signIn(?User $user = null): User
    {
        $user ??= User::factory()->create();
        Sanctum::actingAs($user);

        return $user;
    }

    protected function makeMonth(User $user, array $attributes = []): Month
    {
        return $user->months()->create(array_merge([
            'year' => 2026,
            'month' => 1,
            'revenue' => 1000,
            'balance' => 1000,
            'status' => 'active',
        ], $attributes));
    }

    protected function makeCategory(User $user, array $attributes = []): Category
    {
        return $user->categories()->create(array_merge([
            'name' => 'Courses',
            'type' => 'variable',
        ], $attributes));
    }

    protected function makeGoal(User $user, array $attributes = []): Goal
    {
        return $user->goals()->create(array_merge([
            'name' => 'Vacances',
            'target_amount' => 600,
            'current_amount' => 0,
        ], $attributes));
    }
}
