<?php

namespace Tests\Feature\Auth;

use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/**
 * Toute route protégée doit répondre 401 sans token (et jamais 200, 403 ou 500).
 */
class UnauthenticatedAccessTest extends TestCase
{
    use RefreshDatabase;

    /** @return array<string, array{string, string}> */
    public static function protectedRoutes(): array
    {
        return [
            'liste des catégories' => ['GET', '/api/categories'],
            'création de catégorie' => ['POST', '/api/categories'],
            'liste des mois' => ['GET', '/api/months'],
            'activation d\'un mois' => ['POST', '/api/months/activate'],
            'clôture d\'un mois' => ['POST', '/api/months/1/close'],
            'liste des transactions' => ['GET', '/api/months/1/transactions'],
            'création de transaction' => ['POST', '/api/months/1/transactions'],
            'charges fixes' => ['GET', '/api/fixed-charges'],
            'objectifs' => ['GET', '/api/goals'],
            'alimenter un objectif' => ['POST', '/api/goals/1/fund'],
            'événements' => ['GET', '/api/events'],
            'dashboard du mois' => ['GET', '/api/dashboard/current-month'],
            'dashboard évolution' => ['GET', '/api/dashboard/evolution'],
            'export PDF' => ['GET', '/api/exports/charges-fixes'],
        ];
    }

    #[DataProvider('protectedRoutes')]
    public function test_protected_routes_return_401_without_a_token(string $method, string $uri): void
    {
        $this->json($method, $uri)->assertUnauthorized();
    }

    public function test_an_invalid_token_is_rejected(): void
    {
        $this->withToken('1|jeton-bidon')->getJson('/api/categories')->assertUnauthorized();
    }

    public function test_the_health_endpoint_is_public(): void
    {
        $this->getJson('/api/health')->assertOk()->assertJson(['status' => 'ok']);
    }
}
