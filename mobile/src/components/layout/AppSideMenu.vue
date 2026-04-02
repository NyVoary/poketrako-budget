<template>
  <ion-menu content-id="main-content" menu-id="main-menu" side="start">
    <ion-header>
      <div class="menu-header">
        <div class="menu-avatar">{{ userInitial }}</div>
        <div class="menu-user-info">
          <div class="menu-user-name">{{ authStore.user?.name ?? 'Utilisateur' }}</div>
          <div class="menu-user-email">{{ authStore.user?.email ?? '' }}</div>
        </div>
      </div>
    </ion-header>

    <ion-content>
      <!-- APERÇU -->
      <div class="menu-section-title">Aperçu</div>
      <ion-list lines="none">
        <ion-item button @click="navigate('/tabs/dashboard')" :class="{ active: isActive('/tabs/dashboard') }">
          <ion-icon :icon="trendingUpOutline" slot="start" />
          <ion-label>Tableau de bord</ion-label>
        </ion-item>
        <ion-item button @click="navigate('/tabs/transactions')" :class="{ active: isActive('/tabs/transactions') }">
          <ion-icon :icon="listOutline" slot="start" />
          <ion-label>Transactions</ion-label>
        </ion-item>
        <ion-item button @click="navigate('/tabs/mois')" :class="{ active: isActive('/tabs/mois') }">
          <ion-icon :icon="calendarOutline" slot="start" />
          <ion-label>Mois</ion-label>
        </ion-item>
      </ion-list>

      <!-- ACTIONS RAPIDES -->
      <div class="menu-section-title">Actions rapides</div>
      <ion-list lines="none">
        <ion-item button @click="quickAction('expense')">
          <ion-icon :icon="arrowDownCircleOutline" slot="start" class="icon-danger" />
          <ion-label>Nouvelle dépense</ion-label>
        </ion-item>
        <ion-item button @click="quickAction('income')">
          <ion-icon :icon="arrowUpCircleOutline" slot="start" class="icon-success" />
          <ion-label>Nouveau revenu</ion-label>
        </ion-item>
        <ion-item button @click="quickAction('event')">
          <ion-icon :icon="sparklesOutline" slot="start" class="icon-gold" />
          <ion-label>Nouvel événement</ion-label>
        </ion-item>
      </ion-list>

      <!-- GESTION -->
      <div class="menu-section-title">Gestion</div>
      <ion-list lines="none">
        <ion-item button @click="navigate('/tabs/gestion/categories')">
          <ion-icon :icon="pricetagsOutline" slot="start" />
          <ion-label>Catégories</ion-label>
        </ion-item>
        <ion-item button @click="navigate('/tabs/gestion/fixed-charges')">
          <ion-icon :icon="repeatOutline" slot="start" />
          <ion-label>Charges fixes</ion-label>
        </ion-item>
        <ion-item button @click="navigate('/tabs/gestion/goals')">
          <ion-icon :icon="ribbonOutline" slot="start" />
          <ion-label>Objectifs</ion-label>
        </ion-item>
        <ion-item button @click="navigate('/tabs/gestion/events')">
          <ion-icon :icon="starOutline" slot="start" />
          <ion-label>Événements</ion-label>
        </ion-item>
      </ion-list>

      <!-- COMPTE -->
      <div class="menu-section-title">Compte</div>
      <ion-list lines="none">
        <ion-item button @click="navigate('/tabs/settings')">
          <ion-icon :icon="settingsOutline" slot="start" />
          <ion-label>Réglages</ion-label>
        </ion-item>
        <ion-item button @click="handleLogout" class="logout-item">
          <ion-icon :icon="logOutOutline" slot="start" class="icon-danger" />
          <ion-label class="ion-color-danger">Déconnexion</ion-label>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-menu>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  IonMenu, IonHeader, IonContent, IonList, IonItem, IonLabel, IonIcon,
} from '@ionic/vue'
import { menuController } from '@ionic/vue'
import {
  trendingUpOutline, listOutline, calendarOutline,
  arrowDownCircleOutline, arrowUpCircleOutline, sparklesOutline,
  pricetagsOutline, repeatOutline, ribbonOutline, starOutline,
  settingsOutline, logOutOutline,
} from 'ionicons/icons'
import { useAuthStore } from '../../stores/auth'
import { useUiStore } from '../../stores/ui'

const authStore = useAuthStore()
const uiStore = useUiStore()
const router = useRouter()
const route = useRoute()

const userInitial = computed(() => {
  const name = authStore.user?.name ?? ''
  return name.charAt(0).toUpperCase() || 'P'
})

function isActive(path: string) {
  return route.path.startsWith(path)
}

async function navigate(path: string) {
  await menuController.close('main-menu')
  router.push(path)
}

async function quickAction(type: 'expense' | 'income' | 'event') {
  await menuController.close('main-menu')
  uiStore.openModal(type)
}

async function handleLogout() {
  await menuController.close('main-menu')
  await authStore.logout()
  router.replace('/login')
}
</script>

<style scoped>
ion-menu {
  --width: 280px;
  --background: var(--pk-surface);
}

.menu-header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 24px 20px 20px;
  background: var(--pk-primary);
  color: white;
}

.menu-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
  flex-shrink: 0;
}

.menu-user-name {
  font-weight: 700;
  font-size: 15px;
}

.menu-user-email {
  font-size: 12px;
  opacity: 0.8;
  margin-top: 2px;
}

.menu-section-title {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--pk-gold);
  padding: 18px 20px 6px;
}

ion-item {
  --padding-start: 20px;
  --min-height: 44px;
  --color: var(--pk-text);
  font-size: 14px;
  font-weight: 500;
  border-radius: var(--pk-radius-md);
  margin: 0 8px;
}

ion-item.active {
  --background: var(--pk-primary-light);
  --color: var(--pk-primary);
}

ion-icon {
  color: var(--pk-muted);
  font-size: 18px;
}

ion-item.active ion-icon {
  color: var(--pk-primary);
}

.icon-danger { color: var(--pk-danger) !important; }
.icon-success { color: var(--pk-primary) !important; }
.icon-gold { color: var(--pk-gold) !important; }

.logout-item {
  margin-top: 4px;
}

.logout-item ion-label {
  color: var(--pk-danger) !important;
}
</style>
