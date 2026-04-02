<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button menu="main-menu" />
        </ion-buttons>
        <ion-title>Gestion</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-refresher slot="fixed" @ionRefresh="handleRefresh">
        <ion-refresher-content />
      </ion-refresher>

      <div class="gestion-content">
        <!-- Stats rapides -->
        <div class="quick-stats">
          <div class="quick-stat">
            <div class="quick-stat-value">{{ formatMoney(fixedChargesStore.totalMonthly) }}</div>
            <div class="quick-stat-label">Charges fixes/mois</div>
          </div>
          <div class="quick-stat">
            <div class="quick-stat-value">{{ formatMoney(goalsStore.totalSaved) }}</div>
            <div class="quick-stat-label">Total épargné</div>
          </div>
          <div class="quick-stat">
            <div class="quick-stat-value">{{ goalsStore.completedGoals.length }}/{{ goalsStore.items.length }}</div>
            <div class="quick-stat-label">Objectifs atteints</div>
          </div>
        </div>

        <!-- Grid de navigation -->
        <div class="section-title">Gérer</div>
        <div class="mgmt-grid">
          <div class="mgmt-card" @click="router.push('/tabs/gestion/categories')">
            <div class="mgmt-card-icon mgmt-card-icon--green">
              <ion-icon :icon="pricetagsOutline" />
            </div>
            <div class="mgmt-card-body">
              <div class="mgmt-card-title">Catégories</div>
              <div class="mgmt-card-sub">{{ categoriesStore.items.length }} catégories</div>
            </div>
            <ion-icon :icon="chevronForwardOutline" class="mgmt-card-arrow" />
          </div>

          <div class="mgmt-card" @click="router.push('/tabs/gestion/fixed-charges')">
            <div class="mgmt-card-icon mgmt-card-icon--gold">
              <ion-icon :icon="repeatOutline" />
            </div>
            <div class="mgmt-card-body">
              <div class="mgmt-card-title">Charges fixes</div>
              <div class="mgmt-card-sub">{{ fixedChargesStore.activeCharges.length }} actives</div>
            </div>
            <ion-icon :icon="chevronForwardOutline" class="mgmt-card-arrow" />
          </div>

          <div class="mgmt-card" @click="router.push('/tabs/gestion/goals')">
            <div class="mgmt-card-icon mgmt-card-icon--primary">
              <ion-icon :icon="ribbonOutline" />
            </div>
            <div class="mgmt-card-body">
              <div class="mgmt-card-title">Objectifs</div>
              <div class="mgmt-card-sub">{{ goalsStore.activeGoals.length }} en cours</div>
            </div>
            <ion-icon :icon="chevronForwardOutline" class="mgmt-card-arrow" />
          </div>

          <div class="mgmt-card" @click="router.push('/tabs/gestion/events')">
            <div class="mgmt-card-icon mgmt-card-icon--star">
              <ion-icon :icon="starOutline" />
            </div>
            <div class="mgmt-card-body">
              <div class="mgmt-card-title">Événements</div>
              <div class="mgmt-card-sub">{{ eventsStore.activeEvents.length }} actifs</div>
            </div>
            <ion-icon :icon="chevronForwardOutline" class="mgmt-card-arrow" />
          </div>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonMenuButton,
  IonContent, IonRefresher, IonRefresherContent, IonIcon,
} from '@ionic/vue'
import { useRouter } from 'vue-router'
import {
  pricetagsOutline, repeatOutline, ribbonOutline, starOutline, chevronForwardOutline,
} from 'ionicons/icons'
import { useFixedChargesStore } from '../../../stores/fixedCharges'
import { useGoalsStore } from '../../../stores/goals'
import { useEventsStore } from '../../../stores/events'
import { useFormatMoney } from '../../../composables/useFormatMoney'

// Simple local categories store usage
import { ref } from 'vue'
import { categoriesService, type Category } from '../../../services/categories'

const router = useRouter()
const fixedChargesStore = useFixedChargesStore()
const goalsStore = useGoalsStore()
const eventsStore = useEventsStore()
const { formatMoney } = useFormatMoney()

const categoriesStore = { items: ref<Category[]>([]) }

async function loadAll() {
  await Promise.all([
    fixedChargesStore.fetchAll(),
    goalsStore.fetchAll(),
    eventsStore.fetchAll(),
    categoriesService.getAll().then(c => { categoriesStore.items.value = c }),
  ])
}

async function handleRefresh(event: CustomEvent) {
  await loadAll()
  ;(event.target as HTMLIonRefresherElement).complete()
}

onMounted(loadAll)
</script>

<style scoped>
.gestion-content { padding: 16px; padding-bottom: 80px; display: flex; flex-direction: column; gap: 20px; }

.quick-stats {
  display: grid; grid-template-columns: repeat(3, 1fr);
  background: var(--pk-surface); border-radius: var(--pk-radius-2xl);
  box-shadow: var(--pk-shadow-sm); overflow: hidden;
}

.quick-stat {
  padding: 16px 8px; text-align: center;
  border-right: 1px solid var(--pk-border);
}
.quick-stat:last-child { border-right: none; }

.quick-stat-value { font-size: 14px; font-weight: 700; color: var(--pk-text); }
.quick-stat-label { font-size: 10px; color: var(--pk-muted); margin-top: 4px; font-weight: 600; }

.section-title {
  font-size: 13px; font-weight: 700; color: var(--pk-muted);
  text-transform: uppercase; letter-spacing: 0.07em;
}

.mgmt-grid { display: flex; flex-direction: column; gap: 10px; }

.mgmt-card {
  display: flex; align-items: center; gap: 14px;
  background: var(--pk-surface); border-radius: var(--pk-radius-xl);
  padding: 16px; box-shadow: var(--pk-shadow-sm);
  cursor: pointer; transition: transform 0.1s ease;
}
.mgmt-card:active { transform: scale(0.98); }

.mgmt-card-icon {
  width: 44px; height: 44px; border-radius: var(--pk-radius-md);
  display: flex; align-items: center; justify-content: center;
  font-size: 20px; flex-shrink: 0;
}
.mgmt-card-icon--green { background: var(--pk-primary-light); color: var(--pk-primary); }
.mgmt-card-icon--gold { background: var(--pk-gold-light); color: var(--pk-gold); }
.mgmt-card-icon--primary { background: rgba(45,106,79,0.08); color: var(--pk-primary); }
.mgmt-card-icon--star { background: rgba(184,150,90,0.08); color: var(--pk-gold); }

.mgmt-card-body { flex: 1; }
.mgmt-card-title { font-size: 15px; font-weight: 700; color: var(--pk-text); }
.mgmt-card-sub { font-size: 12px; color: var(--pk-muted); margin-top: 2px; }

.mgmt-card-arrow { font-size: 16px; color: var(--pk-border); }
</style>
