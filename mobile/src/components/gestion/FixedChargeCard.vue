<template>
  <div class="fc-card">
    <div class="fc-icon">
      <ion-icon :icon="repeatOutline" />
    </div>
    <div class="fc-body">
      <div class="fc-name">{{ charge.name }}</div>
      <div class="fc-category">{{ charge.category?.name ?? 'Sans catégorie' }}</div>
    </div>
    <div class="fc-right">
      <div class="fc-amount">{{ formatMoney(charge.amount) }}</div>
      <div class="fc-actions">
        <button class="action-btn" @click="$emit('edit', charge)">
          <ion-icon :icon="pencilOutline" />
        </button>
        <button class="action-btn action-btn--danger" @click="$emit('delete', charge)">
          <ion-icon :icon="trashOutline" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { repeatOutline, pencilOutline, trashOutline } from 'ionicons/icons'
import { useFormatMoney } from '../../composables/useFormatMoney'
import type { FixedCharge } from '../../services/fixedCharges'

defineProps<{ charge: FixedCharge }>()
defineEmits<{ edit: [c: FixedCharge]; delete: [c: FixedCharge] }>()

const { formatMoney } = useFormatMoney()
</script>

<style scoped>
.fc-card {
  display: flex; align-items: center; gap: 12px;
  padding: 14px 16px;
  background: var(--pk-surface);
  border-bottom: 1px solid var(--pk-border);
}
.fc-card:last-child { border-bottom: none; }
.fc-icon {
  width: 36px; height: 36px;
  border-radius: var(--pk-radius-sm);
  background: var(--pk-gold-light);
  color: var(--pk-gold);
  display: flex; align-items: center; justify-content: center;
  font-size: 16px; flex-shrink: 0;
}
.fc-body { flex: 1; }
.fc-name { font-size: 14px; font-weight: 600; color: var(--pk-text); }
.fc-category { font-size: 12px; color: var(--pk-muted); margin-top: 2px; }
.fc-right { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
.fc-amount { font-size: 14px; font-weight: 700; color: var(--pk-danger); }
.fc-actions { display: flex; gap: 6px; }
.action-btn {
  width: 28px; height: 28px;
  border: none; background: var(--pk-border);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; color: var(--pk-muted); font-size: 13px;
}
.action-btn--danger { background: var(--pk-danger-light); color: var(--pk-danger); }
</style>
