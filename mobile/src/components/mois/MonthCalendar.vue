<template>
  <div class="calendar">
    <div class="calendar-header">
      <button class="cal-nav-btn" @click="$emit('prev')">
        <ion-icon :icon="chevronBackOutline" />
      </button>
      <span class="cal-title">{{ monthLabel }}</span>
      <button class="cal-nav-btn" @click="$emit('next')">
        <ion-icon :icon="chevronForwardOutline" />
      </button>
    </div>

    <div class="calendar-grid">
      <div v-for="day in DAY_NAMES_SHORT" :key="day" class="cal-day-name">{{ day }}</div>

      <div
        v-for="(cell, idx) in cells"
        :key="idx"
        class="cal-cell"
        :class="{
          'cal-cell--other-month': !cell.currentMonth,
          'cal-cell--today': cell.isToday,
          'cal-cell--selected': cell.day === selectedDay && cell.currentMonth,
          'cal-cell--has-tx': cell.hasTransaction,
        }"
        @click="cell.currentMonth && $emit('day-click', cell.day)"
      >
        <span class="cal-day">{{ cell.day }}</span>
        <span v-if="cell.hasTransaction" class="cal-dot" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { IonIcon } from '@ionic/vue'
import { chevronBackOutline, chevronForwardOutline } from 'ionicons/icons'
import { useMonthNames } from '../../composables/useMonthNames'

interface CalCell {
  day: number
  currentMonth: boolean
  isToday: boolean
  hasTransaction: boolean
}

const props = defineProps<{
  year: number
  month: number  // 1-12
  transactionDates?: Set<number>  // day numbers with transactions
  selectedDay?: number | null
}>()

defineEmits<{
  prev: []
  next: []
  'day-click': [day: number]
}>()

const { DAY_NAMES_SHORT, getMonthLabel } = useMonthNames()

const monthLabel = computed(() => getMonthLabel(props.year, props.month))

const cells = computed((): CalCell[] => {
  const today = new Date()
  const firstDay = new Date(props.year, props.month - 1, 1)
  // Monday-based week: getDay() returns 0=Sun, convert to Mon-based
  let startDow = firstDay.getDay() // 0=Sun
  startDow = startDow === 0 ? 6 : startDow - 1 // 0=Mon, 6=Sun

  const daysInMonth = new Date(props.year, props.month, 0).getDate()
  const prevMonthDays = new Date(props.year, props.month - 1, 0).getDate()

  const result: CalCell[] = []

  // Previous month filler cells
  for (let i = startDow - 1; i >= 0; i--) {
    result.push({ day: prevMonthDays - i, currentMonth: false, isToday: false, hasTransaction: false })
  }

  // Current month
  for (let d = 1; d <= daysInMonth; d++) {
    const isToday =
      d === today.getDate() &&
      props.month === today.getMonth() + 1 &&
      props.year === today.getFullYear()
    result.push({
      day: d,
      currentMonth: true,
      isToday,
      hasTransaction: props.transactionDates?.has(d) ?? false,
    })
  }

  // Next month filler to complete 6 rows (42 cells)
  const remaining = 42 - result.length
  for (let d = 1; d <= remaining; d++) {
    result.push({ day: d, currentMonth: false, isToday: false, hasTransaction: false })
  }

  return result
})
</script>

<style scoped>
.calendar {
  background: var(--pk-surface);
  border-radius: var(--pk-radius-2xl);
  padding: 16px;
  box-shadow: var(--pk-shadow-sm);
}

.calendar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.cal-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--pk-text);
}

.cal-nav-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: var(--pk-border);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--pk-text);
  font-size: 16px;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
}

.cal-day-name {
  text-align: center;
  font-size: 11px;
  font-weight: 700;
  color: var(--pk-muted);
  padding: 4px 0 8px;
  text-transform: uppercase;
}

.cal-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 6px 2px;
  border-radius: var(--pk-radius-sm);
  cursor: pointer;
  min-height: 36px;
  position: relative;
  gap: 2px;
}

.cal-cell--other-month .cal-day {
  color: var(--pk-border);
}

.cal-cell--other-month {
  cursor: default;
}

.cal-cell--today {
  background: var(--pk-primary-light);
}

.cal-cell--today .cal-day {
  color: var(--pk-primary);
  font-weight: 700;
}

.cal-cell--selected {
  background: var(--pk-primary);
}

.cal-cell--selected .cal-day {
  color: white;
  font-weight: 700;
}

.cal-day {
  font-size: 13px;
  color: var(--pk-text);
  font-weight: 500;
  line-height: 1;
}

.cal-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--pk-primary);
}

.cal-cell--selected .cal-dot {
  background: rgba(255, 255, 255, 0.7);
}
</style>
