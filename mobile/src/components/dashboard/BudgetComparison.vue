<template>
  <div class="budget-comparison">
    <div class="budget-row">
      <div class="budget-label">Revenus</div>
      <div class="budget-bars">
        <div class="budget-bar-row">
          <span class="budget-bar-label">Prévu</span>
          <div class="budget-bar-track">
            <div class="budget-bar-fill budget-bar-fill--income" style="width: 100%" />
          </div>
          <span class="budget-bar-value">{{ formatMoney(revenue) }}</span>
        </div>
        <div class="budget-bar-row">
          <span class="budget-bar-label">Réel</span>
          <div class="budget-bar-track">
            <div
              class="budget-bar-fill budget-bar-fill--income-actual"
              :style="{ width: `${Math.min(100, incomeRatio)}%` }"
            />
          </div>
          <span class="budget-bar-value">{{ formatMoney(actualIncome) }}</span>
        </div>
      </div>
    </div>

    <div class="budget-divider" />

    <div class="budget-row">
      <div class="budget-label">Dépenses</div>
      <div class="budget-bars">
        <div class="budget-bar-row">
          <span class="budget-bar-label">Prévu</span>
          <div class="budget-bar-track">
            <div class="budget-bar-fill budget-bar-fill--expense" style="width: 100%" />
          </div>
          <span class="budget-bar-value">{{ formatMoney(revenue) }}</span>
        </div>
        <div class="budget-bar-row">
          <span class="budget-bar-label">Réel</span>
          <div class="budget-bar-track">
            <div
              class="budget-bar-fill budget-bar-fill--expense-actual"
              :style="{ width: `${Math.min(100, expenseRatio)}%` }"
              :class="{ 'over-budget': expenseRatio > 100 }"
            />
          </div>
          <span class="budget-bar-value" :class="{ 'over-budget-text': expenseRatio > 100 }">
            {{ formatMoney(actualExpense) }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useFormatMoney } from '../../composables/useFormatMoney'

const props = defineProps<{
  revenue: number
  actualIncome: number
  actualExpense: number
}>()

const { formatMoney } = useFormatMoney()

const incomeRatio = computed(() =>
  props.revenue > 0 ? (props.actualIncome / props.revenue) * 100 : 0
)
const expenseRatio = computed(() =>
  props.revenue > 0 ? (props.actualExpense / props.revenue) * 100 : 0
)
</script>

<style scoped>
.budget-comparison {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.budget-divider {
  height: 1px;
  background: var(--pk-border);
}

.budget-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--pk-text);
  margin-bottom: 8px;
}

.budget-bars {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.budget-bar-row {
  display: grid;
  grid-template-columns: 36px 1fr 80px;
  align-items: center;
  gap: 8px;
}

.budget-bar-label {
  font-size: 11px;
  color: var(--pk-muted);
  font-weight: 600;
}

.budget-bar-track {
  height: 8px;
  background: var(--pk-border);
  border-radius: 4px;
  overflow: hidden;
}

.budget-bar-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.4s ease;
}

.budget-bar-fill--income { background: rgba(45, 106, 79, 0.2); }
.budget-bar-fill--income-actual { background: var(--pk-primary); }
.budget-bar-fill--expense { background: rgba(194, 91, 63, 0.15); }
.budget-bar-fill--expense-actual { background: var(--pk-danger); }
.budget-bar-fill.over-budget { background: #e53935; }

.budget-bar-value {
  font-size: 11px;
  font-weight: 700;
  color: var(--pk-text);
  text-align: right;
}

.over-budget-text { color: #e53935; }
</style>
