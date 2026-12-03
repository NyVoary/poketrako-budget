<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Event;
use App\Models\FixedCharge;
use App\Models\Goal;
use App\Models\Month;
use App\Models\MonthFixedCharge;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Seeder;

class TestDataSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::where('email', 'ash@poketrako.com')->firstOrFail();

        // ══════════════════════════════════════════════════════════════
        // CATÉGORIES DE DÉPENSES - contexte malgache
        // ══════════════════════════════════════════════════════════════

        // Charges fixes
        $catLoyer       = Category::create(['user_id' => $user->id, 'name' => 'Loyer',              'type' => 'fixe']);
        $catJirama      = Category::create(['user_id' => $user->id, 'name' => 'JIRAMA (eau/élec)',   'type' => 'fixe']);
        $catInternet    = Category::create(['user_id' => $user->id, 'name' => 'Internet / WiFi',     'type' => 'fixe']);
        $catTelma       = Category::create(['user_id' => $user->id, 'name' => 'Forfait Telma',       'type' => 'fixe']);
        $catScolarite   = Category::create(['user_id' => $user->id, 'name' => 'Scolarité enfants',   'type' => 'fixe']);
        $catAssurance   = Category::create(['user_id' => $user->id, 'name' => 'Assurance / Mutuelle','type' => 'fixe']);

        // Charges variables
        $catVary        = Category::create(['user_id' => $user->id, 'name' => 'Vary & PPN',          'type' => 'variable']);
        $catMarche      = Category::create(['user_id' => $user->id, 'name' => 'Marché / Épicerie',   'type' => 'variable']);
        $catTransport   = Category::create(['user_id' => $user->id, 'name' => 'Transport (taxi-be)', 'type' => 'variable']);
        $catCarburant   = Category::create(['user_id' => $user->id, 'name' => 'Carburant',           'type' => 'variable']);
        $catSante       = Category::create(['user_id' => $user->id, 'name' => 'Santé / Pharmacie',   'type' => 'variable']);
        $catEglise      = Category::create(['user_id' => $user->id, 'name' => 'Église / Dîme',       'type' => 'variable']);
        $catVetements   = Category::create(['user_id' => $user->id, 'name' => 'Vêtements',           'type' => 'variable']);
        $catLoisirs     = Category::create(['user_id' => $user->id, 'name' => 'Loisirs / Sorties',   'type' => 'variable']);
        $catFamille     = Category::create(['user_id' => $user->id, 'name' => 'Aide famille',        'type' => 'variable']);
        $catEntretien   = Category::create(['user_id' => $user->id, 'name' => 'Entretien maison',    'type' => 'variable']);
        $catFianara     = Category::create(['user_id' => $user->id, 'name' => 'Foyer Fianarantsoa',  'type' => 'variable']);
        $catEpargne     = Category::create(['user_id' => $user->id, 'name' => 'Épargne',             'type' => 'variable']);
        $catSalaire     = Category::create(['user_id' => $user->id, 'name' => 'Salaire',             'type' => 'fixe']);
        $catCommerce    = Category::create(['user_id' => $user->id, 'name' => 'Petit commerce',      'type' => 'variable']);

        // ══════════════════════════════════════════════════════════════
        // CHARGES FIXES MENSUELLES
        // ══════════════════════════════════════════════════════════════

        $fcLoyerTana   = FixedCharge::create(['user_id' => $user->id, 'category_id' => $catLoyer->id,     'name' => 'Loyer maison Tana',           'amount' => 350000, 'is_active' => true]);
        $fcLoyerFiana  = FixedCharge::create(['user_id' => $user->id, 'category_id' => $catLoyer->id,     'name' => 'Loyer maison Fianara',        'amount' => 150000, 'is_active' => true]);
        $fcJiramaTana  = FixedCharge::create(['user_id' => $user->id, 'category_id' => $catJirama->id,    'name' => 'JIRAMA Tana',                 'amount' => 85000,  'is_active' => true]);
        $fcJiramaFiana = FixedCharge::create(['user_id' => $user->id, 'category_id' => $catJirama->id,    'name' => 'JIRAMA Fianara',              'amount' => 45000,  'is_active' => true]);
        $fcInternet    = FixedCharge::create(['user_id' => $user->id, 'category_id' => $catInternet->id,  'name' => 'Blueline Fibre Tana',         'amount' => 69000,  'is_active' => true]);
        $fcTelma       = FixedCharge::create(['user_id' => $user->id, 'category_id' => $catTelma->id,     'name' => 'Forfait Telma Be',            'amount' => 25000,  'is_active' => true]);
        $fcEcolageTana = FixedCharge::create(['user_id' => $user->id, 'category_id' => $catScolarite->id, 'name' => 'Écolage 2 enfants (Tana)',    'amount' => 200000, 'is_active' => true]);
        $fcEcolageFia  = FixedCharge::create(['user_id' => $user->id, 'category_id' => $catScolarite->id, 'name' => 'Écolage 1 enfant (Fianara)',  'amount' => 80000,  'is_active' => true]);
        $fcMutuelle    = FixedCharge::create(['user_id' => $user->id, 'category_id' => $catAssurance->id, 'name' => 'Mutuelle santé NY HAVANA',    'amount' => 35000,  'is_active' => true]);
        $fcDime        = FixedCharge::create(['user_id' => $user->id, 'category_id' => $catEglise->id,    'name' => 'Dîme mensuelle',              'amount' => 150000, 'is_active' => true]);

        // ══════════════════════════════════════════════════════════════
        // OBJECTIFS D'ÉPARGNE
        // ══════════════════════════════════════════════════════════════

        $goalRentree = Goal::create([
            'user_id'        => $user->id,
            'name'           => 'Rentrée scolaire 2026-2027',
            'target_amount'  => 1500000,
            'current_amount' => 850000,
            'deadline'       => '2026-09-01',
            'status'         => 'active',
        ]);
        $goalNoel = Goal::create([
            'user_id'        => $user->id,
            'name'           => 'Fêtes de Noël',
            'target_amount'  => 800000,
            'current_amount' => 800000,
            'deadline'       => '2025-12-15',
            'status'         => 'completed',
        ]);
        $goalTerrain = Goal::create([
            'user_id'        => $user->id,
            'name'           => 'Achat terrain Fianara',
            'target_amount'  => 5000000,
            'current_amount' => 1200000,
            'deadline'       => '2027-06-01',
            'status'         => 'active',
        ]);
        $goalUrgence = Goal::create([
            'user_id'        => $user->id,
            'name'           => 'Fonds d\'urgence',
            'target_amount'  => 2000000,
            'current_amount' => 750000,
            'deadline'       => '2026-12-31',
            'status'         => 'active',
        ]);

        // ══════════════════════════════════════════════════════════════
        // ÉVÉNEMENTS
        // ══════════════════════════════════════════════════════════════

        $evNoel = Event::create([
            'user_id'          => $user->id,
            'goal_id'          => $goalNoel->id,
            'category_id'      => $catLoisirs->id,
            'name'             => 'Noël en famille à Fianara',
            'description'      => 'Voyage + cadeaux + repas familial',
            'estimated_budget' => 600000,
            'start_date'       => '2025-12-20',
            'end_date'         => '2025-12-27',
            'status'           => 'completed',
            'completed_at'     => '2025-12-28',
        ]);
        $evPaques = Event::create([
            'user_id'          => $user->id,
            'goal_id'          => null,
            'category_id'      => $catEglise->id,
            'name'             => 'Pâques 2026',
            'description'      => 'Célébrations + repas familial',
            'estimated_budget' => 200000,
            'start_date'       => '2026-04-05',
            'end_date'         => '2026-04-06',
            'status'           => 'upcoming',
        ]);
        $evFeteMeres = Event::create([
            'user_id'          => $user->id,
            'goal_id'          => null,
            'category_id'      => $catFamille->id,
            'name'             => 'Fête des mères',
            'description'      => 'Cadeau maman + repas',
            'estimated_budget' => 150000,
            'start_date'       => '2026-05-31',
            'end_date'         => '2026-05-31',
            'status'           => 'upcoming',
        ]);
        $evFeteMg = Event::create([
            'user_id'          => $user->id,
            'goal_id'          => null,
            'category_id'      => $catLoisirs->id,
            'name'             => 'Fête nationale 26 juin',
            'description'      => 'Sortie familiale + hira gasy',
            'estimated_budget' => 100000,
            'start_date'       => '2026-06-26',
            'end_date'         => '2026-06-26',
            'status'           => 'upcoming',
        ]);
        $evRentree = Event::create([
            'user_id'          => $user->id,
            'goal_id'          => $goalRentree->id,
            'category_id'      => $catScolarite->id,
            'name'             => 'Rentrée scolaire Octobre',
            'description'      => 'Fournitures + uniformes + inscription',
            'estimated_budget' => 1200000,
            'start_date'       => '2026-10-01',
            'end_date'         => '2026-10-15',
            'status'           => 'upcoming',
        ]);
        $evVoyageFianara = Event::create([
            'user_id'          => $user->id,
            'goal_id'          => null,
            'category_id'      => $catFianara->id,
            'name'             => 'Voyage mensuel Fianara',
            'description'      => 'Taxi-brousse + provisions pour le foyer de Fianara',
            'estimated_budget' => 250000,
            'start_date'       => '2026-01-15',
            'end_date'         => '2026-12-15',
            'status'           => 'in_progress',
        ]);

        // ══════════════════════════════════════════════════════════════
        // MOIS & TRANSACTIONS - Année complète (Avr 2025 → Mar 2026)
        // ══════════════════════════════════════════════════════════════

        // Revenu mensuel moyen : 1 500 000 Ar (salaire)
        // + revenus du petit commerce : variable 200 000 - 400 000 Ar

        // ── AVRIL 2025 (closed) ──────────────────────────────────────
        $m = Month::create(['user_id' => $user->id, 'year' => 2025, 'month' => 4, 'revenue' => 1500000, 'balance' => 0, 'status' => 'closed']);
        $this->tx($m, [
            ['income',  1500000, 'Salaire avril',              '2025-04-01', $catSalaire->id],
            ['income',  280000,  'Vente mofo gasy',            '2025-04-05', $catCommerce->id],
            ['expense', 350000,  'Loyer Tana',                 '2025-04-03', $catLoyer->id],
            ['expense', 150000,  'Loyer Fianara',              '2025-04-03', $catLoyer->id],
            ['expense', 78000,   'JIRAMA Tana',                '2025-04-05', $catJirama->id],
            ['expense', 42000,   'JIRAMA Fianara',             '2025-04-05', $catJirama->id],
            ['expense', 69000,   'Blueline Internet',          '2025-04-06', $catInternet->id],
            ['expense', 25000,   'Forfait Telma',              '2025-04-06', $catTelma->id],
            ['expense', 200000,  'Écolage enfants Tana',       '2025-04-02', $catScolarite->id],
            ['expense', 80000,   'Écolage enfant Fianara',     '2025-04-02', $catScolarite->id],
            ['expense', 35000,   'Mutuelle NY HAVANA',         '2025-04-07', $catAssurance->id],
            ['expense', 150000,  'Dîme',                       '2025-04-06', $catEglise->id],
            ['expense', 45000,   'Vary 50kg',                  '2025-04-04', $catVary->id],
            ['expense', 35000,   'Huile, sucre, sel, PPN',     '2025-04-04', $catVary->id],
            ['expense', 28000,   'Marché Analakely légumes',   '2025-04-08', $catMarche->id],
            ['expense', 22000,   'Marché viande + poisson',    '2025-04-10', $catMarche->id],
            ['expense', 15000,   'Taxi-be semaine',            '2025-04-07', $catTransport->id],
            ['expense', 15000,   'Taxi-be semaine',            '2025-04-14', $catTransport->id],
            ['expense', 15000,   'Taxi-be semaine',            '2025-04-21', $catTransport->id],
            ['expense', 15000,   'Taxi-be semaine',            '2025-04-28', $catTransport->id],
            ['expense', 25000,   'Marché Isotry épices',       '2025-04-12', $catMarche->id],
            ['expense', 32000,   'Marché fruits + yaourt',     '2025-04-15', $catMarche->id],
            ['expense', 18000,   'Pharmacie paracétamol',      '2025-04-13', $catSante->id],
            ['expense', 40000,   'Envoi argent Fianara',       '2025-04-16', $catFianara->id],
            ['expense', 20000,   'Aide belle-mère',            '2025-04-18', $catFamille->id],
            ['expense', 30000,   'Marché poisson + légumes',   '2025-04-20', $catMarche->id],
            ['expense', 22000,   'Charbon + bois',             '2025-04-22', $catEntretien->id],
            ['expense', 15000,   'Sortie enfants parc',        '2025-04-26', $catLoisirs->id],
        ]);
        $m->recalculateBalance();

        // ── MAI 2025 (closed) ────────────────────────────────────────
        $m = Month::create(['user_id' => $user->id, 'year' => 2025, 'month' => 5, 'revenue' => 1500000, 'balance' => 0, 'status' => 'closed']);
        $this->tx($m, [
            ['income',  1500000, 'Salaire mai',                '2025-05-02', $catSalaire->id],
            ['income',  320000,  'Vente mofo gasy + achard',   '2025-05-06', $catCommerce->id],
            ['expense', 350000,  'Loyer Tana',                 '2025-05-03', $catLoyer->id],
            ['expense', 150000,  'Loyer Fianara',              '2025-05-03', $catLoyer->id],
            ['expense', 92000,   'JIRAMA Tana (hausse)',       '2025-05-05', $catJirama->id],
            ['expense', 48000,   'JIRAMA Fianara',             '2025-05-05', $catJirama->id],
            ['expense', 69000,   'Blueline Internet',          '2025-05-06', $catInternet->id],
            ['expense', 25000,   'Forfait Telma',              '2025-05-06', $catTelma->id],
            ['expense', 200000,  'Écolage enfants Tana',       '2025-05-02', $catScolarite->id],
            ['expense', 80000,   'Écolage enfant Fianara',     '2025-05-02', $catScolarite->id],
            ['expense', 35000,   'Mutuelle NY HAVANA',         '2025-05-07', $catAssurance->id],
            ['expense', 150000,  'Dîme',                       '2025-05-04', $catEglise->id],
            ['expense', 46000,   'Vary 50kg',                  '2025-05-03', $catVary->id],
            ['expense', 38000,   'PPN (huile, sucre, café)',   '2025-05-03', $catVary->id],
            ['expense', 32000,   'Marché Analakely',           '2025-05-09', $catMarche->id],
            ['expense', 28000,   'Marché viande',              '2025-05-12', $catMarche->id],
            ['expense', 15000,   'Taxi-be semaine',            '2025-05-05', $catTransport->id],
            ['expense', 15000,   'Taxi-be semaine',            '2025-05-12', $catTransport->id],
            ['expense', 15000,   'Taxi-be semaine',            '2025-05-19', $catTransport->id],
            ['expense', 15000,   'Taxi-be semaine',            '2025-05-26', $catTransport->id],
            ['expense', 35000,   'Marché Isotry poisson séché','2025-05-14', $catMarche->id],
            ['expense', 25000,   'Marché fruits',              '2025-05-16', $catMarche->id],
            ['expense', 45000,   'Envoi provisions Fianara',   '2025-05-17', $catFianara->id],
            ['expense', 30000,   'Aide parents Fianara',       '2025-05-20', $catFamille->id],
            ['expense', 55000,   'Fête des mères (cadeau)',    '2025-05-25', $catFamille->id],
            ['expense', 18000,   'Entretien robinet',          '2025-05-22', $catEntretien->id],
            ['expense', 12000,   'Glaces enfants',             '2025-05-24', $catLoisirs->id],
        ]);
        $m->recalculateBalance();

        // ── JUIN 2025 (closed) ───────────────────────────────────────
        $m = Month::create(['user_id' => $user->id, 'year' => 2025, 'month' => 6, 'revenue' => 1500000, 'balance' => 0, 'status' => 'closed']);
        $this->tx($m, [
            ['income',  1500000, 'Salaire juin',               '2025-06-02', $catSalaire->id],
            ['income',  250000,  'Vente mofo gasy',            '2025-06-07', $catCommerce->id],
            ['income',  100000,  'Prime fête nationale',       '2025-06-25', $catSalaire->id],
            ['expense', 350000,  'Loyer Tana',                 '2025-06-03', $catLoyer->id],
            ['expense', 150000,  'Loyer Fianara',              '2025-06-03', $catLoyer->id],
            ['expense', 80000,   'JIRAMA Tana',                '2025-06-05', $catJirama->id],
            ['expense', 43000,   'JIRAMA Fianara',             '2025-06-05', $catJirama->id],
            ['expense', 69000,   'Blueline Internet',          '2025-06-06', $catInternet->id],
            ['expense', 25000,   'Forfait Telma',              '2025-06-06', $catTelma->id],
            ['expense', 200000,  'Écolage enfants Tana',       '2025-06-02', $catScolarite->id],
            ['expense', 80000,   'Écolage enfant Fianara',     '2025-06-02', $catScolarite->id],
            ['expense', 35000,   'Mutuelle NY HAVANA',         '2025-06-07', $catAssurance->id],
            ['expense', 150000,  'Dîme',                       '2025-06-05', $catEglise->id],
            ['expense', 47000,   'Vary 50kg',                  '2025-06-04', $catVary->id],
            ['expense', 36000,   'PPN divers',                 '2025-06-04', $catVary->id],
            ['expense', 30000,   'Marché Analakely',           '2025-06-09', $catMarche->id],
            ['expense', 25000,   'Marché viande + oeuf',       '2025-06-11', $catMarche->id],
            ['expense', 60000,   'Taxi-be mois',               '2025-06-02', $catTransport->id],
            ['expense', 35000,   'Marché Isotry',              '2025-06-13', $catMarche->id],
            ['expense', 20000,   'Marché fruits',              '2025-06-18', $catMarche->id],
            ['expense', 50000,   'Provisions Fianara',         '2025-06-15', $catFianara->id],
            ['expense', 25000,   'Aide belle-mère',            '2025-06-20', $catFamille->id],
            ['expense', 80000,   'Sortie 26 juin (famille)',   '2025-06-26', $catLoisirs->id],
            ['expense', 15000,   'Charbon',                    '2025-06-22', $catEntretien->id],
        ]);
        $m->recalculateBalance();

        // ── JUILLET 2025 (closed) ────────────────────────────────────
        $m = Month::create(['user_id' => $user->id, 'year' => 2025, 'month' => 7, 'revenue' => 1500000, 'balance' => 0, 'status' => 'closed']);
        $this->tx($m, [
            ['income',  1500000, 'Salaire juillet',            '2025-07-01', $catSalaire->id],
            ['income',  350000,  'Vente gâteaux + commerce',   '2025-07-08', $catCommerce->id],
            ['expense', 350000,  'Loyer Tana',                 '2025-07-03', $catLoyer->id],
            ['expense', 150000,  'Loyer Fianara',              '2025-07-03', $catLoyer->id],
            ['expense', 85000,   'JIRAMA Tana',                '2025-07-05', $catJirama->id],
            ['expense', 46000,   'JIRAMA Fianara',             '2025-07-05', $catJirama->id],
            ['expense', 69000,   'Blueline Internet',          '2025-07-06', $catInternet->id],
            ['expense', 25000,   'Forfait Telma',              '2025-07-06', $catTelma->id],
            ['expense', 200000,  'Écolage enfants Tana',       '2025-07-02', $catScolarite->id],
            ['expense', 80000,   'Écolage enfant Fianara',     '2025-07-02', $catScolarite->id],
            ['expense', 35000,   'Mutuelle NY HAVANA',         '2025-07-07', $catAssurance->id],
            ['expense', 150000,  'Dîme',                       '2025-07-06', $catEglise->id],
            ['expense', 48000,   'Vary 50kg',                  '2025-07-04', $catVary->id],
            ['expense', 40000,   'PPN (huile, sucre, lait)',   '2025-07-04', $catVary->id],
            ['expense', 35000,   'Marché Analakely',           '2025-07-08', $catMarche->id],
            ['expense', 30000,   'Marché viande',              '2025-07-11', $catMarche->id],
            ['expense', 60000,   'Taxi-be mois',               '2025-07-02', $catTransport->id],
            ['expense', 28000,   'Marché Isotry',              '2025-07-14', $catMarche->id],
            ['expense', 22000,   'Marché fruits + légumes',    '2025-07-17', $catMarche->id],
            ['expense', 120000,  'Voyage Fianara (taxi-brousse)', '2025-07-19', $catFianara->id],
            ['expense', 80000,   'Provisions Fianara',         '2025-07-20', $catFianara->id],
            ['expense', 25000,   'Aide famille Fianara',       '2025-07-21', $catFamille->id],
            ['expense', 65000,   'Consultation + médicaments', '2025-07-15', $catSante->id],
            ['expense', 20000,   'Entretien maison Tana',      '2025-07-25', $catEntretien->id],
            ['expense', 10000,   'Sortie parc enfants',        '2025-07-27', $catLoisirs->id],
        ]);
        $m->recalculateBalance();

        // ── AOÛT 2025 (closed) ───────────────────────────────────────
        $m = Month::create(['user_id' => $user->id, 'year' => 2025, 'month' => 8, 'revenue' => 1500000, 'balance' => 0, 'status' => 'closed']);
        $this->tx($m, [
            ['income',  1500000, 'Salaire août',               '2025-08-01', $catSalaire->id],
            ['income',  300000,  'Vente mofo gasy',            '2025-08-06', $catCommerce->id],
            ['expense', 350000,  'Loyer Tana',                 '2025-08-03', $catLoyer->id],
            ['expense', 150000,  'Loyer Fianara',              '2025-08-03', $catLoyer->id],
            ['expense', 88000,   'JIRAMA Tana',                '2025-08-05', $catJirama->id],
            ['expense', 44000,   'JIRAMA Fianara',             '2025-08-05', $catJirama->id],
            ['expense', 69000,   'Blueline Internet',          '2025-08-06', $catInternet->id],
            ['expense', 25000,   'Forfait Telma',              '2025-08-06', $catTelma->id],
            ['expense', 200000,  'Écolage enfants Tana',       '2025-08-02', $catScolarite->id],
            ['expense', 80000,   'Écolage enfant Fianara',     '2025-08-02', $catScolarite->id],
            ['expense', 35000,   'Mutuelle NY HAVANA',         '2025-08-07', $catAssurance->id],
            ['expense', 150000,  'Dîme',                       '2025-08-04', $catEglise->id],
            ['expense', 46000,   'Vary 50kg',                  '2025-08-04', $catVary->id],
            ['expense', 38000,   'PPN divers',                 '2025-08-04', $catVary->id],
            ['expense', 32000,   'Marché Analakely',           '2025-08-08', $catMarche->id],
            ['expense', 28000,   'Marché viande + poisson',    '2025-08-12', $catMarche->id],
            ['expense', 60000,   'Taxi-be mois',               '2025-08-02', $catTransport->id],
            ['expense', 30000,   'Marché Isotry',              '2025-08-15', $catMarche->id],
            ['expense', 18000,   'Marché fruits',              '2025-08-18', $catMarche->id],
            ['expense', 45000,   'Provisions Fianara',         '2025-08-17', $catFianara->id],
            ['expense', 20000,   'Aide belle-mère',            '2025-08-20', $catFamille->id],
            ['expense', 25000,   'Pharmacie enfant malade',    '2025-08-14', $catSante->id],
            ['expense', 15000,   'Entretien (peinture)',       '2025-08-23', $catEntretien->id],
            ['expense', 180000,  'Réparation toiture Fianara', '2025-08-25', $catFianara->id, true, false, 180000],
        ]);
        $m->recalculateBalance();

        // ── SEPTEMBRE 2025 (closed) ──────────────────────────────────
        $m = Month::create(['user_id' => $user->id, 'year' => 2025, 'month' => 9, 'revenue' => 1500000, 'balance' => 0, 'status' => 'closed']);
        $this->tx($m, [
            ['income',  1500000, 'Salaire septembre',          '2025-09-01', $catSalaire->id],
            ['income',  270000,  'Vente mofo + bonbons',       '2025-09-05', $catCommerce->id],
            ['expense', 350000,  'Loyer Tana',                 '2025-09-03', $catLoyer->id],
            ['expense', 150000,  'Loyer Fianara',              '2025-09-03', $catLoyer->id],
            ['expense', 82000,   'JIRAMA Tana',                '2025-09-05', $catJirama->id],
            ['expense', 41000,   'JIRAMA Fianara',             '2025-09-05', $catJirama->id],
            ['expense', 69000,   'Blueline Internet',          '2025-09-06', $catInternet->id],
            ['expense', 25000,   'Forfait Telma',              '2025-09-06', $catTelma->id],
            ['expense', 200000,  'Écolage enfants Tana',       '2025-09-02', $catScolarite->id],
            ['expense', 80000,   'Écolage enfant Fianara',     '2025-09-02', $catScolarite->id],
            ['expense', 35000,   'Mutuelle NY HAVANA',         '2025-09-07', $catAssurance->id],
            ['expense', 150000,  'Dîme',                       '2025-09-05', $catEglise->id],
            ['expense', 48000,   'Vary 50kg',                  '2025-09-03', $catVary->id],
            ['expense', 35000,   'PPN divers',                 '2025-09-03', $catVary->id],
            ['expense', 30000,   'Marché Analakely',           '2025-09-08', $catMarche->id],
            ['expense', 25000,   'Marché viande',              '2025-09-10', $catMarche->id],
            ['expense', 60000,   'Taxi-be mois',               '2025-09-02', $catTransport->id],
            ['expense', 28000,   'Marché Isotry',              '2025-09-12', $catMarche->id],
            ['expense', 20000,   'Marché fruits + légumes',    '2025-09-16', $catMarche->id],
            ['expense', 50000,   'Provisions Fianara',         '2025-09-15', $catFianara->id],
            ['expense', 30000,   'Aide parents',               '2025-09-18', $catFamille->id],
            ['expense', 90000,   'Report toiture Fianara',     '2025-09-01', $catFianara->id, true, true, 0],
            ['expense', 35000,   'Pharmacie grippe enfants',   '2025-09-20', $catSante->id],
            ['expense', 15000,   'Charbon + bois',             '2025-09-22', $catEntretien->id],
        ]);
        $m->recalculateBalance();

        // ── OCTOBRE 2025 (closed) ────────────────────────────────────
        $m = Month::create(['user_id' => $user->id, 'year' => 2025, 'month' => 10, 'revenue' => 1500000, 'balance' => 0, 'status' => 'closed']);
        $this->tx($m, [
            ['income',  1500000, 'Salaire octobre',            '2025-10-01', $catSalaire->id],
            ['income',  380000,  'Commerce mofo + sambosa',    '2025-10-07', $catCommerce->id],
            ['expense', 350000,  'Loyer Tana',                 '2025-10-03', $catLoyer->id],
            ['expense', 150000,  'Loyer Fianara',              '2025-10-03', $catLoyer->id],
            ['expense', 86000,   'JIRAMA Tana',                '2025-10-05', $catJirama->id],
            ['expense', 45000,   'JIRAMA Fianara',             '2025-10-05', $catJirama->id],
            ['expense', 69000,   'Blueline Internet',          '2025-10-06', $catInternet->id],
            ['expense', 25000,   'Forfait Telma',              '2025-10-06', $catTelma->id],
            ['expense', 200000,  'Écolage enfants Tana',       '2025-10-02', $catScolarite->id],
            ['expense', 80000,   'Écolage enfant Fianara',     '2025-10-02', $catScolarite->id],
            ['expense', 35000,   'Mutuelle NY HAVANA',         '2025-10-07', $catAssurance->id],
            ['expense', 150000,  'Dîme',                       '2025-10-05', $catEglise->id],
            ['expense', 50000,   'Vary 50kg (hausse prix)',    '2025-10-04', $catVary->id],
            ['expense', 40000,   'PPN divers',                 '2025-10-04', $catVary->id],
            ['expense', 35000,   'Marché Analakely',           '2025-10-09', $catMarche->id],
            ['expense', 30000,   'Marché viande + oeuf',       '2025-10-13', $catMarche->id],
            ['expense', 60000,   'Taxi-be mois',               '2025-10-02', $catTransport->id],
            ['expense', 25000,   'Marché Isotry',              '2025-10-15', $catMarche->id],
            ['expense', 20000,   'Marché fruits',              '2025-10-20', $catMarche->id],
            ['expense', 120000,  'Voyage + provisions Fianara','2025-10-18', $catFianara->id],
            ['expense', 25000,   'Aide famille',               '2025-10-22', $catFamille->id],
            ['expense', 90000,   'Reste toiture Fianara',      '2025-10-01', $catFianara->id, true, true, 0],
            ['expense', 15000,   'Entretien maison',           '2025-10-25', $catEntretien->id],
            ['expense', 45000,   'Vêtements enfants rentrée',  '2025-10-08', $catVetements->id],
        ]);
        $m->recalculateBalance();

        // ── NOVEMBRE 2025 (closed) ───────────────────────────────────
        $m = Month::create(['user_id' => $user->id, 'year' => 2025, 'month' => 11, 'revenue' => 1500000, 'balance' => 0, 'status' => 'closed']);
        $this->tx($m, [
            ['income',  1500000, 'Salaire novembre',           '2025-11-03', $catSalaire->id],
            ['income',  290000,  'Vente mofo gasy',            '2025-11-06', $catCommerce->id],
            ['expense', 350000,  'Loyer Tana',                 '2025-11-03', $catLoyer->id],
            ['expense', 150000,  'Loyer Fianara',              '2025-11-03', $catLoyer->id],
            ['expense', 84000,   'JIRAMA Tana',                '2025-11-05', $catJirama->id],
            ['expense', 43000,   'JIRAMA Fianara',             '2025-11-05', $catJirama->id],
            ['expense', 69000,   'Blueline Internet',          '2025-11-06', $catInternet->id],
            ['expense', 25000,   'Forfait Telma',              '2025-11-06', $catTelma->id],
            ['expense', 200000,  'Écolage enfants Tana',       '2025-11-02', $catScolarite->id],
            ['expense', 80000,   'Écolage enfant Fianara',     '2025-11-02', $catScolarite->id],
            ['expense', 35000,   'Mutuelle NY HAVANA',         '2025-11-07', $catAssurance->id],
            ['expense', 150000,  'Dîme',                       '2025-11-04', $catEglise->id],
            ['expense', 48000,   'Vary 50kg',                  '2025-11-04', $catVary->id],
            ['expense', 37000,   'PPN divers',                 '2025-11-04', $catVary->id],
            ['expense', 33000,   'Marché Analakely',           '2025-11-08', $catMarche->id],
            ['expense', 27000,   'Marché viande',              '2025-11-11', $catMarche->id],
            ['expense', 60000,   'Taxi-be mois',               '2025-11-03', $catTransport->id],
            ['expense', 25000,   'Marché Isotry',              '2025-11-14', $catMarche->id],
            ['expense', 20000,   'Marché fruits + yaourt',     '2025-11-18', $catMarche->id],
            ['expense', 45000,   'Provisions Fianara',         '2025-11-16', $catFianara->id],
            ['expense', 20000,   'Aide belle-mère',            '2025-11-20', $catFamille->id],
            ['expense', 42000,   'Pharmacie + vitamines',      '2025-11-15', $catSante->id],
            ['expense', 15000,   'Charbon + bois',             '2025-11-22', $catEntretien->id],
            ['expense', 18000,   'Sortie enfants',             '2025-11-29', $catLoisirs->id],
        ]);
        $m->recalculateBalance();

        // ── DÉCEMBRE 2025 (closed) ───────────────────────────────────
        $m = Month::create(['user_id' => $user->id, 'year' => 2025, 'month' => 12, 'revenue' => 1500000, 'balance' => 0, 'status' => 'closed']);
        $this->tx($m, [
            ['income',  1500000, 'Salaire décembre',           '2025-12-01', $catSalaire->id],
            ['income',  400000,  'Commerce Noël (gâteaux)',    '2025-12-10', $catCommerce->id],
            ['income',  200000,  'Prime fin d\'année',         '2025-12-22', $catSalaire->id],
            ['expense', 350000,  'Loyer Tana',                 '2025-12-03', $catLoyer->id],
            ['expense', 150000,  'Loyer Fianara',              '2025-12-03', $catLoyer->id],
            ['expense', 90000,   'JIRAMA Tana',                '2025-12-05', $catJirama->id],
            ['expense', 47000,   'JIRAMA Fianara',             '2025-12-05', $catJirama->id],
            ['expense', 69000,   'Blueline Internet',          '2025-12-06', $catInternet->id],
            ['expense', 25000,   'Forfait Telma',              '2025-12-06', $catTelma->id],
            ['expense', 200000,  'Écolage enfants Tana',       '2025-12-02', $catScolarite->id],
            ['expense', 80000,   'Écolage enfant Fianara',     '2025-12-02', $catScolarite->id],
            ['expense', 35000,   'Mutuelle NY HAVANA',         '2025-12-07', $catAssurance->id],
            ['expense', 150000,  'Dîme',                       '2025-12-05', $catEglise->id],
            ['expense', 50000,   'Vary 50kg',                  '2025-12-04', $catVary->id],
            ['expense', 42000,   'PPN + épices Noël',          '2025-12-04', $catVary->id],
            ['expense', 40000,   'Marché Analakely (fête)',    '2025-12-12', $catMarche->id],
            ['expense', 35000,   'Marché viande + poulet',     '2025-12-15', $catMarche->id],
            ['expense', 60000,   'Taxi-be mois',               '2025-12-02', $catTransport->id],
            ['expense', 120000,  'Taxi-brousse Fianara (Noël)','2025-12-20', $catFianara->id, false, true, 0, $evNoel->id],
            ['expense', 150000,  'Cadeaux Noël enfants',       '2025-12-22', $catLoisirs->id, false, true, 0, $evNoel->id],
            ['expense', 80000,   'Repas Noël famille',         '2025-12-25', $catMarche->id, false, true, 0, $evNoel->id],
            ['expense', 50000,   'Provisions Fianara Noël',    '2025-12-21', $catFianara->id, false, true, 0, $evNoel->id],
            ['expense', 30000,   'Aide famille fêtes',         '2025-12-24', $catFamille->id],
            ['expense', 35000,   'Vêtements Noël enfants',    '2025-12-18', $catVetements->id],
            ['expense', 15000,   'Charbon',                    '2025-12-10', $catEntretien->id],
        ]);
        $m->recalculateBalance();

        // ── JANVIER 2026 (closed) ────────────────────────────────────
        $m = Month::create(['user_id' => $user->id, 'year' => 2026, 'month' => 1, 'revenue' => 1500000, 'balance' => 0, 'status' => 'closed']);
        $this->tx($m, [
            ['income',  1500000, 'Salaire janvier',            '2026-01-02', $catSalaire->id],
            ['income',  310000,  'Vente galettes + mofo',      '2026-01-08', $catCommerce->id],
            ['expense', 350000,  'Loyer Tana',                 '2026-01-05', $catLoyer->id],
            ['expense', 150000,  'Loyer Fianara',              '2026-01-05', $catLoyer->id],
            ['expense', 83000,   'JIRAMA Tana',                '2026-01-06', $catJirama->id],
            ['expense', 44000,   'JIRAMA Fianara',             '2026-01-06', $catJirama->id],
            ['expense', 69000,   'Blueline Internet',          '2026-01-07', $catInternet->id],
            ['expense', 25000,   'Forfait Telma',              '2026-01-07', $catTelma->id],
            ['expense', 200000,  'Écolage enfants Tana',       '2026-01-02', $catScolarite->id],
            ['expense', 80000,   'Écolage enfant Fianara',     '2026-01-02', $catScolarite->id],
            ['expense', 35000,   'Mutuelle NY HAVANA',         '2026-01-08', $catAssurance->id],
            ['expense', 150000,  'Dîme',                       '2026-01-04', $catEglise->id],
            ['expense', 47000,   'Vary 50kg',                  '2026-01-03', $catVary->id],
            ['expense', 38000,   'PPN divers',                 '2026-01-03', $catVary->id],
            ['expense', 30000,   'Marché Analakely',           '2026-01-09', $catMarche->id],
            ['expense', 28000,   'Marché viande',              '2026-01-12', $catMarche->id],
            ['expense', 60000,   'Taxi-be mois',               '2026-01-05', $catTransport->id],
            ['expense', 25000,   'Marché Isotry',              '2026-01-14', $catMarche->id],
            ['expense', 20000,   'Marché fruits',              '2026-01-19', $catMarche->id],
            ['expense', 120000,  'Voyage + provisions Fianara','2026-01-17', $catFianara->id, false, true, 0, $evVoyageFianara->id],
            ['expense', 25000,   'Aide parents Fianara',       '2026-01-18', $catFamille->id],
            ['expense', 15000,   'Entretien maison',           '2026-01-22', $catEntretien->id],
            ['expense', 40000,   'Pharmacie début d\'année',   '2026-01-20', $catSante->id],
            ['expense', 200000,  'Hospitalisation enfant',     '2026-01-25', $catSante->id, true, false, 200000],
        ]);
        $m->recalculateBalance();

        // ── FÉVRIER 2026 (closed) ────────────────────────────────────
        $m = Month::create(['user_id' => $user->id, 'year' => 2026, 'month' => 2, 'revenue' => 1500000, 'balance' => 0, 'status' => 'closed']);
        $this->tx($m, [
            ['income',  1500000, 'Salaire février',            '2026-02-02', $catSalaire->id],
            ['income',  260000,  'Vente mofo gasy',            '2026-02-06', $catCommerce->id],
            ['expense', 350000,  'Loyer Tana',                 '2026-02-03', $catLoyer->id],
            ['expense', 150000,  'Loyer Fianara',              '2026-02-03', $catLoyer->id],
            ['expense', 87000,   'JIRAMA Tana',                '2026-02-05', $catJirama->id],
            ['expense', 46000,   'JIRAMA Fianara',             '2026-02-05', $catJirama->id],
            ['expense', 69000,   'Blueline Internet',          '2026-02-06', $catInternet->id],
            ['expense', 25000,   'Forfait Telma',              '2026-02-06', $catTelma->id],
            ['expense', 200000,  'Écolage enfants Tana',       '2026-02-02', $catScolarite->id],
            ['expense', 80000,   'Écolage enfant Fianara',     '2026-02-02', $catScolarite->id],
            ['expense', 35000,   'Mutuelle NY HAVANA',         '2026-02-07', $catAssurance->id],
            ['expense', 150000,  'Dîme',                       '2026-02-05', $catEglise->id],
            ['expense', 49000,   'Vary 50kg',                  '2026-02-03', $catVary->id],
            ['expense', 36000,   'PPN divers',                 '2026-02-03', $catVary->id],
            ['expense', 32000,   'Marché Analakely',           '2026-02-09', $catMarche->id],
            ['expense', 27000,   'Marché viande + oeuf',       '2026-02-11', $catMarche->id],
            ['expense', 60000,   'Taxi-be mois',               '2026-02-03', $catTransport->id],
            ['expense', 30000,   'Marché Isotry',              '2026-02-13', $catMarche->id],
            ['expense', 22000,   'Marché fruits',              '2026-02-17', $catMarche->id],
            ['expense', 50000,   'Provisions Fianara',         '2026-02-15', $catFianara->id, false, true, 0, $evVoyageFianara->id],
            ['expense', 20000,   'Aide belle-mère',            '2026-02-18', $catFamille->id],
            ['expense', 100000,  'Report: Hospitalisation',    '2026-02-01', $catSante->id, true, true, 0],
            ['expense', 30000,   'Pharmacie suite hospi',      '2026-02-10', $catSante->id],
            ['expense', 15000,   'Charbon + bois',             '2026-02-20', $catEntretien->id],
            ['expense', 12000,   'Sortie enfants',             '2026-02-22', $catLoisirs->id],
        ]);
        $m->recalculateBalance();

        // ── MARS 2026 (active - mois courant) ───────────────────────
        $m = Month::create(['user_id' => $user->id, 'year' => 2026, 'month' => 3, 'revenue' => 1500000, 'balance' => 0, 'status' => 'active']);
        $this->tx($m, [
            ['income',  1500000, 'Salaire mars',               '2026-03-02', $catSalaire->id],
            ['income',  340000,  'Vente mofo + sambosa',       '2026-03-07', $catCommerce->id],
            ['expense', 350000,  'Loyer Tana',                 '2026-03-03', $catLoyer->id],
            ['expense', 150000,  'Loyer Fianara',              '2026-03-03', $catLoyer->id],
            ['expense', 85000,   'JIRAMA Tana',                '2026-03-05', $catJirama->id],
            ['expense', 43000,   'JIRAMA Fianara',             '2026-03-05', $catJirama->id],
            ['expense', 69000,   'Blueline Internet',          '2026-03-06', $catInternet->id],
            ['expense', 200000,  'Écolage enfants Tana',       '2026-03-02', $catScolarite->id],
            ['expense', 80000,   'Écolage enfant Fianara',     '2026-03-02', $catScolarite->id],
            ['expense', 48000,   'Vary 50kg',                  '2026-03-04', $catVary->id],
            ['expense', 37000,   'PPN (huile, sucre, café)',   '2026-03-04', $catVary->id],
            ['expense', 35000,   'Marché Analakely légumes',   '2026-03-09', $catMarche->id],
            ['expense', 28000,   'Marché viande',              '2026-03-11', $catMarche->id],
            ['expense', 60000,   'Taxi-be mois',               '2026-03-03', $catTransport->id],
            ['expense', 25000,   'Marché Isotry poisson',      '2026-03-13', $catMarche->id],
            ['expense', 22000,   'Marché fruits + yaourt',     '2026-03-16', $catMarche->id],
            ['expense', 100000,  'Report: Hospitalisation (reste)', '2026-03-01', $catSante->id, true, false, 100000],
            ['expense', 120000,  'Voyage + provisions Fianara','2026-03-15', $catFianara->id, false, true, 0, $evVoyageFianara->id],
            ['expense', 20000,   'Aide famille',               '2026-03-18', $catFamille->id],
            ['expense', 15000,   'Charbon + bois',             '2026-03-20', $catEntretien->id],
        ]);
        $m->recalculateBalance();

        // ── MonthFixedCharge records for March 2026 (active month) ──
        // Map fixed charges to their matching transaction descriptions
        $chargeToTxDesc = [
            $fcLoyerTana->id   => 'Loyer Tana',
            $fcLoyerFiana->id  => 'Loyer Fianara',
            $fcJiramaTana->id  => 'JIRAMA Tana',
            $fcJiramaFiana->id => 'JIRAMA Fianara',
            $fcInternet->id    => 'Blueline Internet',
            $fcEcolageTana->id => 'Écolage enfants Tana',
            $fcEcolageFia->id  => 'Écolage enfant Fianara',
        ];
        $marchTx = $m->transactions()->where('type', 'expense')->get()->keyBy('description');

        foreach ($chargeToTxDesc as $fcId => $desc) {
            $tx = $marchTx->get($desc);
            MonthFixedCharge::create([
                'month_id'        => $m->id,
                'fixed_charge_id' => $fcId,
                'transaction_id'  => $tx?->id,
                'is_paid'         => $tx !== null,
            ]);
        }
        // Unpaid charges (Forfait Telma, Mutuelle, Dîme) - no transaction yet
        foreach ([$fcTelma->id, $fcMutuelle->id, $fcDime->id] as $fcId) {
            MonthFixedCharge::create([
                'month_id'        => $m->id,
                'fixed_charge_id' => $fcId,
                'transaction_id'  => null,
                'is_paid'         => false,
            ]);
        }
    }

    /**
     * Helper pour créer les transactions d'un mois.
     * Format: [type, amount, description, date, category_id, is_unexpected?, is_settled?, remaining_amount?, event_id?]
     */
    private function tx(Month $month, array $rows): void
    {
        foreach ($rows as $r) {
            $month->transactions()->create([
                'type'             => $r[0],
                'amount'           => $r[1],
                'description'      => $r[2],
                'date'             => $r[3],
                'category_id'      => $r[4] ?? null,
                'is_unexpected'    => $r[5] ?? false,
                'is_settled'       => $r[6] ?? true,
                'remaining_amount' => $r[7] ?? 0,
                'event_id'         => $r[8] ?? null,
            ]);
        }
    }
}
