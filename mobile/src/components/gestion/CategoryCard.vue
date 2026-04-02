<template>
  <div class="cat-card">
    <div class="cat-card-icon">
      <ion-icon :icon="pricetagOutline" />
    </div>
    <div class="cat-card-body">
      <div class="cat-card-name">{{ category.name }}</div>
      <ion-badge :color="category.type === 'fixe' ? 'warning' : 'success'" class="cat-type-badge">
        {{ category.type === 'fixe' ? 'Fixe' : 'Variable' }}
      </ion-badge>
    </div>
    <div class="cat-card-actions">
      <button class="action-btn" @click="$emit('edit', category)">
        <ion-icon :icon="pencilOutline" />
      </button>
      <button class="action-btn action-btn--danger" @click="$emit('delete', category)">
        <ion-icon :icon="trashOutline" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IonIcon, IonBadge } from '@ionic/vue'
import { pricetagOutline, pencilOutline, trashOutline } from 'ionicons/icons'
import type { Category } from '../../services/categories'

defineProps<{ category: Category }>()
defineEmits<{ edit: [c: Category]; delete: [c: Category] }>()
</script>

<style scoped>
.cat-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: var(--pk-surface);
  border-bottom: 1px solid var(--pk-border);
}
.cat-card:last-child { border-bottom: none; }
.cat-card-icon {
  width: 36px; height: 36px;
  border-radius: var(--pk-radius-sm);
  background: var(--pk-primary-light);
  color: var(--pk-primary);
  display: flex; align-items: center; justify-content: center;
  font-size: 16px; flex-shrink: 0;
}
.cat-card-body { flex: 1; }
.cat-card-name { font-size: 14px; font-weight: 600; color: var(--pk-text); }
.cat-type-badge { font-size: 10px; margin-top: 3px; }
.cat-card-actions { display: flex; gap: 6px; }
.action-btn {
  width: 30px; height: 30px;
  border: none; background: var(--pk-border);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; color: var(--pk-muted); font-size: 14px;
}
.action-btn--danger { background: var(--pk-danger-light); color: var(--pk-danger); }
</style>
