<template>
  <div class="goal-card">
    <div class="goal-header">
      <div class="goal-icon">
        <ion-icon :icon="ribbonOutline" />
      </div>
      <div class="goal-info">
        <div class="goal-name">{{ goal.name }}</div>
        <div class="goal-deadline" v-if="goal.deadline">
          Objectif : {{ formatDeadline(goal.deadline) }}
        </div>
      </div>
      <ion-badge :color="statusColor" class="goal-status">{{ statusLabel }}</ion-badge>
    </div>

    <div class="goal-progress-section">
      <div class="goal-progress-track">
        <div class="goal-progress-fill" :style="{ width: `${Math.min(100, goal.progress)}%` }" />
      </div>
      <div class="goal-progress-info">
        <span>{{ formatMoney(goal.current_amount) }}</span>
        <span class="goal-pct">{{ Math.round(goal.progress) }}%</span>
        <span>{{ formatMoney(goal.target_amount) }}</span>
      </div>
    </div>

    <div v-if="goal.monthly_recommendation" class="goal-recommendation">
      <ion-icon :icon="informationCircleOutline" />
      Recommandé : {{ formatMoney(goal.monthly_recommendation) }}/mois
    </div>

    <div class="goal-actions">
      <button class="btn-contribute" @click="$emit('contribute', goal)">
        <ion-icon :icon="addCircleOutline" />
        Mettre de côté
      </button>
      <button class="action-btn" @click="$emit('edit', goal)">
        <ion-icon :icon="pencilOutline" />
      </button>
      <button class="action-btn action-btn--danger" @click="$emit('delete', goal)">
        <ion-icon :icon="trashOutline" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { IonIcon, IonBadge } from '@ionic/vue'
import { ribbonOutline, addCircleOutline, pencilOutline, trashOutline, informationCircleOutline } from 'ionicons/icons'
import { useFormatMoney } from '../../composables/useFormatMoney'
import type { Goal } from '../../services/goals'

const props = defineProps<{ goal: Goal }>()
defineEmits<{ contribute: [g: Goal]; edit: [g: Goal]; delete: [g: Goal] }>()

const { formatMoney } = useFormatMoney()

const statusLabel = computed(() => {
  const map = { active: 'Actif', completed: 'Atteint', cancelled: 'Annulé' }
  return map[props.goal.status] ?? props.goal.status
})

const statusColor = computed(() => {
  const map = { active: 'success', completed: 'primary', cancelled: 'medium' }
  return map[props.goal.status] ?? 'medium'
})

function formatDeadline(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
}
</script>

<style scoped>
.goal-card {
  background: var(--pk-surface);
  border-radius: var(--pk-radius-xl);
  padding: 16px;
  box-shadow: var(--pk-shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.goal-header {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.goal-icon {
  width: 36px; height: 36px;
  border-radius: var(--pk-radius-sm);
  background: var(--pk-primary-light);
  color: var(--pk-primary);
  display: flex; align-items: center; justify-content: center;
  font-size: 16px; flex-shrink: 0;
}

.goal-info { flex: 1; }
.goal-name { font-size: 14px; font-weight: 700; color: var(--pk-text); }
.goal-deadline { font-size: 12px; color: var(--pk-muted); margin-top: 2px; }

.goal-progress-track {
  height: 8px;
  background: var(--pk-border);
  border-radius: 4px;
  overflow: hidden;
}

.goal-progress-fill {
  height: 100%;
  background: var(--pk-primary);
  border-radius: 4px;
  transition: width 0.4s ease;
}

.goal-progress-info {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: var(--pk-muted);
  font-weight: 600;
  margin-top: 4px;
}

.goal-pct { color: var(--pk-primary); }

.goal-recommendation {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--pk-muted);
  background: var(--pk-border);
  border-radius: var(--pk-radius-sm);
  padding: 6px 10px;
}

.goal-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-contribute {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px;
  background: var(--pk-primary);
  color: white;
  border: none;
  border-radius: var(--pk-radius-md);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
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
