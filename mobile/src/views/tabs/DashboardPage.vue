<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button menu="main-menu" />
        </ion-buttons>

        <!-- Month selector -->
        <div class="month-selector" slot="default">
          <button class="month-nav-btn" @click="prevMonth" :disabled="monthIndex <= 0">
            <ion-icon :icon="chevronBackOutline" />
          </button>
          <span class="month-label">{{ currentMonthLabel }}</span>
          <button class="month-nav-btn" @click="nextMonth" :disabled="monthIndex >= months.length - 1">
            <ion-icon :icon="chevronForwardOutline" />
          </button>
        </div>

        <ion-buttons slot="end">
          <ion-badge v-if="dashboardStore.currentMonth?.month?.status === 'active'" color="success" class="status-badge">Actif</ion-badge>
          <ion-badge v-else-if="dashboardStore.currentMonth" color="medium" class="status-badge">Clôturé</ion-badge>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-refresher slot="fixed" @ionRefresh="handleRefresh">
        <ion-refresher-content />
      </ion-refresher>

      <div v-if="dashboardStore.loading" class="loading-center">
        <ion-spinner />
      </div>

      <div v-else-if="!dashboardStore.currentMonth" class="empty-state">
        <ion-icon :icon="calendarOutline" class="empty-icon" />
        <p>Aucun mois actif</p>
      </div>

      <div v-else class="dashboard-content">
        <!-- Stats grid -->
        <div class="section-title">Aperçu du mois</div>
        <div class="stats-grid">
          <StatCard
            label="Revenus"
            :value="formatMoney(dashboardStore.currentMonth.month?.revenue ?? dashboardStore.currentMonth.total_revenues ?? 0)"
            :icon="trendingUpOutline"
            variant="income"
          />
          <StatCard
            label="Dépenses"
            :value="formatMoney(dashboardStore.currentMonth.total_expenses ?? 0)"
            :icon="trendingDownOutline"
            variant="expense"
          />
          <StatCard
            label="Solde"
            :value="formatMoney(dashboardStore.currentMonth.balance ?? 0)"
            :icon="walletOutline"
            variant="balance"
          />
          <StatCard
            label="Disponible"
            :value="formatMoney(availableBalance)"
            :icon="cardOutline"
            variant="available"
          />
        </div>

        <!-- Category breakdown -->
        <div v-if="categoryBreakdown.length > 0" class="section">
          <div class="section-title">Dépenses par catégorie</div>
          <div class="card-container">
            <CategoryProgressList :items="categoryBreakdown" />
          </div>
        </div>

        <!-- Budget comparison -->
        <div class="section">
          <div class="section-title">Prévu vs Réel</div>
          <div class="card-container">
            <BudgetComparison
              :revenue="dashboardStore.currentMonth.month?.revenue ?? dashboardStore.currentMonth.total_revenues ?? 0"
              :actual-income="dashboardStore.currentMonth.total_revenues ?? 0"
              :actual-expense="dashboardStore.currentMonth.total_expenses ?? 0"
            />
          </div>
        </div>

        <!-- Recent transactions -->
        <div class="section">
          <div class="section-header">
            <div class="section-title">Transactions récentes</div>
            <router-link to="/tabs/transactions" class="section-link">Voir tout</router-link>
          </div>
          <div v-if="transactionsStore.recentTransactions.length === 0" class="empty-sub">
            Aucune transaction ce mois
          </div>
          <div v-else class="card-container">
            <TransactionItem
              v-for="tx in transactionsStore.recentTransactions"
              :key="tx.id"
              :transaction="tx"
              :show-date="true"
            />
          </div>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  IonPage, IonHeader, IonToolbar, IonButtons, IonMenuButton, IonContent,
  IonRefresher, IonRefresherContent, IonSpinner, IonIcon, IonBadge,
} from '@ionic/vue'
import {
  chevronBackOutline, chevronForwardOutline, calendarOutline,
  trendingUpOutline, trendingDownOutline, walletOutline, cardOutline,
} from 'ionicons/icons'
import { useDashboardStore } from '../../stores/dashboard'
import { useTransactionsStore } from '../../stores/transactions'
import { useFixedChargesStore } from '../../stores/fixedCharges'
import { useFormatMoney } from '../../composables/useFormatMoney'
import { useMonthNames } from '../../composables/useMonthNames'
import StatCard from '../../components/dashboard/StatCard.vue'
import CategoryProgressList from '../../components/dashboard/CategoryProgressList.vue'
import BudgetComparison from '../../components/dashboard/BudgetComparison.vue'
import TransactionItem from '../../components/transactions/TransactionItem.vue'
import type { Month } from '../../services/months'

