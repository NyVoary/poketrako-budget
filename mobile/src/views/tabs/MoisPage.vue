<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button menu="main-menu" />
        </ion-buttons>
        <ion-title>Mois</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-refresher slot="fixed" @ionRefresh="handleRefresh">
        <ion-refresher-content />
      </ion-refresher>

      <!-- Loading -->
      <div v-if="loading" class="state-container">
        <ion-spinner name="crescent" color="primary" />
      </div>

      <!-- Empty state -->
      <div v-else-if="months.length === 0" class="state-container">
        <div class="empty-icon">
          <ion-icon :icon="calendarOutline" />
        </div>
        <div class="empty-title">Aucun mois</div>
        <div class="empty-text">Commencez par activer votre premier mois de budget</div>
        <ion-button fill="solid" @click="showActivateModal = true">
          <ion-icon slot="start" :icon="addOutline" />
          Activer un mois
        </ion-button>
      </div>

      <!-- Months list -->
      <div v-else class="months-content">
        <!-- Current/Active month card -->
        <div v-if="activeMonth" class="active-month-card" @click="openMonthDetail(activeMonth)">
          <div class="active-month-badge">Mois actif</div>
          <div class="active-month-name">{{ formatMonthName(activeMonth) }}</div>
          <div class="active-month-stats">
            <div class="stat">
              <div class="stat-label">Revenu</div>
              <div class="stat-value">{{ formatMoney(activeMonth.revenue) }}</div>
            </div>
            <div class="stat-divider" />
            <div class="stat">
              <div class="stat-label">Solde</div>
              <div class="stat-value" :class="activeMonth.balance >= 0 ? 'positive' : 'negative'">
                {{ formatMoney(activeMonth.balance) }}
              </div>
            </div>
          </div>
          <ion-icon :icon="chevronForwardOutline" class="active-month-arrow" />
        </div>

        <!-- New month button -->
        <ion-button
          v-if="!activeMonth"
          expand="block"
          class="activate-btn"
          @click="showActivateModal = true"
        >
          <ion-icon slot="start" :icon="addOutline" />
          Activer un nouveau mois
        </ion-button>

        <!-- Past months -->
        <div v-if="closedMonths.length > 0" class="section">
          <div class="section-header">
            <span class="section-title">Historique</span>
            <span class="section-count">{{ closedMonths.length }}</span>
          </div>
          <div class="months-list">
            <div
              v-for="month in closedMonths"
              :key="month.id"
              class="month-item"
              @click="openMonthDetail(month)"
            >
              <div class="month-icon">
                <ion-icon :icon="calendarOutline" />
              </div>
              <div class="month-info">
                <div class="month-name">{{ formatMonthName(month) }}</div>
                <div class="month-balance">Solde : {{ formatMoney(month.balance) }}</div>
              </div>
              <ion-icon :icon="chevronForwardOutline" class="month-arrow" />
            </div>
          </div>
        </div>
      </div>
    </ion-content>

    <!-- Activate month modal -->
    <ion-modal :is-open="showActivateModal" @didDismiss="showActivateModal = false">
      <ion-header>
        <ion-toolbar>
          <ion-title>Activer un mois</ion-title>
          <ion-buttons slot="end">
            <ion-button @click="showActivateModal = false">Fermer</ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-header>
      <ion-content class="ion-padding">
        <div class="activate-form">
          <ion-item>
            <ion-select
              v-model="activateForm.month"
              label="Mois"
              label-placement="floating"
              interface="action-sheet"
            >
              <ion-select-option v-for="(name, idx) in monthNames" :key="idx" :value="idx + 1">
                {{ name }}
              </ion-select-option>
            </ion-select>
          </ion-item>

          <ion-item>
            <ion-select
              v-model="activateForm.year"
              label="Année"
              label-placement="floating"
              interface="action-sheet"
            >
              <ion-select-option v-for="y in availableYears" :key="y" :value="y">
                {{ y }}
              </ion-select-option>
            </ion-select>
          </ion-item>

          <ion-item>
            <ion-input
              v-model.number="activateForm.revenue"
              type="number"
              inputmode="numeric"
              label="Revenu mensuel"
              label-placement="floating"
              placeholder="Ex: 2000000"
            />
          </ion-item>

          <ion-button
            expand="block"
            :disabled="!canActivate || activating"
            @click="handleActivate"
            class="submit-btn"
          >
            <ion-spinner v-if="activating" name="crescent" />
            <span v-else>Activer ce mois</span>
          </ion-button>
        </div>
      </ion-content>
    </ion-modal>

    <!-- Month detail modal -->
    <ion-modal :is-open="!!selectedMonth" @didDismiss="selectedMonth = null">
      <ion-header>
        <ion-toolbar>
          <ion-title>{{ selectedMonth ? formatMonthName(selectedMonth) : '' }}</ion-title>
          <ion-buttons slot="end">
            <ion-button @click="selectedMonth = null">Fermer</ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-header>
      <ion-content class="ion-padding" v-if="selectedMonth">
        <div class="detail-content">
          <div class="detail-stats">
            <div class="detail-stat">
              <div class="detail-stat-label">Revenu</div>
              <div class="detail-stat-value">{{ formatMoney(selectedMonth.revenue) }}</div>
            </div>
            <div class="detail-stat">
              <div class="detail-stat-label">Solde final</div>
              <div class="detail-stat-value" :class="selectedMonth.balance >= 0 ? 'positive' : 'negative'">
                {{ formatMoney(selectedMonth.balance) }}
              </div>
            </div>
            <div class="detail-stat">
              <div class="detail-stat-label">Statut</div>
              <ion-badge :color="selectedMonth.status === 'active' ? 'success' : 'medium'">
                {{ selectedMonth.status === 'active' ? 'Actif' : 'Clôturé' }}
              </ion-badge>
            </div>
          </div>

          <!-- Close month button -->
          <ion-button
            v-if="selectedMonth.status === 'active'"
            expand="block"
            color="warning"
            :disabled="closing"
            @click="handleCloseMonth"
          >
            <ion-spinner v-if="closing" name="crescent" />
            <span v-else>Clôturer ce mois</span>
          </ion-button>
        </div>
      </ion-content>
    </ion-modal>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonMenuButton,
  IonContent, IonRefresher, IonRefresherContent, IonIcon, IonSpinner, IonBadge,
  IonModal, IonItem, IonInput, IonSelect, IonSelectOption,
} from '@ionic/vue'
import { calendarOutline, addOutline, chevronForwardOutline } from 'ionicons/icons'
import { monthsService, type Month } from '../../services/months'
import { useFormatMoney } from '../../composables/useFormatMoney'
import { useMonthNames } from '../../composables/useMonthNames'

