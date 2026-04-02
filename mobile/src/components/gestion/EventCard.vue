<template>
  <div class="event-card">
    <div class="event-header">
      <div class="event-icon">
        <ion-icon :icon="starOutline" />
      </div>
      <div class="event-info">
        <div class="event-name">{{ event.name }}</div>
        <div class="event-dates">{{ formatDate(event.start_date) }} → {{ formatDate(event.end_date) }}</div>
      </div>
      <ion-badge :color="statusColor" class="event-status">{{ statusLabel }}</ion-badge>
    </div>

    <div class="event-budget-section">
      <div class="event-budget-header">
        <span class="event-budget-label">Budget</span>
        <span class="event-budget-ratio">
          {{ formatMoney(event.actual_spent) }} / {{ formatMoney(event.estimated_budget) }}
        </span>
      </div>
      <div class="event-progress-track">
        <div
          class="event-progress-fill"
          :style="{ width: `${Math.min(100, spentRatio)}%` }"
          :class="{ 'over-budget': spentRatio > 100 }"
        />
      </div>
    </div>

    <div v-if="event.monthly_reservation" class="event-reservation">
      <ion-icon :icon="calendarOutline" />
      Réservation mensuelle : {{ formatMoney(event.monthly_reservation) }}
    </div>

    <div class="event-actions">
      <button
        v-if="event.status !== 'completed' && event.status !== 'cancelled'"
        class="btn-complete"
        @click="$emit('complete', event)"
      >
        <ion-icon :icon="checkmarkCircleOutline" />
        Terminer
      </button>
      <button class="action-btn" @click="$emit('edit', event)">
        <ion-icon :icon="pencilOutline" />
      </button>
      <button class="action-btn action-btn--danger" @click="$emit('delete', event)">
        <ion-icon :icon="trashOutline" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { IonIcon, IonBadge } from '@ionic/vue'
import { starOutline, calendarOutline, checkmarkCircleOutline, pencilOutline, trashOutline } from 'ionicons/icons'
import { useFormatMoney } from '../../composables/useFormatMoney'
import type { AppEvent } from '../../services/events'

const props = defineProps<{ event: AppEvent }>()
defineEmits<{ complete: [e: AppEvent]; edit: [e: AppEvent]; delete: [e: AppEvent] }>()

const { formatMoney } = useFormatMoney()

const statusLabel = computed(() => {
  const map = { upcoming: 'À venir', ongoing: 'En cours', completed: 'Terminé', cancelled: 'Annulé' }
  return map[props.event.status] ?? props.event.status
})

const statusColor = computed(() => {
  const map = { upcoming: 'primary', ongoing: 'warning', completed: 'success', cancelled: 'medium' }
  return map[props.event.status] ?? 'medium'
})

const spentRatio = computed(() =>
  props.event.estimated_budget > 0
    ? (props.event.actual_spent / props.event.estimated_budget) * 100
    : 0
)

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}
</script>

<style scoped>
.event-card {
  background: var(--pk-surface);
  border-radius: var(--pk-radius-xl);
  padding: 16px;
  box-shadow: var(--pk-shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.event-header { display: flex; align-items: flex-start; gap: 10px; }

.event-icon {
  width: 36px; height: 36px;
  border-radius: var(--pk-radius-sm);
  background: var(--pk-gold-light);
  color: var(--pk-gold);
  display: flex; align-items: center; justify-content: center;
  font-size: 16px; flex-shrink: 0;
}

.event-info { flex: 1; }
.event-name { font-size: 14px; font-weight: 700; color: var(--pk-text); }
.event-dates { font-size: 12px; color: var(--pk-muted); margin-top: 2px; }

.event-budget-header {
  display: flex; justify-content: space-between;
  font-size: 12px; font-weight: 600; color: var(--pk-muted);
  margin-bottom: 6px;
}

.event-budget-ratio { color: var(--pk-text); }

.event-progress-track {
  height: 8px; background: var(--pk-border);
  border-radius: 4px; overflow: hidden;
}

.event-progress-fill {
  height: 100%; background: var(--pk-gold);
  border-radius: 4px; transition: width 0.4s ease;
}
.event-progress-fill.over-budget { background: var(--pk-danger); }

.event-reservation {
  display: flex; align-items: center; gap: 4px;
  font-size: 12px; color: var(--pk-muted);
  background: var(--pk-border);
  border-radius: var(--pk-radius-sm);
  padding: 6px 10px;
}

.event-actions { display: flex; align-items: center; gap: 8px; }

.btn-complete {
  flex: 1;
  display: flex; align-items: center; justify-content: center; gap: 6px;
  padding: 10px;
  background: var(--pk-gold);
  color: white; border: none;
  border-radius: var(--pk-radius-md);
  font-size: 13px; font-weight: 600; cursor: pointer;
}

.action-btn {
  width: 36px; height: 36px;
  border: none; background: var(--pk-border);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; color: var(--pk-muted); font-size: 16px;
}
.action-btn--danger { background: var(--pk-danger-light); color: var(--pk-danger); }
</style>
