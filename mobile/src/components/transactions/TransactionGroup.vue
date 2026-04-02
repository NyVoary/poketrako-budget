<template>
  <div class="tx-group">
    <div class="tx-group-header">
      <span class="tx-group-label">{{ label }}</span>
      <span class="tx-group-total" :class="groupTotal >= 0 ? 'positive' : 'negative'">
        {{ groupTotal >= 0 ? '+' : '' }}{{ formatMoney(groupTotal) }}
      </span>
    </div>
    <div class="tx-group-list">
      <TransactionItem
        v-for="tx in transactions"
        :key="tx.id"
        :transaction="tx"
        :show-edit-button="showEditButton"
        :show-date="false"
        @edit="$emit('edit', tx)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import TransactionItem from './TransactionItem.vue'
import { useFormatMoney } from '../../composables/useFormatMoney'
import type { Transaction } from '../../services/months'

const props = defineProps<{
  label: string
  transactions: Transaction[]
  showEditButton?: boolean
}>()

defineEmits<{ edit: [tx: Transaction] }>()

const { formatMoney } = useFormatMoney()

const groupTotal = computed(() =>
  props.transactions.reduce((sum, tx) =>
    tx.type === 'income' ? sum + tx.amount : sum - tx.amount, 0
  )
)
</script>

<style scoped>
.tx-group {
  margin-bottom: 8px;
}

.tx-group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0 4px;
}

.tx-group-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--pk-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.tx-group-total {
  font-size: 12px;
  font-weight: 700;
}

.tx-group-total.positive { color: var(--pk-primary); }
.tx-group-total.negative { color: var(--pk-danger); }

.tx-group-list {
  background: var(--pk-surface);
  border-radius: var(--pk-radius-xl);
  padding: 0 16px;
  box-shadow: var(--pk-shadow-sm);
}
</style>
