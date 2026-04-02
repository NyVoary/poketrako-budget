<template>
  <div class="stat-card" :class="`stat-card--${variant}`">
    <div class="stat-icon">
      <ion-icon :icon="icon" />
    </div>
    <div class="stat-body">
      <div class="stat-label">{{ label }}</div>
      <div class="stat-value">{{ value }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue'

defineProps<{
  label: string
  value: string
  icon: string
  variant: 'income' | 'expense' | 'balance' | 'available'
}>()
</script>

<style scoped>
.stat-card {
  background: var(--pk-surface);
  border-radius: var(--pk-radius-xl);
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: var(--pk-shadow-sm);
}

.stat-icon {
  width: 44px;
  height: 44px;
  border-radius: var(--pk-radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon ion-icon {
  font-size: 20px;
}

.stat-card--income .stat-icon {
  background: var(--pk-primary-light);
  color: var(--pk-primary);
}
.stat-card--income .stat-value { color: var(--pk-primary); }

.stat-card--expense .stat-icon {
  background: var(--pk-danger-light);
  color: var(--pk-danger);
}
.stat-card--expense .stat-value { color: var(--pk-danger); }

.stat-card--balance .stat-icon {
  background: rgba(184, 150, 90, 0.12);
  color: var(--pk-gold);
}
.stat-card--balance .stat-value { color: var(--pk-text); }

.stat-card--available .stat-icon {
  background: rgba(107, 123, 153, 0.10);
  color: var(--pk-muted);
}
.stat-card--available .stat-value { color: var(--pk-text); }

.stat-label {
  font-size: 11px;
  color: var(--pk-muted);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 16px;
  font-weight: 700;
  line-height: 1.2;
}
</style>
