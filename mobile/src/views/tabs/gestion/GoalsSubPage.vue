<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/gestion" />
        </ion-buttons>
        <ion-title>Objectifs</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="uiStore.openModal('goal')">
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
          <ion-icon :icon="ribbonOutline" />
        </div>
        <div class="empty-title">Aucun objectif</div>
        <div class="empty-text">Créez des objectifs d'épargne pour atteindre vos rêves</div>
        <ion-button fill="solid" @click="uiStore.openModal('goal')">
          <ion-icon slot="start" :icon="addOutline" />
          Créer un objectif
        </ion-button>
      </div>

      <!-- List -->
      <div v-else class="goals-content">
        <!-- Summary card -->
        <div class="summary-card">
          <div class="summary-main">
            <div class="summary-amount">{{ formatMoney(store.totalSaved) }}</div>
            <div class="summary-label">Total épargné</div>
          </div>
          <div class="summary-stats">
            <div class="stat-item">
              <div class="stat-value">{{ store.activeGoals.length }}</div>
              <div class="stat-label">En cours</div>
            </div>
            <div class="stat-divider" />
            <div class="stat-item">
              <div class="stat-value stat-value--success">{{ store.completedGoals.length }}</div>
              <div class="stat-label">Atteints</div>
            </div>
          </div>
        </div>

        <!-- Active goals -->
        <div v-if="store.activeGoals.length > 0" class="section">
          <div class="section-header">
            <span class="section-title">En cours</span>
            <span class="section-count">{{ store.activeGoals.length }}</span>
          </div>
          <div class="cards-list">
            <GoalCard
              v-for="goal in store.activeGoals"
              :key="goal.id"
              :goal="goal"
              @contribute="handleContribute"
              @edit="handleEdit"
              @delete="handleDelete"
            />
          </div>
        </div>

        <!-- Completed goals -->
        <div v-if="store.completedGoals.length > 0" class="section">
          <div class="section-header">
            <span class="section-title">Atteints</span>
            <span class="section-count">{{ store.completedGoals.length }}</span>
          </div>
          <div class="cards-list cards-list--faded">
            <GoalCard
              v-for="goal in store.completedGoals"
              :key="goal.id"
              :goal="goal"
              @contribute="handleContribute"
              @edit="handleEdit"
              @delete="handleDelete"
            />
          </div>
        </div>

        <!-- Cancelled goals -->
        <div v-if="cancelledGoals.length > 0" class="section">
          <div class="section-header">
            <span class="section-title">Annulés</span>
            <span class="section-count">{{ cancelledGoals.length }}</span>
          </div>
          <div class="cards-list cards-list--faded">
            <GoalCard
              v-for="goal in cancelledGoals"
              :key="goal.id"
              :goal="goal"
              @contribute="handleContribute"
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
      header="Supprimer l'objectif ?"
      :message="`Voulez-vous vraiment supprimer « ${deleteTarget?.name} » ?`"
      :buttons="[
        { text: 'Annuler', role: 'cancel', handler: () => { deleteTarget = null } },
        { text: 'Supprimer', role: 'destructive', handler: confirmDelete }
      ]"
      @didDismiss="deleteTarget = null"
    />

    <!-- Contribute modal -->
    <ion-modal :is-open="!!contributeTarget" @didDismiss="contributeTarget = null">
      <ion-header>
        <ion-toolbar>
          <ion-title>Mettre de côté</ion-title>
          <ion-buttons slot="end">
            <ion-button @click="contributeTarget = null">Fermer</ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-header>
      <ion-content class="ion-padding">
        <div v-if="contributeTarget" class="contribute-content">
          <div class="contribute-info">
            <div class="contribute-name">{{ contributeTarget.name }}</div>
            <div class="contribute-progress">
              {{ formatMoney(contributeTarget.current_amount) }} / {{ formatMoney(contributeTarget.target_amount) }}
            </div>
          </div>

          <ion-item>
            <ion-input
              v-model.number="contributeAmount"
              label="Montant"
              label-placement="floating"
              type="number"
              inputmode="numeric"
              :placeholder="contributeTarget.monthly_recommendation ? `Recommandé : ${formatMoney(contributeTarget.monthly_recommendation)}` : ''"
            />
          </ion-item>

          <ion-button
            expand="block"
            :disabled="!contributeAmount || contributeAmount <= 0 || contributing"
            @click="submitContribution"
          >
            <ion-spinner v-if="contributing" name="crescent" />
            <span v-else>Confirmer</span>
          </ion-button>
        </div>
      </ion-content>
    </ion-modal>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonBackButton,
  IonContent, IonRefresher, IonRefresherContent, IonIcon, IonSpinner, IonAlert,
  IonModal, IonItem, IonInput,
} from '@ionic/vue'
import { addOutline, ribbonOutline } from 'ionicons/icons'
import { useGoalsStore } from '../../../stores/goals'
import { useUiStore } from '../../../stores/ui'
import { useFormatMoney } from '../../../composables/useFormatMoney'
import GoalCard from '../../../components/gestion/GoalCard.vue'
import type { Goal } from '../../../services/goals'

