<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Transactions</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="filterSheet = true">
            <ion-icon :icon="filterOutline" slot="icon-only" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-refresher slot="fixed" @ionRefresh="handleRefresh">
        <ion-refresher-content />
      </ion-refresher>

      <div v-if="transactionsStore.loading" class="loading-center">
        <ion-spinner />
      </div>

      <div v-else-if="transactionsStore.items.length === 0" class="empty-state">
        <ion-icon :icon="receiptOutline" class="empty-icon" />
        <p>Aucune transaction ce mois</p>
        <ion-button size="small" @click="uiStore.openModal('expense')">
          Ajouter une dépense
        </ion-button>
      </div>

      <div v-else class="tx-content">
        <TransactionGroup
          v-for="group in transactionsStore.groupedByDate"
          :key="group.date"
          :label="group.label"
          :transactions="applyFilter(group.items)"
          :show-edit-button="true"
          @edit="openEditModal"
        />
      </div>
    </ion-content>

    <!-- Edit modals -->
    <ExpenseModal
      :is-open="editingExpense !== null"
      :editing="editingExpense"
      @update:is-open="(v) => !v && (editingExpense = null)"
      @saved="editingExpense = null"
    />
    <IncomeModal
      :is-open="editingIncome !== null"
      @update:is-open="(v) => !v && (editingIncome = null)"
      @saved="editingIncome = null"
    />
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent,
  IonRefresher, IonRefresherContent, IonSpinner, IonIcon,
} from '@ionic/vue'
import { filterOutline, receiptOutline } from 'ionicons/icons'
import { useTransactionsStore } from '../../stores/transactions'
import { useDashboardStore } from '../../stores/dashboard'
import { useUiStore } from '../../stores/ui'
import TransactionGroup from '../../components/transactions/TransactionGroup.vue'
import ExpenseModal from '../../components/modals/ExpenseModal.vue'
import IncomeModal from '../../components/modals/IncomeModal.vue'
import type { Transaction } from '../../services/months'

const transactionsStore = useTransactionsStore()
const dashboardStore = useDashboardStore()
const uiStore = useUiStore()

const editingExpense = ref<Transaction | null>(null)
const editingIncome = ref<Transaction | null>(null)
const filterSheet = ref(false)

function applyFilter(items: Transaction[]) {
  // Filter logic can be extended later
  return items
}

function openEditModal(tx: Transaction) {
  if (tx.type === 'expense') {
    editingExpense.value = tx
  } else {
    editingIncome.value = tx
  }
}

async function handleRefresh(event: CustomEvent) {
  const monthId = dashboardStore.selectedMonthId
  if (monthId) await transactionsStore.fetchForMonth(monthId)
  ;(event.target as HTMLIonRefresherElement).complete()
}

onMounted(async () => {
  const monthId = dashboardStore.selectedMonthId
  if (monthId && transactionsStore.currentMonthId !== monthId) {
    await transactionsStore.fetchForMonth(monthId)
  }
})
</script>

<style scoped>
.loading-center {
  display: flex; justify-content: center; align-items: center; height: 200px;
}

.empty-state {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; height: 300px; gap: 16px; color: var(--pk-muted);
  padding: 24px;
}
.empty-icon { font-size: 48px; }

.tx-content {
  padding: 16px;
  padding-bottom: 80px;
}
</style>
