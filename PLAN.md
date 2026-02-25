# Corrections Sprint 8 — Événements (rattachement des dépenses)

## Problème

Le Sprint 8 actuel crée les événements mais ne permet pas de :
- Rattacher des transactions (dépenses) à un événement
- Voir les dépenses réelles vs budget estimé
- Comparer avec l'épargne de l'objectif lié

Le champ `budget` doit devenir `estimated_budget` (sémantique correcte).

## Modifications

### 1. Nouvelle migration — ajouter `event_id` aux transactions + renommer `budget`

- `add_event_id_to_transactions.php` : ajoute `event_id` nullable FK sur `transactions`
- `rename_budget_to_estimated_budget_on_events.php` : renomme `budget` → `estimated_budget`

### 2. Backend — Modèles

- **Transaction** : ajouter `event_id` dans fillable + relation `belongsTo(Event)`
- **Event** : renommer `budget` → `estimated_budget` dans fillable/casts + ajouter `hasMany(Transaction)` relation
- **Goal** : ajouter `hasMany(Event)` relation

### 3. Backend — Validation & Resource

- **StoreTransactionRequest / UpdateTransactionRequest** : ajouter `'event_id' => 'nullable|exists:events,id'`
- **TransactionResource** : ajouter `event_id` dans le retour
- **StoreEventRequest / UpdateEventRequest** : renommer `budget` → `estimated_budget`
- **EventResource** : renommer `budget` → `estimated_budget`, ajouter `actual_spent` (somme des transactions liées), charger les transactions count
- **EventController** : charger `transactions` pour calculer `actual_spent`, eager load avec `withSum`

### 4. Frontend — Formulaire dépense

- **ExpenseForm.jsx** : ajouter un select `event_id` pour rattacher une dépense à un événement
- **MonthDetailPage.jsx** : charger la liste des événements et la passer au formulaire

### 5. Frontend — Page événements

- **EventsPage.jsx** : afficher pour chaque événement le comparatif budget estimé / dépenses réelles / épargné (si goal lié)
- **EventList.jsx** : ajouter les barres/infos de comparaison
- **EventForm.jsx** : renommer `budget` → `estimated_budget`
- **EventCalendar.jsx** : aucun changement nécessaire
- **EventsPage.css** : styles pour les barres de comparaison

### 6. Postman + README

- Mettre à jour les requêtes Postman (`budget` → `estimated_budget`, ajouter `event_id` dans les transactions)
- Mettre à jour le README Sprint 8