const { formatMoney } = useFormatMoney()
const { MONTH_NAMES_FR: monthNames } = useMonthNames()

const months = ref<Month[]>([])
const loading = ref(true)
const showActivateModal = ref(false)
const selectedMonth = ref<Month | null>(null)
const activating = ref(false)
const closing = ref(false)

const currentYear = new Date().getFullYear()
const currentMonthNum = new Date().getMonth() + 1

const activateForm = ref({
  month: currentMonthNum,
  year: currentYear,
  revenue: null as number | null,
})

const availableYears = computed(() => {
  const years = []
  for (let y = currentYear - 1; y <= currentYear + 1; y++) {
    years.push(y)
  }
  return years
})

const canActivate = computed(() =>
  activateForm.value.month && activateForm.value.year && activateForm.value.revenue && activateForm.value.revenue > 0
)

const activeMonth = computed(() => months.value.find(m => m.status === 'active'))
const closedMonths = computed(() =>
  months.value
    .filter(m => m.status === 'closed')
    .sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year
      return b.month - a.month
    })
)

function formatMonthName(month: Month): string {
  return `${monthNames[month.month - 1]} ${month.year}`
}

async function fetchMonths() {
  loading.value = true
  try {
    months.value = await monthsService.getAll()
  } finally {
    loading.value = false
  }
}

