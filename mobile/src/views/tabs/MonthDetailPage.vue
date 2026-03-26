<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/months"></ion-back-button>
        </ion-buttons>
        <ion-title>{{ pageTitle }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <ion-refresher slot="fixed" @ionRefresh="doRefresh($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      <div v-if="loading" class="loading-container">
        <ion-spinner name="crescent"></ion-spinner>
      </div>

      <template v-else-if="month">
        <!-- Month Summary -->
        <ion-card>
          <ion-card-content>
            <ion-grid>
              <ion-row>
                <ion-col size="4" class="summary-col">
                  <p class="summary-label">Revenu</p>
                  <p class="summary-value success">{{ formatMoney(month.revenue) }}</p>
                </ion-col>
                <ion-col size="4" class="summary-col">
                  <p class="summary-label">Solde</p>
                  <p class="summary-value primary">{{ formatMoney(month.balance) }}</p>
                </ion-col>
                <ion-col size="4" class="summary-col">
                  <p class="summary-label">Statut</p>
                  <ion-badge :color="month.status === 'active' ? 'success' : 'medium'">
                    {{ month.status === 'active' ? 'Actif' : 'Clôturé' }}
                  </ion-badge>
                </ion-col>
              </ion-row>
            </ion-grid>
          </ion-card-content>
        </ion-card>

        <!-- Transactions -->
        <div class="section-header">
          <h3>Transactions</h3>
          <ion-badge>{{ transactions.length }}</ion-badge>
        </div>

        <ion-list v-if="transactions.length">
          <ion-item-sliding v-for="tx in transactions" :key="tx.id">
            <ion-item>
              <ion-icon
                slot="start"
                :icon="tx.type === 'income' ? arrowUpCircleOutline : arrowDownCircleOutline"
                :color="tx.type === 'income' ? 'success' : 'danger'"
              ></ion-icon>
              <ion-label>
                <h3>{{ tx.description || tx.category?.name || 'Transaction' }}</h3>
                <p>{{ tx.date }} {{ tx.category ? '· ' + tx.category.name : '' }}</p>
              </ion-label>
              <ion-note slot="end" :color="tx.type === 'income' ? 'success' : 'danger'">
                {{ tx.type === 'income' ? '+' : '-' }}{{ formatMoney(tx.amount) }}
              </ion-note>
            </ion-item>
            <ion-item-options side="end">
              <ion-item-option color="danger" @click="deleteTransaction(tx.id)">
                <ion-icon :icon="trashOutline" slot="icon-only"></ion-icon>
              </ion-item-option>
            </ion-item-options>
          </ion-item-sliding>
        </ion-list>

        <div v-else class="empty-state">
          <p>Aucune transaction pour ce mois</p>
        </div>
      </template>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonButtons, IonBackButton, IonCard, IonCardContent,
  IonGrid, IonRow, IonCol, IonList, IonItem, IonItemSliding,
  IonItemOptions, IonItemOption, IonLabel, IonNote, IonBadge,
  IonIcon, IonSpinner, IonRefresher, IonRefresherContent,
  alertController,
} from '@ionic/vue';
import { arrowUpCircleOutline, arrowDownCircleOutline, trashOutline } from 'ionicons/icons';
import { monthsService, type Month, type Transaction } from '../../services/months';

const route = useRoute();
const month = ref<Month | null>(null);
const transactions = ref<Transaction[]>([]);
const loading = ref(false);

const monthNames = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

const pageTitle = computed(() => {
  if (!month.value) return 'Détail du mois';
  return `${monthNames[month.value.month - 1]} ${month.value.year}`;
});

function formatMoney(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency', currency: 'MGA', minimumFractionDigits: 0,
  }).format(amount);
}

async function fetchData() {
  const id = Number(route.params.id);
  loading.value = true;
  try {
    const [m, txs] = await Promise.all([
      monthsService.getOne(id),
      monthsService.getTransactions(id),
    ]);
    month.value = m;
    transactions.value = txs;
  } catch (err) {
    console.error('Erreur:', err);
  } finally {
    loading.value = false;
  }
}

async function deleteTransaction(txId: number) {
  const alert = await alertController.create({
    header: 'Confirmer',
    message: 'Supprimer cette transaction ?',
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      {
        text: 'Supprimer',
        role: 'destructive',
        handler: async () => {
          const id = Number(route.params.id);
          await monthsService.deleteTransaction(id, txId);
          await fetchData();
        },
      },
    ],
  });
  await alert.present();
}

async function doRefresh(event: any) {
  await fetchData();
  event.target.complete();
}

onMounted(fetchData);
</script>

<style scoped>
.loading-container {
  display: flex; justify-content: center; padding: 3rem;
}
.summary-col { text-align: center; }
.summary-label { font-size: 0.75rem; color: var(--ion-color-medium); margin: 0; }
.summary-value { font-size: 1rem; font-weight: 700; margin: 4px 0 0; }
.summary-value.success { color: var(--ion-color-success); }
.summary-value.primary { color: var(--ion-color-primary); }
.section-header {
  display: flex; align-items: center; gap: 8px;
  margin: 1rem 0 0.5rem;
}
.section-header h3 { margin: 0; font-size: 1.1rem; }
.empty-state { text-align: center; padding: 2rem; color: var(--ion-color-medium); }
</style>
