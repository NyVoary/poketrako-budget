<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/gestion" />
        </ion-buttons>
        <ion-title>Événements</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="uiStore.openModal('event')">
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
          <ion-icon :icon="starOutline" />
        </div>
        <div class="empty-title">Aucun événement</div>
        <div class="empty-text">Planifiez vos événements spéciaux (vacances, fêtes, etc.)</div>
        <ion-button fill="solid" @click="uiStore.openModal('event')">
          <ion-icon slot="start" :icon="addOutline" />
          Créer un événement
        </ion-button>
      </div>

      <!-- List -->
      <div v-else class="events-content">
        <!-- Summary card -->
        <div class="summary-card">
          <div class="summary-row">
            <div class="summary-item">
              <div class="summary-value">{{ store.upcomingEvents.length }}</div>
              <div class="summary-label">À venir</div>
            </div>
            <div class="summary-divider" />
            <div class="summary-item">
              <div class="summary-value summary-value--warning">{{ store.ongoingEvents.length }}</div>
              <div class="summary-label">En cours</div>
            </div>
            <div class="summary-divider" />
            <div class="summary-item">
              <div class="summary-value">{{ formatMoney(totalReservation) }}</div>
              <div class="summary-label">Réserv./mois</div>
            </div>
          </div>
        </div>

        <!-- Ongoing events -->
        <div v-if="store.ongoingEvents.length > 0" class="section">
          <div class="section-header">
            <span class="section-title">En cours</span>
            <span class="section-count">{{ store.ongoingEvents.length }}</span>
          </div>
          <div class="cards-list">
            <EventCard
              v-for="event in store.ongoingEvents"
              :key="event.id"
              :event="event"
              @complete="handleComplete"
              @edit="handleEdit"
              @delete="handleDelete"
            />
          </div>
        </div>

        <!-- Upcoming events -->
        <div v-if="store.upcomingEvents.length > 0" class="section">
          <div class="section-header">
            <span class="section-title">À venir</span>
            <span class="section-count">{{ store.upcomingEvents.length }}</span>
          </div>
          <div class="cards-list">
            <EventCard
              v-for="event in store.upcomingEvents"
              :key="event.id"
              :event="event"
              @complete="handleComplete"
              @edit="handleEdit"
              @delete="handleDelete"
            />
          </div>
        </div>

        <!-- Completed events -->
        <div v-if="completedEvents.length > 0" class="section">
          <div class="section-header">
            <span class="section-title">Terminés</span>
            <span class="section-count">{{ completedEvents.length }}</span>
          </div>
          <div class="cards-list cards-list--faded">
            <EventCard
              v-for="event in completedEvents"
              :key="event.id"
              :event="event"
              @complete="handleComplete"
              @edit="handleEdit"
              @delete="handleDelete"
            />
          </div>
        </div>

        <!-- Cancelled events -->
        <div v-if="cancelledEvents.length > 0" class="section">
          <div class="section-header">
            <span class="section-title">Annulés</span>
            <span class="section-count">{{ cancelledEvents.length }}</span>
          </div>
          <div class="cards-list cards-list--faded">
            <EventCard
              v-for="event in cancelledEvents"
              :key="event.id"
              :event="event"
              @complete="handleComplete"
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
      header="Supprimer l'événement ?"
      :message="`Voulez-vous vraiment supprimer « ${deleteTarget?.name} » ?`"
      :buttons="[
        { text: 'Annuler', role: 'cancel', handler: () => { deleteTarget = null } },
        { text: 'Supprimer', role: 'destructive', handler: confirmDelete }
      ]"
      @didDismiss="deleteTarget = null"
    />

    <!-- Complete confirmation alert -->
    <ion-alert
      :is-open="!!completeTarget"
      header="Terminer l'événement ?"
      :message="`Marquer « ${completeTarget?.name} » comme terminé ?`"
      :buttons="[
        { text: 'Annuler', role: 'cancel', handler: () => { completeTarget = null } },
        { text: 'Terminer', handler: confirmComplete }
      ]"
      @didDismiss="completeTarget = null"
    />
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonBackButton,
  IonContent, IonRefresher, IonRefresherContent, IonIcon, IonSpinner, IonAlert,
} from '@ionic/vue'
import { addOutline, starOutline } from 'ionicons/icons'
import { useEventsStore } from '../../../stores/events'
import { useUiStore } from '../../../stores/ui'
import { useFormatMoney } from '../../../composables/useFormatMoney'
import EventCard from '../../../components/gestion/EventCard.vue'
import type { AppEvent } from '../../../services/events'

const store = useEventsStore()
const uiStore = useUiStore()
const { formatMoney } = useFormatMoney()

const deleteTarget = ref<AppEvent | null>(null)
const completeTarget = ref<AppEvent | null>(null)

const completedEvents = computed(() => store.items.filter(e => e.status === 'completed'))
const cancelledEvents = computed(() => store.items.filter(e => e.status === 'cancelled'))
const totalReservation = computed(() =>
  store.activeEvents.reduce((sum, e) => sum + (e.monthly_reservation ?? 0), 0)
)

async function handleRefresh(event: CustomEvent) {
  await store.fetchAll()
  ;(event.target as HTMLIonRefresherElement).complete()
}

function handleComplete(event: AppEvent) {
  completeTarget.value = event
}

function handleEdit(event: AppEvent) {
  uiStore.openModal('event', { editEvent: event })
}

function handleDelete(event: AppEvent) {
  deleteTarget.value = event
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  try {
    await store.remove(deleteTarget.value.id)
  } finally {
    deleteTarget.value = null
  }
}

async function confirmComplete() {
  if (!completeTarget.value) return
  try {
    await store.complete(completeTarget.value.id)
  } finally {
    completeTarget.value = null
  }
}

// Reload when modal closes
watch(() => uiStore.openModalType, (newVal, oldVal) => {
  if (oldVal === 'event' && newVal === null) {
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

.events-content {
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
  align-items: center;
  justify-content: space-around;
}

.summary-item {
  text-align: center;
  flex: 1;
}

.summary-value {
  font-size: 18px;
  font-weight: 700;
  color: var(--pk-text);
}

.summary-value--warning {
  color: var(--pk-gold);
}

.summary-label {
  font-size: 11px;
  color: var(--pk-muted);
  font-weight: 600;
  margin-top: 2px;
}

.summary-divider {
  width: 1px;
  height: 32px;
  background: var(--pk-border);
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

.cards-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.cards-list--faded {
  opacity: 0.6;
}
</style>