async function handleRefresh(event: CustomEvent) {
  await fetchMonths()
  ;(event.target as HTMLIonRefresherElement).complete()
}

function openMonthDetail(month: Month) {
  selectedMonth.value = month
}

async function handleActivate() {
  if (!canActivate.value) return
  activating.value = true
  try {
    const newMonth = await monthsService.activate({
      month: activateForm.value.month,
      year: activateForm.value.year,
      revenue: activateForm.value.revenue!,
    })
    months.value.push(newMonth)
    showActivateModal.value = false
    activateForm.value = { month: currentMonthNum, year: currentYear, revenue: null }
  } finally {
    activating.value = false
  }
}

async function handleCloseMonth() {
  if (!selectedMonth.value) return
  closing.value = true
  try {
    await monthsService.close(selectedMonth.value.id)
    // Update local state
    const idx = months.value.findIndex(m => m.id === selectedMonth.value!.id)
    if (idx !== -1) {
      months.value[idx] = { ...months.value[idx], status: 'closed' }
    }
    selectedMonth.value = null
  } finally {
    closing.value = false
  }
}

onMounted(fetchMonths)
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

.months-content {
  padding: 16px;
  padding-bottom: 80px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.active-month-card {
  position: relative;
  background: linear-gradient(135deg, var(--pk-primary) 0%, #1B4332 100%);
  border-radius: var(--pk-radius-2xl);
  padding: 20px;
  color: white;
  cursor: pointer;
  transition: transform 0.1s ease;
}

.active-month-card:active {
  transform: scale(0.98);
}

.active-month-badge {
  display: inline-block;
  background: rgba(255,255,255,0.2);
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 12px;
}

.active-month-name {
  font-size: 22px;
  font-weight: 800;
  margin-bottom: 16px;
}

.active-month-stats {
  display: flex;
  gap: 20px;
}

.stat {
  flex: 1;
}

.stat-label {
  font-size: 11px;
  opacity: 0.8;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.stat-value {
  font-size: 18px;
  font-weight: 700;
  margin-top: 4px;
}

.stat-value.positive {
  color: #7DD87D;
}

.stat-value.negative {
  color: #FF8A80;
}

.stat-divider {
  width: 1px;
  background: rgba(255,255,255,0.25);
}

.active-month-arrow {
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 20px;
  opacity: 0.6;
}

.activate-btn {
  margin-top: 8px;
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

.months-list {
  background: var(--pk-surface);
  border-radius: var(--pk-radius-xl);
  overflow: hidden;
  box-shadow: var(--pk-shadow-sm);
}

.month-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  border-bottom: 1px solid var(--pk-border);
  cursor: pointer;
  transition: background 0.1s ease;
}

.month-item:last-child {
  border-bottom: none;
}

.month-item:active {
  background: var(--pk-border);
}

.month-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--pk-radius-md);
  background: var(--pk-primary-light);
  color: var(--pk-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}

.month-info {
  flex: 1;
}

.month-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--pk-text);
}

.month-balance {
  font-size: 13px;
  color: var(--pk-muted);
  margin-top: 2px;
}

.month-arrow {
  font-size: 16px;
  color: var(--pk-border);
}

.activate-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.submit-btn {
  margin-top: 16px;
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.detail-stats {
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: var(--pk-surface);
  border-radius: var(--pk-radius-xl);
  padding: 16px;
}

.detail-stat {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-stat-label {
  font-size: 14px;
  color: var(--pk-muted);
  font-weight: 600;
}

.detail-stat-value {
  font-size: 16px;
  font-weight: 700;
  color: var(--pk-text);
}

.detail-stat-value.positive {
  color: var(--pk-primary);
}

.detail-stat-value.negative {
  color: var(--pk-danger);
}
</style>
