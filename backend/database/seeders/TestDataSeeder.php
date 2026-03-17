<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Event;
use App\Models\FixedCharge;
use App\Models\Goal;
use App\Models\Month;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Seeder;

class TestDataSeeder extends Seeder
{
    public function run(): void
    {
        $ash = User::where('email', 'ash@poketrako.com')->firstOrFail();

        // ── Categories ──────────────────────────────────────────
        $catLoyer      = Category::create(['user_id' => $ash->id, 'name' => 'Loyer',          'type' => 'fixe']);
        $catElec       = Category::create(['user_id' => $ash->id, 'name' => 'Électricité',     'type' => 'fixe']);
        $catInternet   = Category::create(['user_id' => $ash->id, 'name' => 'Internet',        'type' => 'fixe']);
        $catAssurance  = Category::create(['user_id' => $ash->id, 'name' => 'Assurance',       'type' => 'fixe']);
        $catTel        = Category::create(['user_id' => $ash->id, 'name' => 'Téléphone',       'type' => 'fixe']);
        $catCourses    = Category::create(['user_id' => $ash->id, 'name' => 'Courses',         'type' => 'variable']);
        $catRestau     = Category::create(['user_id' => $ash->id, 'name' => 'Restaurant',      'type' => 'variable']);
        $catTransport  = Category::create(['user_id' => $ash->id, 'name' => 'Transport',       'type' => 'variable']);
        $catLoisirs    = Category::create(['user_id' => $ash->id, 'name' => 'Loisirs',         'type' => 'variable']);
        $catSante      = Category::create(['user_id' => $ash->id, 'name' => 'Santé',           'type' => 'variable']);
        $catVetements  = Category::create(['user_id' => $ash->id, 'name' => 'Vêtements',       'type' => 'variable']);
        $catSalaire    = Category::create(['user_id' => $ash->id, 'name' => 'Salaire',         'type' => 'fixe']);
        $catFreelance  = Category::create(['user_id' => $ash->id, 'name' => 'Freelance',       'type' => 'variable']);

        // ── Fixed Charges ───────────────────────────────────────
        FixedCharge::create(['user_id' => $ash->id, 'category_id' => $catLoyer->id,     'name' => 'Loyer appartement',   'amount' => 750.00, 'is_active' => true]);
        FixedCharge::create(['user_id' => $ash->id, 'category_id' => $catElec->id,      'name' => 'EDF',                 'amount' => 65.00,  'is_active' => true]);
        FixedCharge::create(['user_id' => $ash->id, 'category_id' => $catInternet->id,  'name' => 'Free Box',            'amount' => 29.99,  'is_active' => true]);
        FixedCharge::create(['user_id' => $ash->id, 'category_id' => $catAssurance->id, 'name' => 'Assurance habitation', 'amount' => 35.00,  'is_active' => true]);
        FixedCharge::create(['user_id' => $ash->id, 'category_id' => $catTel->id,       'name' => 'Forfait mobile',      'amount' => 19.99,  'is_active' => true]);
        FixedCharge::create(['user_id' => $ash->id, 'category_id' => $catTransport->id, 'name' => 'Navigo (ancien)',      'amount' => 86.40,  'is_active' => false]);

        // ── Goals ───────────────────────────────────────────────
        $goalVacances = Goal::create([
            'user_id'        => $ash->id,
            'name'           => 'Vacances été Japon',
            'target_amount'  => 3000.00,
            'current_amount' => 1250.00,
            'deadline'       => '2026-07-01',
            'status'         => 'active',
        ]);
        $goalOrdi = Goal::create([
            'user_id'        => $ash->id,
            'name'           => 'Nouvel ordinateur',
            'target_amount'  => 1500.00,
            'current_amount' => 1500.00,
            'deadline'       => '2026-03-01',
            'status'         => 'completed',
        ]);
        $goalUrgence = Goal::create([
            'user_id'        => $ash->id,
            'name'           => 'Fonds d\'urgence',
            'target_amount'  => 5000.00,
            'current_amount' => 2100.00,
            'deadline'       => '2026-12-31',
            'status'         => 'active',
        ]);
        $goalDemenagement = Goal::create([
            'user_id'        => $ash->id,
            'name'           => 'Déménagement',
            'target_amount'  => 2000.00,
            'current_amount' => 450.00,
            'deadline'       => '2026-09-01',
            'status'         => 'active',
        ]);

        // ── Events ──────────────────────────────────────────────
        $evAnniv = Event::create([
            'user_id'          => $ash->id,
            'goal_id'          => null,
            'category_id'      => $catLoisirs->id,
            'name'             => 'Anniversaire Misty',
            'description'      => 'Cadeau + resto + déco',
            'estimated_budget' => 200.00,
            'start_date'       => '2026-03-22',
            'end_date'         => '2026-03-22',
        ]);
        $evWeekend = Event::create([
            'user_id'          => $ash->id,
            'goal_id'          => $goalVacances->id,
            'category_id'      => $catLoisirs->id,
            'name'             => 'Weekend Lyon',
            'description'      => 'Train + hôtel + activités',
            'estimated_budget' => 350.00,
            'start_date'       => '2026-04-11',
            'end_date'         => '2026-04-13',
        ]);
        $evDentiste = Event::create([
            'user_id'          => $ash->id,
            'goal_id'          => null,
            'category_id'      => $catSante->id,
            'name'             => 'Rendez-vous dentiste',
            'description'      => 'Détartrage + check-up',
            'estimated_budget' => 80.00,
            'start_date'       => '2026-03-10',
            'end_date'         => null,
        ]);

        // ── Months & Transactions ───────────────────────────────

        // ── Janvier 2026 (closed) ──
        $jan = Month::create(['user_id' => $ash->id, 'year' => 2026, 'month' => 1, 'revenue' => 2800.00, 'balance' => 0, 'status' => 'closed']);
        $this->createTransactions($jan, [
            ['type' => 'income',  'amount' => 2800.00, 'description' => 'Salaire janvier',      'date' => '2026-01-03', 'category_id' => $catSalaire->id],
            ['type' => 'expense', 'amount' => 750.00,  'description' => 'Loyer',                 'date' => '2026-01-05', 'category_id' => $catLoyer->id],
            ['type' => 'expense', 'amount' => 65.00,   'description' => 'EDF',                   'date' => '2026-01-05', 'category_id' => $catElec->id],
            ['type' => 'expense', 'amount' => 29.99,   'description' => 'Free Box',              'date' => '2026-01-06', 'category_id' => $catInternet->id],
            ['type' => 'expense', 'amount' => 35.00,   'description' => 'Assurance',             'date' => '2026-01-06', 'category_id' => $catAssurance->id],
            ['type' => 'expense', 'amount' => 19.99,   'description' => 'Forfait mobile',        'date' => '2026-01-06', 'category_id' => $catTel->id],
            ['type' => 'expense', 'amount' => 320.00,  'description' => 'Courses Carrefour',     'date' => '2026-01-08', 'category_id' => $catCourses->id],
            ['type' => 'expense', 'amount' => 45.00,   'description' => 'Sushi Kyo',             'date' => '2026-01-12', 'category_id' => $catRestau->id],
            ['type' => 'expense', 'amount' => 75.00,   'description' => 'Navigo',                'date' => '2026-01-02', 'category_id' => $catTransport->id],
            ['type' => 'expense', 'amount' => 89.00,   'description' => 'Soldes vêtements',      'date' => '2026-01-15', 'category_id' => $catVetements->id],
            ['type' => 'income',  'amount' => 350.00,  'description' => 'Mission freelance',     'date' => '2026-01-20', 'category_id' => $catFreelance->id],
            ['type' => 'expense', 'amount' => 180.00,  'description' => 'Courses Lidl',          'date' => '2026-01-22', 'category_id' => $catCourses->id],
            ['type' => 'expense', 'amount' => 32.00,   'description' => 'Pizzeria Da Luigi',     'date' => '2026-01-25', 'category_id' => $catRestau->id],
            ['type' => 'expense', 'amount' => 150.00,  'description' => 'Réparation téléphone',  'date' => '2026-01-28', 'category_id' => $catSante->id, 'is_unexpected' => true, 'is_settled' => true],
        ]);
        $jan->recalculateBalance();

        // ── Février 2026 (closed) ──
        $feb = Month::create(['user_id' => $ash->id, 'year' => 2026, 'month' => 2, 'revenue' => 2800.00, 'balance' => 0, 'status' => 'closed']);
        $this->createTransactions($feb, [
            ['type' => 'income',  'amount' => 2800.00, 'description' => 'Salaire février',       'date' => '2026-02-02', 'category_id' => $catSalaire->id],
            ['type' => 'expense', 'amount' => 750.00,  'description' => 'Loyer',                 'date' => '2026-02-05', 'category_id' => $catLoyer->id],
            ['type' => 'expense', 'amount' => 72.00,   'description' => 'EDF',                   'date' => '2026-02-05', 'category_id' => $catElec->id],
            ['type' => 'expense', 'amount' => 29.99,   'description' => 'Free Box',              'date' => '2026-02-06', 'category_id' => $catInternet->id],
            ['type' => 'expense', 'amount' => 35.00,   'description' => 'Assurance',             'date' => '2026-02-06', 'category_id' => $catAssurance->id],
            ['type' => 'expense', 'amount' => 19.99,   'description' => 'Forfait mobile',        'date' => '2026-02-06', 'category_id' => $catTel->id],
            ['type' => 'expense', 'amount' => 290.00,  'description' => 'Courses Monoprix',      'date' => '2026-02-09', 'category_id' => $catCourses->id],
            ['type' => 'expense', 'amount' => 75.00,   'description' => 'Navigo',                'date' => '2026-02-02', 'category_id' => $catTransport->id],
            ['type' => 'expense', 'amount' => 38.00,   'description' => 'Burger King',           'date' => '2026-02-14', 'category_id' => $catRestau->id],
            ['type' => 'expense', 'amount' => 55.00,   'description' => 'Cinéma + pop-corn',     'date' => '2026-02-14', 'category_id' => $catLoisirs->id],
            ['type' => 'expense', 'amount' => 200.00,  'description' => 'Courses Carrefour',     'date' => '2026-02-20', 'category_id' => $catCourses->id],
            ['type' => 'income',  'amount' => 500.00,  'description' => 'Projet freelance web',  'date' => '2026-02-18', 'category_id' => $catFreelance->id],
            ['type' => 'expense', 'amount' => 42.00,   'description' => 'Thaï Express',          'date' => '2026-02-22', 'category_id' => $catRestau->id],
            ['type' => 'expense', 'amount' => 350.00,  'description' => 'Fuite chauffe-eau',     'date' => '2026-02-25', 'category_id' => $catSante->id, 'is_unexpected' => true, 'is_settled' => false, 'remaining_amount' => 150.00],
        ]);
        $feb->recalculateBalance();

        // ── Mars 2026 (active — current month) ──
        $mar = Month::create(['user_id' => $ash->id, 'year' => 2026, 'month' => 3, 'revenue' => 2800.00, 'balance' => 0, 'status' => 'active']);
        $this->createTransactions($mar, [
            ['type' => 'income',  'amount' => 2800.00, 'description' => 'Salaire mars',          'date' => '2026-03-02', 'category_id' => $catSalaire->id],
            ['type' => 'expense', 'amount' => 750.00,  'description' => 'Loyer',                 'date' => '2026-03-05', 'category_id' => $catLoyer->id],
            ['type' => 'expense', 'amount' => 60.00,   'description' => 'EDF',                   'date' => '2026-03-05', 'category_id' => $catElec->id],
            ['type' => 'expense', 'amount' => 29.99,   'description' => 'Free Box',              'date' => '2026-03-05', 'category_id' => $catInternet->id],
            ['type' => 'expense', 'amount' => 35.00,   'description' => 'Assurance',             'date' => '2026-03-06', 'category_id' => $catAssurance->id],
            ['type' => 'expense', 'amount' => 19.99,   'description' => 'Forfait mobile',        'date' => '2026-03-06', 'category_id' => $catTel->id],
            ['type' => 'expense', 'amount' => 75.00,   'description' => 'Navigo',                'date' => '2026-03-02', 'category_id' => $catTransport->id],
            ['type' => 'expense', 'amount' => 95.00,   'description' => 'Courses Picard',        'date' => '2026-03-07', 'category_id' => $catCourses->id],
            ['type' => 'expense', 'amount' => 55.00,   'description' => 'Dentiste (reste)',       'date' => '2026-03-10', 'category_id' => $catSante->id, 'event_id' => $evDentiste->id],
            ['type' => 'expense', 'amount' => 28.50,   'description' => 'Ramen Ippudo',          'date' => '2026-03-11', 'category_id' => $catRestau->id],
            ['type' => 'expense', 'amount' => 230.00,  'description' => 'Courses Carrefour',     'date' => '2026-03-14', 'category_id' => $catCourses->id],
            ['type' => 'income',  'amount' => 200.00,  'description' => 'Vente Leboncoin',       'date' => '2026-03-13', 'category_id' => $catFreelance->id],
            ['type' => 'expense', 'amount' => 120.00,  'description' => 'Cadeau Misty',          'date' => '2026-03-16', 'category_id' => $catLoisirs->id, 'event_id' => $evAnniv->id],
        ]);
        $mar->recalculateBalance();
    }

    private function createTransactions(Month $month, array $transactions): void
    {
        foreach ($transactions as $data) {
            $month->transactions()->create([
                'category_id'      => $data['category_id'] ?? null,
                'event_id'         => $data['event_id'] ?? null,
                'type'             => $data['type'],
                'amount'           => $data['amount'],
                'description'      => $data['description'],
                'date'             => $data['date'],
                'is_unexpected'    => $data['is_unexpected'] ?? false,
                'is_settled'       => $data['is_settled'] ?? true,
                'remaining_amount' => $data['remaining_amount'] ?? 0,
            ]);
        }
    }
}