const store = useGoalsStore()
const uiStore = useUiStore()
const { formatMoney } = useFormatMoney()

const deleteTarget = ref<Goal | null>(null)
const contributeTarget = ref<Goal | null>(null)
const contributeAmount = ref<number | null>(null)
const contributing = ref(false)

const cancelledGoals = computed(() => store.items.filter(g => g.status === 'cancelled'))

async function handleRefresh(event: CustomEvent) {
  await store.fetchAll()
  ;(event.target as HTMLIonRefresherElement).complete()
}

function handleContribute(goal: Goal) {
  contributeTarget.value = goal
  contributeAmount.value = goal.monthly_recommendation ?? null
}

function handleEdit(goal: Goal) {
  uiStore.openModal('goal', { editGoal: goal })
}

function handleDelete(goal: Goal) {
  deleteTarget.value = goal
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  try {
    await store.remove(deleteTarget.value.id)
  } finally {
    deleteTarget.value = null
  }
}

async function submitContribution() {
  if (!contributeTarget.value || !contributeAmount.value) return
  contributing.value = true
  try {
    await store.addFunds(contributeTarget.value.id, contributeAmount.value)
    contributeTarget.value = null
    contributeAmount.value = null
  } finally {
    contributing.value = false
  }
}

// Reload when modal closes
watch(() => uiStore.openModalType, (newVal, oldVal) => {
  if (oldVal === 'goal' && newVal === null) {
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
  background: var(--pk-primary-light);
  color: var(--pk-primary);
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

.goals-content {
  padding: 16px;
  padding-bottom: 80px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.summary-card {
  background: linear-gradient(135deg, var(--pk-primary) 0%, #1B4332 100%);
  border-radius: var(--pk-radius-2xl);
  padding: 20px;
  color: white;
}

.summary-main {
  text-align: center;
  margin-bottom: 16px;
}

.summary-amount {
  font-size: 28px;
  font-weight: 800;
}

.summary-label {
  font-size: 13px;
  opacity: 0.85;
  margin-top: 4px;
}

.summary-stats {
  display: flex;
  justify-content: center;
  gap: 32px;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
}

.stat-value--success {
  color: #7DD87D;
}

.stat-label {
  font-size: 11px;
  opacity: 0.75;
  margin-top: 2px;
}

.stat-divider {
  width: 1px;
  background: rgba(255,255,255,0.25);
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

.contribute-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.contribute-info {
  text-align: center;
  padding: 16px;
  background: var(--pk-border);
  border-radius: var(--pk-radius-xl);
}

.contribute-name {
  font-size: 16px;
  font-weight: 700;
  color: var(--pk-text);
}

.contribute-progress {
  font-size: 14px;
  color: var(--pk-muted);
  margin-top: 4px;
}
</style>
