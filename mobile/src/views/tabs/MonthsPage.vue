<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Mois</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <ion-refresher slot="fixed" @ionRefresh="doRefresh($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      <div v-if="loading" class="loading-container">
        <ion-spinner name="crescent"></ion-spinner>
      </div>

      <ion-list v-else-if="months.length">
        <ion-item
          v-for="month in months"
          :key="month.id"
          :router-link="`/tabs/months/${month.id}`"
          detail
        >
          <ion-icon :icon="calendarOutline" slot="start" :color="month.status === 'active' ? 'primary' : 'medium'"></ion-icon>
          <ion-label>
            <h2>{{ monthNames[month.month - 1] }} {{ month.year }}</h2>
            <p>Revenu: {{ formatMoney(month.revenue) }} | Solde: {{ formatMoney(month.balance) }}</p>
          </ion-label>
          <ion-badge slot="end" :color="month.status === 'active' ? 'success' : 'medium'">
            {{ month.status === 'active' ? 'Actif' : 'Clôturé' }}
          </ion-badge>
        </ion-item>
      </ion-list>

      <div v-else class="empty-state">
        <ion-icon :icon="calendarOutline" class="empty-icon"></ion-icon>
        <h3>Aucun mois</h3>
        <p>Commencez par créer votre premier mois</p>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonList, IonItem, IonLabel, IonBadge, IonIcon, IonSpinner,
  IonRefresher, IonRefresherContent,
} from '@ionic/vue';
import { calendarOutline } from 'ionicons/icons';
import { monthsService, type Month } from '../../services/months';

const months = ref<Month[]>([]);
const loading = ref(false);

const monthNames = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

function formatMoney(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency', currency: 'MGA', minimumFractionDigits: 0,
  }).format(amount);
}

async function fetchMonths() {
  loading.value = true;
  try {
    months.value = await monthsService.getAll();
  } catch (err) {
    console.error('Erreur chargement mois:', err);
  } finally {
    loading.value = false;
  }
}

async function doRefresh(event: any) {
  await fetchMonths();
  event.target.complete();
}

onMounted(fetchMonths);
</script>

<style scoped>
.loading-container {
  display: flex; justify-content: center; padding: 3rem;
}
.empty-state {
  text-align: center; padding: 3rem 1rem;
}
.empty-icon {
  font-size: 4rem; color: var(--ion-color-medium);
}
</style>
