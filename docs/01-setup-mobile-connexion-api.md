# 01 - Setup Mobile & Connexion API

> **Date :** Mars 2026
> **Objectif :** Mettre en place l'application mobile Ionic/Vue 3 connectée à notre API Laravel existante
> **Branche :** `mobile/sprint-11-setup-api`

---

## Table des matières

1. [Qu'est-ce qu'on a fait ?](#1-quest-ce-quon-a-fait-)
2. [Les technologies utilisées](#2-les-technologies-utilisées)
3. [Étape 1 : Initialiser le projet Ionic](#3-étape-1--initialiser-le-projet-ionic)
4. [Étape 2 : Installer les dépendances](#4-étape-2--installer-les-dépendances)
5. [Étape 3 : Configurer Axios (le client API)](#5-étape-3--configurer-axios-le-client-api)
6. [Étape 4 : Créer les services API](#6-étape-4--créer-les-services-api)
7. [Étape 5 : Créer les stores Pinia](#7-étape-5--créer-les-stores-pinia)
8. [Étape 6 : Configurer le routeur](#8-étape-6--configurer-le-routeur)
9. [Étape 7 : Créer les pages](#9-étape-7--créer-les-pages)
10. [Étape 8 : Configurer Docker](#10-étape-8--configurer-docker)
11. [Étape 9 : Ajouter Capacitor Android](#11-étape-9--ajouter-capacitor-android)
12. [Architecture finale](#12-architecture-finale)
13. [Comment lancer le projet](#13-comment-lancer-le-projet)
14. [Concepts clés à retenir](#14-concepts-clés-à-retenir)

---

## 1. Qu'est-ce qu'on a fait ?

On a créé une **application mobile** avec **Ionic + Vue 3** qui se connecte à notre **API Laravel** existante (le même backend que notre frontend React).

En résumé :
- L'app mobile utilise le **même backend et la même base de données** que le site web
- Elle communique avec l'API via **Axios** (requêtes HTTP)
- Elle gère l'**authentification** avec des tokens Bearer (Laravel Sanctum)
- Elle peut tourner dans le **navigateur**, dans **Docker**, ou sur un **téléphone Android**

---

## 2. Les technologies utilisées

| Technologie | Rôle | Pourquoi ? |
|---|---|---|
| **Ionic** | Framework UI mobile | Composants natifs (boutons, listes, tabs...) qui ressemblent à une vraie app mobile |
| **Vue 3** | Framework JavaScript | Gère la logique de l'interface (réactivité, composants) |
| **TypeScript** | Langage | JavaScript avec des types — aide à éviter les bugs |
| **Pinia** | Gestion d'état | Stocke les données globales (user connecté, stats du dashboard) |
| **Axios** | Client HTTP | Envoie les requêtes à notre API Laravel (GET, POST, PUT, DELETE) |
| **Vue Router** | Navigation | Gère les pages et la navigation dans l'app |
| **Capacitor** | Bridge natif | Transforme notre app web en app Android/iOS native |
| **Docker** | Conteneurisation | Lance l'app mobile dans le même environnement que le backend |

---

## 3. Étape 1 : Initialiser le projet Ionic

### Commande utilisée :
```bash
npx @ionic/cli start mobile tabs --type vue --no-interactive
```

### Ce que ça fait :
- `@ionic/cli` : L'outil en ligne de commande d'Ionic
- `start` : Créer un nouveau projet
- `mobile` : Le nom du dossier créé
- `tabs` : Le template de départ (avec une barre de navigation en bas)
- `--type vue` : Utiliser Vue.js (pas React ni Angular)
- `--no-interactive` : Ne pas poser de questions, utiliser les valeurs par défaut

### Ce que ça a généré :
```
mobile/
├── src/
│   ├── App.vue           # Composant racine
│   ├── main.ts           # Point d'entrée de l'app
│   ├── router/           # Configuration des routes
│   ├── views/            # Les pages
│   ├── components/       # Composants réutilisables
│   └── theme/            # Variables CSS (couleurs, etc.)
├── package.json          # Dépendances du projet
├── vite.config.ts        # Configuration de Vite (build tool)
├── tsconfig.json         # Configuration TypeScript
└── capacitor.config.ts   # Configuration Capacitor (mobile natif)
```

### Concept clé — Le template "tabs" :
Ionic a généré une app avec 3 onglets en bas (Tab1, Tab2, Tab3). On les a remplacés par nos propres pages : Dashboard, Mois, Catégories, Réglages.

---

## 4. Étape 2 : Installer les dépendances

### Commande :
```bash
cd mobile
npm install axios pinia pinia-plugin-persistedstate
```

### Ce que chaque package fait :

**Axios** — Client HTTP pour communiquer avec l'API :
```typescript
// Au lieu de faire ça à chaque fois :
fetch('http://localhost:8000/api/months', {
  headers: { 'Authorization': 'Bearer xxx', 'Content-Type': 'application/json' }
})

// Axios nous permet de faire simplement :
api.get('/months')  // Les headers sont ajoutés automatiquement !
```

**Pinia** — Gestion d'état global :
```
Imagine un "coffre-fort" partagé entre toutes les pages.
Quand tu te connectes sur la page Login, Pinia stocke ton token.
Quand tu vas sur Dashboard, Pinia fournit ce token à Axios.
```

**pinia-plugin-persistedstate** — Persistence des données :
```
Sans ce plugin : Si tu rafraîchis la page, tu es déconnecté (les données Pinia disparaissent)
Avec ce plugin : Les données sont sauvegardées dans localStorage et restaurées au rechargement
```

---

## 5. Étape 3 : Configurer Axios (le client API)

### Fichier : `src/services/api.ts`

```typescript
import axios from 'axios';

// 1. Créer une instance Axios avec la config de base
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});
```

### Qu'est-ce qu'un intercepteur ?

Un intercepteur est un "garde" qui inspecte chaque requête AVANT qu'elle parte et chaque réponse AVANT qu'elle arrive.

```typescript
// INTERCEPTEUR DE REQUÊTE — s'exécute AVANT chaque appel API
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    // Ajoute automatiquement le token à chaque requête
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

**Pourquoi c'est utile ?** Sans ça, on devrait ajouter manuellement le token à CHAQUE appel API. Avec l'intercepteur, c'est automatique.

```typescript
// INTERCEPTEUR DE RÉPONSE — s'exécute à chaque réponse de l'API
api.interceptors.response.use(
  (response) => response,  // Si tout va bien, on laisse passer
  (error) => {
    if (error.response?.status === 401) {
      // 401 = Non autorisé = token expiré ou invalide
      localStorage.removeItem('auth_token');
      window.location.href = '/login';  // Retour au login
    }
    return Promise.reject(error);
  }
);
```

### Variables d'environnement (.env)

```bash
# Fichier : mobile/.env
VITE_API_URL=http://localhost:8000/api
```

- Le préfixe `VITE_` est **obligatoire** — Vite n'expose que les variables qui commencent par `VITE_`
- On y accède avec `import.meta.env.VITE_API_URL`
- Le fichier `.env` n'est **pas commité** dans git (il contient des infos spécifiques à chaque machine)
- Le fichier `.env.example` EST commité — c'est un modèle pour les autres développeurs

---

## 6. Étape 4 : Créer les services API

### Concept : Le pattern "Service"

Un service est un fichier qui regroupe tous les appels API liés à un même domaine. C'est une couche d'abstraction entre les pages et l'API.

```
Page (Vue)  →  Service  →  Axios  →  API Laravel
   |              |           |          |
MonthsPage   months.ts    api.ts    /api/months
```

### Exemple : `src/services/auth.ts`

```typescript
// 1. On définit les types TypeScript (la forme des données)
export interface User {
  id: number;
  name: string;
  email: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

// 2. On crée l'objet service avec toutes les fonctions
export const authService = {
  // POST /api/auth/login
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const { data } = await api.post('/auth/login', credentials);
    return data;
  },

  // GET /api/health — vérifie si l'API est accessible
  async healthCheck(): Promise<boolean> {
    try {
      const { data } = await api.get('/health');
      return data.status === 'ok';
    } catch {
      return false;  // L'API ne répond pas
    }
  },
};
```

### Les 4 services créés :

| Service | Fichier | Endpoints API |
|---|---|---|
| **Auth** | `auth.ts` | `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `GET /health` |
| **Dashboard** | `dashboard.ts` | `GET /dashboard/current-month`, `GET /dashboard/evolution` |
| **Months** | `months.ts` | CRUD `/months`, CRUD `/months/:id/transactions` |
| **Categories** | `categories.ts` | CRUD `/categories` |

### Correspondance avec les routes Laravel :

```php
// backend/routes/api.php
Route::post('/auth/login', [AuthController::class, 'login']);
// ↕ correspond à ↕
// mobile/src/services/auth.ts
api.post('/auth/login', credentials);
```

---

## 7. Étape 5 : Créer les stores Pinia

### Concept : Qu'est-ce qu'un store ?

Un store est un **état global** partagé entre toutes les pages de l'app.

```
Sans store :
  LoginPage fait le login → a le token
  DashboardPage a besoin du token → comment l'obtenir ? 🤔

Avec store :
  LoginPage fait le login → sauve le token dans le store
  DashboardPage lit le token depuis le store → ✅
```

### Fichier : `src/stores/auth.ts`

```typescript
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useAuthStore = defineStore('auth', () => {
  // État réactif (les données)
  const user = ref<User | null>(null);
  const token = ref<string | null>(localStorage.getItem('auth_token'));
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Computed (valeur calculée automatiquement)
  const isAuthenticated = computed(() => !!token.value);

  // Actions (les fonctions)
  async function login(credentials: LoginCredentials) {
    loading.value = true;  // Active le spinner
    error.value = null;     // Efface les erreurs précédentes
    try {
      const response = await authService.login(credentials);
      token.value = response.token;        // Sauvegarde en mémoire
      user.value = response.user;
      localStorage.setItem('auth_token', response.token); // Persiste
    } catch (err) {
      error.value = 'Erreur de connexion';  // Affiche l'erreur
      throw err;
    } finally {
      loading.value = false;  // Désactive le spinner
    }
  }

  return { user, token, loading, error, isAuthenticated, login, logout };
});
```

### Comment le store est utilisé dans les pages :

```vue
<script setup>
import { useAuthStore } from '../stores/auth';

const authStore = useAuthStore();

// Accéder aux données :
authStore.user         // L'utilisateur connecté
authStore.isAuthenticated  // true/false
authStore.loading      // Pour afficher un spinner
authStore.error        // Pour afficher un message d'erreur

// Appeler une action :
await authStore.login({ email: '...', password: '...' });
</script>
```

---

## 8. Étape 6 : Configurer le routeur

### Fichier : `src/router/index.ts`

Le routeur définit **quelle page s'affiche pour quelle URL**.

```typescript
const routes = [
  // Page publique (pas besoin d'être connecté)
  {
    path: '/login',
    component: LoginPage,
    meta: { guest: true },  // ← marqueur personnalisé
  },

  // Pages protégées (nécessitent un login)
  {
    path: '/tabs/',
    component: TabsPage,        // Le layout avec la barre d'onglets
    meta: { requiresAuth: true }, // ← marqueur personnalisé
    children: [
      { path: 'dashboard', component: DashboardPage },
      { path: 'months', component: MonthsPage },
      { path: 'months/:id', component: MonthDetailPage },  // :id = paramètre dynamique
      { path: 'categories', component: CategoriesPage },
      { path: 'settings', component: SettingsPage },
    ],
  },
];
```

### Le guard de navigation (protection des routes) :

```typescript
router.beforeEach((to, _from, next) => {
  const authStore = useAuthStore();

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    // Pas connecté mais veut accéder à une page protégée → Login
    next('/login');
  } else if (to.meta.guest && authStore.isAuthenticated) {
    // Déjà connecté mais va sur Login → Dashboard
    next('/tabs/dashboard');
  } else {
    next();  // Tout va bien, on laisse passer
  }
});
```

### Schéma du flux de navigation :

```
Utilisateur non connecté :
  /tabs/dashboard → BLOQUÉ → redirigé vers /login
  /login → OK, affiche la page de login

Utilisateur connecté :
  /login → BLOQUÉ → redirigé vers /tabs/dashboard
  /tabs/dashboard → OK, affiche le dashboard
  /tabs/months/5 → OK, affiche le détail du mois #5
```

---

## 9. Étape 7 : Créer les pages

### Structure des pages avec Ionic :

Chaque page Ionic suit ce pattern :

```vue
<template>
  <ion-page>
    <!-- En-tête (barre du haut) -->
    <ion-header>
      <ion-toolbar>
        <ion-title>Titre de la page</ion-title>
      </ion-toolbar>
    </ion-header>

    <!-- Contenu scrollable -->
    <ion-content>
      <!-- Ton contenu ici -->
    </ion-content>
  </ion-page>
</template>
```

### Les composants Ionic utilisés :

| Composant | Usage |
|---|---|
| `<ion-page>` | Conteneur de page (obligatoire) |
| `<ion-header>` / `<ion-toolbar>` | Barre de navigation en haut |
| `<ion-content>` | Zone de contenu scrollable |
| `<ion-tabs>` / `<ion-tab-bar>` | Navigation par onglets en bas |
| `<ion-list>` / `<ion-item>` | Listes (comme les contacts sur téléphone) |
| `<ion-card>` | Carte avec ombre (pour les stats) |
| `<ion-refresher>` | Pull-to-refresh (tirer vers le bas pour recharger) |
| `<ion-spinner>` | Indicateur de chargement |
| `<ion-badge>` | Petit badge coloré (ex: "Actif", "Clôturé") |
| `<ion-item-sliding>` | Item qu'on peut glisser pour révéler des actions (supprimer) |
| `<ion-chip>` | Pastille cliquable (ex: statut API) |
| `<ion-grid>` / `<ion-row>` / `<ion-col>` | Grille responsive |

### Pages créées :

**LoginPage** — Connexion :
- Formulaire email/password
- Bouton toggle pour voir le mot de passe
- Indicateur de statut API (connectée/hors ligne)
- Spinner pendant le chargement

**DashboardPage** — Tableau de bord :
- 4 cartes statistiques (revenus, dépenses, solde, transactions)
- Résumé des charges fixes (total, payées, impayées)
- Détail des dépenses par catégorie
- Pull-to-refresh pour actualiser

**MonthsPage** — Liste des mois :
- Liste avec icône, nom du mois, revenus/solde
- Badge de statut (Actif/Clôturé)
- Clic pour voir le détail

**MonthDetailPage** — Détail d'un mois :
- Résumé (revenu, solde, statut)
- Liste des transactions avec icône revenus/dépense
- Swipe gauche pour supprimer une transaction
- Confirmation avant suppression (alertController)

**CategoriesPage** — Catégories :
- Liste avec badges Fixe/Variable
- Swipe gauche pour supprimer

**SettingsPage** — Réglages :
- Avatar avec initiale du nom
- Test de connexion API
- Bouton déconnexion

---

## 10. Étape 8 : Configurer Docker

### Fichier : `mobile/Dockerfile`

```dockerfile
FROM node:20-alpine        # Image de base avec Node.js 20
WORKDIR /app               # Dossier de travail dans le conteneur
COPY package.json package-lock.json ./  # Copie les fichiers de dépendances
RUN npm ci                 # Installe les dépendances (ci = clean install)
COPY . .                   # Copie tout le code source
EXPOSE 8100                # Le port utilisé par Ionic
CMD ["npx", "ionic", "serve", "--host", "0.0.0.0", "--port", "8100", "--no-open"]
```

### Ajout dans `docker-compose.yml` :

```yaml
mobile:
  build:
    context: ./mobile
    dockerfile: Dockerfile
  container_name: poketrako-mobile
  ports:
    - "8100:8100"           # Port hôte:port conteneur
  volumes:
    - ./mobile:/app         # Synchronise le code en live
    - mobile_node_modules:/app/node_modules  # Volume séparé pour node_modules
  environment:
    VITE_API_URL: http://localhost:8000/api
```

### Architecture Docker complète :

```
┌─────────────────────────────────────────────────────────┐
│                    Docker Network                        │
│                                                          │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐            │
│  │ Frontend │   │  Mobile  │   │  Nginx   │            │
│  │ React    │   │  Ionic   │   │ (proxy)  │            │
│  │ :5173    │   │  :8100   │   │ :8000    │            │
│  └────┬─────┘   └────┬─────┘   └────┬─────┘            │
│       │              │              │                    │
│       │              │              ▼                    │
│       │              │         ┌──────────┐             │
│       └──────────────┴────────►│ Backend  │             │
│                                │ Laravel  │             │
│                                │ PHP-FPM  │             │
│                                └────┬─────┘             │
│                                     │                    │
│                                     ▼                    │
│                                ┌──────────┐             │
│                                │ Postgres │             │
│                                │   :5432  │             │
│                                └──────────┘             │
└─────────────────────────────────────────────────────────┘
```

Le frontend React ET l'app mobile Ionic partagent **le même backend et la même base de données**.

---

## 11. Étape 9 : Ajouter Capacitor Android

### Commande :
```bash
npx ionic capacitor add android
```

### Ce que ça fait :
1. Installe le package `@capacitor/android`
2. Crée un dossier `android/` contenant un **vrai projet Android Studio**
3. Copie le build web (`dist/`) dans le projet Android
4. Installe les plugins natifs (Haptics, Keyboard, StatusBar, App)

### Configuration : `capacitor.config.ts`

```typescript
const config: CapacitorConfig = {
  appId: 'com.poketrako.app',   // Identifiant unique de l'app sur le Play Store
  appName: 'Poketrako',         // Nom affiché sous l'icône
  webDir: 'dist',               // Dossier contenant le build web
  server: {
    cleartext: true,            // Autorise HTTP (pas HTTPS) en dev
    androidScheme: 'https',     // Utilise HTTPS en production
  },
};
```

### Comment ça marche Capacitor ?

```
┌──────────────────────────────────┐
│         App Android              │
│  ┌────────────────────────────┐  │
│  │       WebView              │  │
│  │  (navigateur intégré)      │  │
│  │                            │  │
│  │  ┌──────────────────────┐  │  │
│  │  │   Notre app Vue/Ionic│  │  │
│  │  │   (HTML/CSS/JS)      │  │  │
│  │  └──────────┬───────────┘  │  │
│  │             │              │  │
│  └─────────────┼──────────────┘  │
│                │                  │
│  ┌─────────────▼──────────────┐  │
│  │   Capacitor Bridge         │  │
│  │   (JS ↔ Java/Kotlin)      │  │
│  └─────────────┬──────────────┘  │
│                │                  │
│  ┌─────────────▼──────────────┐  │
│  │   APIs Natives Android     │  │
│  │   (Caméra, GPS, etc.)     │  │
│  └────────────────────────────┘  │
└──────────────────────────────────┘
```

Notre app web tourne dans une **WebView** (un navigateur intégré). Capacitor fait le pont entre JavaScript et les APIs natives d'Android.

---

## 12. Architecture finale

```
mobile/
├── android/                          # Projet Android Studio (gitignored)
├── src/
│   ├── main.ts                       # Point d'entrée — initialise Ionic, Pinia, Router
│   ├── App.vue                       # Composant racine
│   │
│   ├── services/                     # Couche communication API
│   │   ├── api.ts                    # Client Axios configuré (intercepteurs)
│   │   ├── auth.ts                   # Login, logout, me, healthCheck
│   │   ├── dashboard.ts             # Stats du mois courant
│   │   ├── months.ts                # CRUD mois + transactions
│   │   └── categories.ts            # CRUD catégories
│   │
│   ├── stores/                       # État global (Pinia)
│   │   ├── auth.ts                   # Token, user, login/logout
│   │   └── dashboard.ts             # Données du dashboard
│   │
│   ├── router/
│   │   └── index.ts                  # Routes + guard d'authentification
│   │
│   └── views/                        # Les pages de l'app
│       ├── TabsPage.vue              # Layout avec barre d'onglets
│       ├── auth/
│       │   └── LoginPage.vue         # Page de connexion
│       └── tabs/
│           ├── DashboardPage.vue     # Tableau de bord
│           ├── MonthsPage.vue        # Liste des mois
│           ├── MonthDetailPage.vue   # Détail d'un mois
│           ├── CategoriesPage.vue    # Gestion des catégories
│           └── SettingsPage.vue      # Réglages + déconnexion
│
├── .env                              # Variables d'environnement
├── .env.example                      # Modèle pour les autres devs
├── capacitor.config.ts               # Config Capacitor (appId, etc.)
├── Dockerfile                        # Pour Docker
├── package.json                      # Dépendances
└── .gitignore                        # Fichiers à ignorer
```

---

## 13. Comment lancer le projet

### Option 1 : Navigateur (développement rapide)
```bash
cd mobile
ionic serve
# Ouvre http://localhost:8100
```

### Option 2 : Docker (avec tout l'écosystème)
```bash
# À la racine du projet
docker compose up mobile
# Accède à http://localhost:8100
```

### Option 3 : Android (app native)
```bash
cd mobile
ionic capacitor build android
# Ouvre Android Studio → Run sur émulateur ou téléphone
```

### Option 4 : Synchroniser après des changements
```bash
cd mobile
npm run build              # Rebuild le web
npx cap sync android       # Copie dans le projet Android
```

---

## 14. Concepts clés à retenir

### Le flux d'une requête API (de A à Z) :

```
1. L'utilisateur clique sur "Se connecter"
   ↓
2. LoginPage.vue appelle authStore.login({ email, password })
   ↓
3. Le store auth.ts appelle authService.login(credentials)
   ↓
4. Le service auth.ts appelle api.post('/auth/login', credentials)
   ↓
5. L'intercepteur Axios ajoute les headers
   ↓
6. Axios envoie la requête HTTP à http://localhost:8000/api/auth/login
   ↓
7. Laravel reçoit la requête → AuthController@login
   ↓
8. Laravel vérifie les credentials → renvoie { token, user }
   ↓
9. L'intercepteur de réponse Axios laisse passer (status 200)
   ↓
10. Le service auth.ts retourne les données
    ↓
11. Le store auth.ts sauvegarde le token dans localStorage
    ↓
12. LoginPage.vue redirige vers /tabs/dashboard
    ↓
13. Le guard du routeur vérifie isAuthenticated → ✅
    ↓
14. DashboardPage.vue s'affiche et charge les stats
```

### Les patterns importants :

| Pattern | Où ? | Pourquoi ? |
|---|---|---|
| **Services** | `src/services/` | Sépare la logique API de l'interface |
| **Stores** | `src/stores/` | Partage les données entre pages |
| **Guards** | `router/index.ts` | Protège les pages privées |
| **Intercepteurs** | `api.ts` | Automatise les headers et la gestion d'erreurs |
| **Pull-to-refresh** | Toutes les pages | UX mobile native |
| **Swipe-to-delete** | Listes | Interaction mobile native |

---

> **Prochain fichier :** On documentera la prochaine fonctionnalité qu'on développe ensemble !
