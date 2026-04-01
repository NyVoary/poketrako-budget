<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Tableau de bord</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <ion-refresher slot="fixed" @ionRefresh="doRefresh($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      <!-- Loading -->
      <div v-if="store.loading" class="loading-container">
        <ion-spinner name="crescent"></ion-spinner>
        <p>Chargement...</p>
      </div>

      <!-- Error -->
      <ion-card v-else-if="store.error" color="danger">
        <ion-card-content>
          <p>{{ store.error }}</p>
          <ion-button fill="clear" color="light" @click="store.fetchCurrentMonth()">
            Réessayer
          </ion-button>
        </ion-card-content>
      </ion-card>

      <!-- Dashboard Content -->
      <template v-else-if="stats">
        <!-- Month Header -->
        <div class="month-header">
          <h2>{{ monthName }} {{ stats.month.year }}</h2>
          <ion-badge :color="stats.month.status === 'active' ? 'success' : 'medium'">
            {{ stats.month.status === 'active' ? 'Actif' : 'Clôturé' }}
          </ion-badge>
        </div>

        <!-- Stats Cards -->
        <ion-grid>
          <ion-row>
            <ion-col size="6">
              <ion-card class="stat-card revenue">
                <ion-card-content>
                  <ion-icon :icon="trendingUpOutline" color="success"></ion-icon>
                  <p class="stat-label">Revenus</p>
                  <p class="stat-value success">{{ formatMoney(stats.total_revenues) }}</p>
                </ion-card-content>
              </ion-card>
            </ion-col>
            <ion-col size="6">
              <ion-card class="stat-card expense">
                <ion-card-content>
                  <ion-icon :icon="trendingDownOutline" color="danger"></ion-icon>
                  <p class="stat-label">Dépenses</p>
                  <p class="stat-value danger">{{ formatMoney(stats.total_expenses) }}</p>
                </ion-card-content>
              </ion-card>
            </ion-col>
          </ion-row>
          <ion-row>
            <ion-col size="6">
              <ion-card class="stat-card balance">
                <ion-card-content>
                  <ion-icon :icon="walletOutline" color="primary"></ion-icon>
                  <p class="stat-label">Solde</p>
                  <p class="stat-value primary">{{ formatMoney(stats.balance) }}</p>
                </ion-card-content>
              </ion-card>
            </ion-col>
            <ion-col size="6">
              <ion-card class="stat-card transactions">
                <ion-card-content>
                  <ion-icon :icon="receiptOutline" color="tertiary"></ion-icon>
                  <p class="stat-label">Transactions</p>
                  <p class="stat-value tertiary">{{ stats.transaction_count }}</p>
                </ion-card-content>
              </ion-card>
            </ion-col>
          </ion-row>
        </ion-grid>

        <!-- Fixed Charges Summary -->
        <ion-card v-if="stats.fixed_charges">
          <ion-card-header>
            <ion-card-title>Charges fixes</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <div class="charges-summary">
              <div class="charge-stat">
                <span class="charge-label">Total</span>
                <span class="charge-value">{{ formatMoney(stats.fixed_charges.total) }}</span>
              </div>
              <div class="charge-stat">
                <span class="charge-label">Payées</span>
                <ion-badge color="success">{{ stats.fixed_charges.paid }}</ion-badge>
              </div>
              <div class="charge-stat">
                <span class="charge-label">Impayées</span>
                <ion-badge color="warning">{{ stats.fixed_charges.unpaid }}</ion-badge>
              </div>
            </div>
          </ion-card-content>
        </ion-card>

        <!-- Expense Breakdown -->
        <ion-card v-if="stats.expense_breakdown?.length">
          <ion-card-header>
            <ion-card-title>Dépenses par catégorie</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <ion-list>
              <ion-item v-for="item in stats.expense_breakdown" :key="item.category">
                <ion-label>{{ item.category }}</ion-label>
                <ion-note slot="end">{{ formatMoney(item.total) }}</ion-note>
              </ion-item>
            </ion-list>
          </ion-card-content>
        </ion-card>
      </template>

      <!-- No Data -->
      <div v-else class="empty-state">
        <ion-icon :icon="calendarOutline" class="empty-icon"></ion-icon>
        <h3>Aucun mois actif</h3>
        <p>Créez un mois pour commencer à suivre vos dépenses</p>
        <ion-button router-link="/tabs/months">
          Voir les mois
        </ion-button>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent,
  IonGrid, IonRow, IonCol, IonList, IonItem, IonLabel,
  IonNote, IonBadge, IonButton, IonIcon, IonSpinner,
  IonRefresher, IonRefresherContent,
} from '@ionic/vue';
import {
  trendingUpOutline, trendingDownOutline, walletOutline,
  receiptOutline, calendarOutline,
} from 'ionicons/icons';
import { useDashboardStore } from '../../stores/dashboard';

const store = useDashboardStore();
const stats = computed(() => store.currentMonth);

const monthNames = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

const monthName = computed(() => {
  if (!stats.value?.month) return '';
  return monthNames[stats.value.month.month - 1] || '';
});

function formatMoney(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'MGA',
    minimumFractionDigits: 0,
  }).format(amount);
}

async function doRefresh(event: any) {
  await store.fetchCurrentMonth();
  event.target.complete();
}

onMounted(() => {
  store.fetchCurrentMonth();
});
</script>

<style scoped>
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 200px;
}

.month-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.month-header h2 {
  margin: 0;
  font-size: 1.4rem;
  font-weight: 600;
}

.stat-card {
  margin: 4px;
}

.stat-card ion-card-content {
  text-align: center;
  padding: 12px 8px;
}

.stat-card ion-icon {
  font-size: 1.5rem;
}

.stat-label {
  font-size: 0.75rem;
  color: var(--ion-color-medium);
  margin: 4px 0;
}

.stat-value {
  font-size: 1.1rem;
  font-weight: 700;
  margin: 0;
}

.stat-value.success { color: var(--ion-color-success); }
.stat-value.danger { color: var(--ion-color-danger); }
.stat-value.primary { color: var(--ion-color-primary); }
.stat-value.tertiary { color: var(--ion-color-tertiary); }

.charges-summary {
  display: flex;
  justify-content: space-around;
}

.charge-stat {
  text-align: center;
}

.charge-label {
  display: block;
  font-size: 0.75rem;
  color: var(--ion-color-medium);
  margin-bottom: 4px;
}

.charge-value {
  font-weight: 600;
}

.empty-state {
  text-align: center;
  padding: 3rem 1rem;
}

.empty-icon {
  font-size: 4rem;
  color: var(--ion-color-medium);
}

.empty-state h3 {
  margin: 1rem 0 0.5rem;
}

.empty-state p {
  color: var(--ion-color-medium);
}
</style>
