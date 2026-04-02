<template>
  <div class="tx-item">
    <div class="tx-icon" :class="transaction.type === 'income' ? 'tx-icon--income' : 'tx-icon--expense'">
      <ion-icon :icon="transaction.type === 'income' ? arrowUpOutline : arrowDownOutline" />
    </div>
    <div class="tx-body">
      <div class="tx-title">{{ transaction.description || transaction.category?.name || 'Transaction' }}</div>
      <div class="tx-meta">
        <span v-if="transaction.category" class="tx-category">{{ transaction.category.name }}</span>
        <span v-if="showDate" class="tx-date">{{ formatDate(transaction.date) }}</span>
        <ion-badge v-if="transaction.is_unexpected" color="warning" class="tx-badge">Imprévu</ion-badge>
      </div>
    </div>
    <div class="tx-right">
      <div class="tx-amount" :class="transaction.type === 'income' ? 'tx-amount--income' : 'tx-amount--expense'">
        {{ transaction.type === 'income' ? '+' : '-' }}{{ formatMoney(transaction.amount) }}
      </div>
      <button v-if="showEditButton" class="tx-edit-btn" @click.stop="$emit('edit', transaction)">
        <ion-icon :icon="pencilOutline" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IonIcon, IonBadge } from '@ionic/vue'
import { arrowUpOutline, arrowDownOutline, pencilOutline } from 'ionicons/icons'
import { useFormatMoney } from '../../composables/useFormatMoney'
import type { Transaction } from '../../services/months'

defineProps<{
  transaction: Transaction
  showEditButton?: boolean
  showDate?: boolean
}>()

defineEmits<{ edit: [tx: Transaction] }>()

const { formatMoney } = useFormatMoney()

function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'short',
  })
}
</script>

<style scoped>
.tx-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid var(--pk-border);
}

.tx-item:last-child {
  border-bottom: none;
}

.tx-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 16px;
}

.tx-icon--income {
  background: var(--pk-primary-light);
  color: var(--pk-primary);
}

.tx-icon--expense {
  background: var(--pk-danger-light);
  color: var(--pk-danger);
}

.tx-body {
  flex: 1;
  min-width: 0;
}

.tx-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--pk-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tx-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 2px;
  flex-wrap: wrap;
}

.tx-category, .tx-date {
  font-size: 12px;
  color: var(--pk-muted);
}

.tx-badge {
  font-size: 10px;
  padding: 1px 6px;
}

.tx-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.tx-amount {
  font-size: 14px;
  font-weight: 700;
  text-align: right;
}

.tx-amount--income { color: var(--pk-primary); }
.tx-amount--expense { color: var(--pk-danger); }

.tx-edit-btn {
  width: 30px;
  height: 30px;
  border: none;
  background: var(--pk-border);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--pk-muted);
  font-size: 14px;
}
</style>
