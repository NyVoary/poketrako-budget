<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/gestion" />
        </ion-buttons>
        <ion-title>Charges fixes</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="uiStore.openModal('fixed-charge')">
            <ion-icon slot="icon-only" :icon="addOutline" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-refresher slot="fixed" @ionRefresh="handleRefresh">
        <ion-refresher-content />
      </ion-refresher>

      <!-- Loading -->
      <div v-if="store.loading" class="state-container">
        <ion-spinner name="crescent" color="primary" />
      </div>

      <!-- Empty state -->
      <div v-else-if="store.items.length === 0" class="state-container">
        <div class="empty-icon">
          <ion-icon :icon="repeatOutline" />
        </div>
        <div class="empty-title">Aucune charge fixe</div>
        <div class="empty-text">Ajoutez vos dépenses récurrentes (loyer, abonnements, etc.)</div>
        <ion-button fill="solid" @click="uiStore.openModal('fixed-charge')">
          <ion-icon slot="start" :icon="addOutline" />
          Ajouter une charge
        </ion-button>
      </div>

      <!-- List -->
      <div v-else class="charges-content">
        <!-- Summary card -->
        <div class="summary-card">
          <div class="summary-row">
            <span class="summary-label">Total mensuel</span>
            <span class="summary-value">{{ formatMoney(store.totalMonthly) }}</span>
          </div>
          <div class="summary-divider" />
          <div class="summary-row">
            <span class="summary-label">Charges actives</span>
            <span class="summary-count">{{ store.activeCharges.length }}</span>
          </div>
        </div>

        <!-- Active charges -->
        <div class="section">
          <div class="section-header">
            <span class="section-title">Actives</span>
            <span class="section-count">{{ store.activeCharges.length }}</span>
          </div>
          <div class="cards-container">
            <FixedChargeCard
              v-for="charge in store.activeCharges"
              :key="charge.id"
              :charge="charge"
              @edit="handleEdit"
              @delete="handleDelete"
            />
          </div>
        </div>

        <!-- Inactive charges -->
        <div v-if="inactiveCharges.length > 0" class="section">
          <div class="section-header">
            <span class="section-title">Inactives</span>
            <span class="section-count">{{ inactiveCharges.length }}</span>
          </div>
          <div class="cards-container cards-container--faded">
            <FixedChargeCard
              v-for="charge in inactiveCharges"
              :key="charge.id"
              :charge="charge"
              @edit="handleEdit"
              @delete="handleDelete"
            />
          </div>
        </div>
      </div>
    </ion-content>

    <!-- Delete confirmation alert -->
    <ion-alert
      :is-open="!!deleteTarget"
      header="Supprimer la charge ?"
      :message="`Voulez-vous vraiment supprimer « ${deleteTarget?.name} » ?`"
      :buttons="[
        { text: 'Annuler', role: 'cancel', handler: () => { deleteTarget = null } },
        { text: 'Supprimer', role: 'destructive', handler: confirmDelete }
      ]"
      @didDismiss="deleteTarget = null"
    />
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonBackButton,
  IonContent, IonRefresher, IonRefresherContent, IonIcon, IonSpinner, IonAlert,
} from '@ionic/vue'
import { addOutline, repeatOutline } from 'ionicons/icons'
import { useFixedChargesStore } from '../../../stores/fixedCharges'
import { useUiStore } from '../../../stores/ui'
import { useFormatMoney } from '../../../composables/useFormatMoney'
import FixedChargeCard from '../../../components/gestion/FixedChargeCard.vue'
import type { FixedCharge } from '../../../services/fixedCharges'

const store = useFixedChargesStore()
const uiStore = useUiStore()
const { formatMoney } = useFormatMoney()

const deleteTarget = ref<FixedCharge | null>(null)

const inactiveCharges = computed(() => store.items.filter(c => !c.is_active))

async function handleRefresh(event: CustomEvent) {
  await store.fetchAll()
  ;(event.target as HTMLIonRefresherElement).complete()
}

function handleEdit(charge: FixedCharge) {
  uiStore.openModal('fixed-charge', { editCharge: charge })
}

function handleDelete(charge: FixedCharge) {
  deleteTarget.value = charge
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  try {
    await store.remove(deleteTarget.value.id)
  } finally {
    deleteTarget.value = null
  }
}

// Reload when modal closes
watch(() => uiStore.openModalType, (newVal, oldVal) => {
  if (oldVal === 'fixed-charge' && newVal === null) {
    store.fetchAll()
  }
})

onMounted(() => store.fetchAll())
</script>

<style scoped>
.state-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 24px;
  text-align: center;
  gap: 12px;
}

.empty-icon {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--pk-gold-light);
  color: var(--pk-gold);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  margin-bottom: 8px;
}

.empty-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--pk-text);
}

.empty-text {
  font-size: 14px;
  color: var(--pk-muted);
  max-width: 260px;
}

.charges-content {
  padding: 16px;
  padding-bottom: 80px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.summary-card {
  background: var(--pk-surface);
  border-radius: var(--pk-radius-xl);
  padding: 16px;
  box-shadow: var(--pk-shadow-sm);
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.summary-label {
  font-size: 13px;
  color: var(--pk-muted);
  font-weight: 600;
}

.summary-value {
  font-size: 18px;
  font-weight: 700;
  color: var(--pk-danger);
}

.summary-count {
  font-size: 14px;
  font-weight: 700;
  color: var(--pk-text);
}

.summary-divider {
  height: 1px;
  background: var(--pk-border);
  margin: 12px 0;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.section-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--pk-muted);
  text-transform: uppercase;
  letter-spacing: 0.07em;
}

.section-count {
  font-size: 12px;
  font-weight: 600;
  color: var(--pk-muted);
  background: var(--pk-border);
  padding: 2px 8px;
  border-radius: 10px;
}

.cards-container {
  background: var(--pk-surface);
  border-radius: var(--pk-radius-xl);
  overflow: hidden;
  box-shadow: var(--pk-shadow-sm);
}

.cards-container--faded {
  opacity: 0.6;
}
</style>