const dashboardStore = useDashboardStore()
const transactionsStore = useTransactionsStore()
const fixedChargesStore = useFixedChargesStore()
const { formatMoney } = useFormatMoney()
const { getMonthLabel } = useMonthNames()

const months = ref<Month[]>([])
const monthIndex = ref(0)

const currentMonthData = computed(() => months.value[monthIndex.value] ?? null)

const currentMonthLabel = computed(() => {
  const m = currentMonthData.value
  if (!m) return '—'
  return getMonthLabel(m.year, m.month)
})

const availableBalance = computed(() => {
  const balance = dashboardStore.currentMonth?.balance ?? 0
  const unpaidCharges = dashboardStore.currentMonth?.fixed_charges?.unpaid ?? fixedChargesStore.totalMonthly
  return balance - unpaidCharges
})

const categoryBreakdown = computed(() => {
  const breakdown = dashboardStore.currentMonth?.expense_breakdown
  if (!breakdown?.length) return []
  const total = breakdown.reduce((s, c) => s + c.total, 0)
  return breakdown.map(c => ({
    category: c.category,
    total: c.total,
    percentage: total > 0 ? (c.total / total) * 100 : 0,
  }))
})

async function loadMonths() {
  await dashboardStore.fetchMonths()
  months.value = dashboardStore.months
  const activeIdx = months.value.findIndex(m => m.status === 'active')
  monthIndex.value = activeIdx >= 0 ? activeIdx : Math.max(0, months.value.length - 1)
}

async function loadForCurrentMonth() {
  const m = currentMonthData.value
  if (!m) return
  dashboardStore.selectMonth(m.id)
  await transactionsStore.fetchForMonth(m.id)
}

async function prevMonth() {
  if (monthIndex.value > 0) {
    monthIndex.value--
    await loadForCurrentMonth()
  }
}

async function nextMonth() {
  if (monthIndex.value < months.value.length - 1) {
    monthIndex.value++
    await loadForCurrentMonth()
  }
}

async function handleRefresh(event: CustomEvent) {
  await Promise.all([loadMonths(), fixedChargesStore.fetchAll()])
  await loadForCurrentMonth()
  ;(event.target as HTMLIonRefresherElement).complete()
}

onMounted(async () => {
  await Promise.all([
    dashboardStore.fetchCurrentMonth(),
    fixedChargesStore.fetchAll(),
    loadMonths(),
  ])
  await loadForCurrentMonth()
})
</script>

<style scoped>
ion-toolbar { --padding-start: 8px; --padding-end: 8px; }

.month-selector {
  display: flex; align-items: center; justify-content: center; gap: 8px;
}

.month-nav-btn {
  width: 28px; height: 28px;
  border: none; background: var(--pk-border);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; color: var(--pk-text); font-size: 14px;
}
.month-nav-btn:disabled { opacity: 0.3; cursor: default; }

.month-label {
  font-size: 15px; font-weight: 700; color: var(--pk-text);
  min-width: 120px; text-align: center;
}

.status-badge { font-size: 10px; }

.loading-center {
  display: flex; justify-content: center; align-items: center; height: 200px;
}

.empty-state {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; height: 300px; gap: 12px; color: var(--pk-muted);
}
.empty-icon { font-size: 48px; }

.dashboard-content {
  padding: 16px; padding-bottom: 80px;
  display: flex; flex-direction: column; gap: 20px;
}

.stats-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
}

.section { display: flex; flex-direction: column; gap: 10px; }

.section-header {
  display: flex; align-items: center; justify-content: space-between;
}

.section-title {
  font-size: 13px; font-weight: 700; color: var(--pk-muted);
  text-transform: uppercase; letter-spacing: 0.07em;
}

.section-link {
  font-size: 13px; font-weight: 600; color: var(--pk-primary); text-decoration: none;
}

.card-container {
  background: var(--pk-surface); border-radius: var(--pk-radius-2xl);
  padding: 16px; box-shadow: var(--pk-shadow-sm);
}

.empty-sub {
  font-size: 13px; color: var(--pk-muted); text-align: center;
  padding: 20px; background: var(--pk-surface); border-radius: var(--pk-radius-xl);
}
</style>
