# Poketrako

Application web de gestion de finances personnelles.

## Stack technique

- **Backend** : Laravel 12 + PHP 8.3 (API REST, Sanctum)
- **Frontend** : React 19 + Vite (SPA)
- **Base de donnees** : PostgreSQL 17
- **Infrastructure** : Docker Compose (PHP-FPM, Nginx, PostgreSQL, Node)

## Lancement

```bash
docker compose up -d
```

| Service  | URL                       |
|----------|---------------------------|
| Frontend | <http://localhost:5173>   |
| API      | <http://localhost:8000>   |

Au premier lancement, attendre que `composer install` et les migrations se terminent dans le conteneur backend (1-2 min sur Windows).

## Sprints realises

### Sprint 0 - Infrastructure Docker

- Docker Compose avec 4 services : `postgres`, `backend` (PHP-FPM), `nginx`, `frontend` (Vite)
- Entrypoint automatise : `composer install`, generation de cle, migrations, seeder
- Volumes persistants pour PostgreSQL et node_modules

### Sprint 1 - Authentification

- Authentification par token via Laravel Sanctum
- Endpoints : `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- Seeder avec deux utilisateurs de test (Ash / Misty)
- Frontend : page de login, `AuthContext`, `ProtectedRoute`

### Sprint 2 - Categories

- CRUD des categories de depenses (ex: Loyer, Alimentation, Transport)
- Chaque categorie a un `type` : `fixe` ou `variable` (comportement budgetaire)
- Scope par utilisateur (isolation des donnees)
- Frontend : page de gestion avec formulaire et liste

### Sprint 3 - Gestion des mois

- CRUD des mois budgetaires avec `year`, `month`, `revenue`, `balance`, `status`
- Contrainte d'unicite `(user_id, year, month)`
- A la creation d'un nouveau mois, le precedent mois actif est automatiquement cloture
- Frontend : liste des mois, formulaire de creation, page de detail

### Sprint 4 - Transactions

- Transactions liees a un mois : `expense` (depense) ou `income` (revenu)
- Les depenses requierent une categorie, les revenus non
- Double scope de securite : `user -> month -> transaction`
- Recalcul automatique du solde du mois a chaque operation
- Frontend : deux formulaires distincts (depense / revenu), liste coloree

### Sprint 5 - Charges fixes

- Charges fixes recurrentes avec `name`, `amount`, `category_id` (type fixe obligatoire), `is_active`
- Plusieurs charges peuvent partager la meme categorie (ex: Loyer maison + Loyer studio)
- A la creation d'un mois, les charges fixes actives sont automatiquement ajoutees comme transactions de depense
- Frontend : page de gestion avec total mensuel actif

### Sprint 6 - Objectifs d'epargne

- Objectifs avec `name`, `target_amount`, `current_amount`, `deadline`, `status`
- Attributs calcules : `progress` (%) et `monthly_recommendation` (montant/mois)
- `addFunds()` atomique via `DB::transaction` : incremente l'objectif + cree une depense dans le mois actif + recalcule le solde
- Passage automatique au statut `completed` quand le montant cible est atteint
- Frontend : barres de progression, formulaire d'alimentation, separation actifs/atteints

### Sprint 7 - Imprevus

- Les depenses peuvent etre marquees comme "imprevues" (`is_unexpected`) et "non reglees" (`is_settled`)
- Champs ajoutes aux transactions : `is_unexpected`, `is_settled`, `remaining_amount`
- Reglement partiel via `POST /months/{id}/transactions/{tid}/settle` avec un montant
- Passage automatique a `is_settled = true` quand `remaining_amount` atteint 0
- A la creation d'un nouveau mois, les imprevus non regles du mois precedent sont automatiquement reportes
- Frontend : checkbox "Imprevu" dans le formulaire de depense, badges visuels, formulaire de reglement

### Sprint 8 - Evenements

- Evenements de prevision budgetaire : vacances, fetes, projets
- Chaque evenement a un `estimated_budget`, une periode (`start_date`/`end_date`), et peut etre lie a un objectif d'epargne et/ou une categorie
- Les transactions (depenses) peuvent etre rattachees a un evenement via `event_id`
- Comparatif en temps reel : budget estime vs depenses reelles (`actual_spent` = somme des transactions liees)
- Si un objectif est lie, affichage du montant epargne vs budget estime vs depenses reelles
- Relations : `Event belongsTo Goal`, `Goal hasMany Events`, `Event hasMany Transactions`, `Transaction belongsTo Event`
- Vue calendrier avec @fullcalendar/react (navigation mensuelle, clic pour editer)
- Frontend : calendrier + liste avec barres de progression + formulaire avec selects objectifs et categories

### Sprint 9 - Dashboard & Statistiques

- Dashboard global avec stats du mois actif : revenus, depenses, solde, nombre de transactions
- Repartition des depenses par categorie (graphique en barres horizontales)
- Comparaison prevu vs reel : charges fixes prevues vs depenses reelles par categorie (barres groupees)
- Evolution multi-mois : graphique en lignes montrant revenus, depenses et solde sur 3/6/12 mois
- Graphiques interactifs avec Recharts (tooltips, legende)
- Frontend : page `/dashboard` accessible depuis l'accueil

## API Endpoints

Tous les endpoints (sauf `/api/health` et `/api/auth/login`) requierent un header `Authorization: Bearer {token}`.

| Methode | Endpoint                                     | Description                     |
|---------|----------------------------------------------|---------------------------------|
| GET     | `/api/health`                                | Health check                    |
| POST    | `/api/auth/login`                            | Connexion                       |
| POST    | `/api/auth/logout`                           | Deconnexion                     |
| GET     | `/api/auth/me`                               | Utilisateur connecte            |
| GET     | `/api/categories`                            | Lister les categories           |
| POST    | `/api/categories`                            | Creer une categorie             |
| PUT     | `/api/categories/{id}`                       | Modifier une categorie          |
| DELETE  | `/api/categories/{id}`                       | Supprimer une categorie         |
| GET     | `/api/months`                                | Lister les mois                 |
| POST    | `/api/months`                                | Creer un mois                   |
| GET     | `/api/months/{id}`                           | Voir un mois                    |
| PUT     | `/api/months/{id}`                           | Modifier un mois                |
| DELETE  | `/api/months/{id}`                           | Supprimer un mois               |
| GET     | `/api/months/{id}/transactions`              | Lister les transactions du mois |
| POST    | `/api/months/{id}/transactions`              | Creer une transaction           |
| PUT     | `/api/months/{id}/transactions/{tid}`        | Modifier une transaction        |
| DELETE  | `/api/months/{id}/transactions/{tid}`        | Supprimer une transaction       |
| POST    | `/api/months/{id}/transactions/{tid}/settle` | Regler un imprevu               |
| GET     | `/api/fixed-charges`                         | Lister les charges fixes        |
| POST    | `/api/fixed-charges`                         | Creer une charge fixe           |
| PUT     | `/api/fixed-charges/{id}`                    | Modifier une charge fixe        |
| DELETE  | `/api/fixed-charges/{id}`                    | Supprimer une charge fixe       |
| GET     | `/api/goals`                                 | Lister les objectifs            |
| POST    | `/api/goals`                                 | Creer un objectif               |
| GET     | `/api/goals/{id}`                            | Voir un objectif                |
| PUT     | `/api/goals/{id}`                            | Modifier un objectif            |
| DELETE  | `/api/goals/{id}`                            | Supprimer un objectif           |
| POST    | `/api/goals/{id}/fund`                       | Alimenter un objectif           |
| GET     | `/api/events`                                | Lister les evenements           |
| POST    | `/api/events`                                | Creer un evenement              |
| GET     | `/api/events/{id}`                           | Voir un evenement               |
| PUT     | `/api/events/{id}`                           | Modifier un evenement           |
| DELETE  | `/api/events/{id}`                           | Supprimer un evenement          |
| GET     | `/api/dashboard/current-month`               | Stats du mois actif             |
| GET     | `/api/dashboard/evolution?months=6`          | Evolution multi-mois            |
| GET     | `/api/dashboard/comparison`                  | Prevu vs reel par categorie     |

## Postman

Une collection Postman est disponible dans `postman/poketrako.postman_collection.json` avec tous les endpoints pre-configures et des scripts de sauvegarde automatique des IDs.
