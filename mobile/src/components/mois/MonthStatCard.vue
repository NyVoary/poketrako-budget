<template>
  <div class="msc" :class="`msc--${variant}`">
    <div class="msc-icon">
      <ion-icon :icon="icon" />
    </div>
    <div class="msc-body">
      <div class="msc-label">{{ label }}</div>
      <div class="msc-value">{{ value }}</div>
    </div>
    <button v-if="editable" class="msc-edit-btn" @click="$emit('edit')">
      <ion-icon :icon="pencilOutline" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { pencilOutline } from 'ionicons/icons'

defineProps<{
  label: string
  value: string
  icon: string
  variant: 'income' | 'expense' | 'balance' | 'available'
  editable?: boolean
}>()

defineEmits<{ edit: [] }>()
</script>

<style scoped>
.msc {
  background: var(--pk-surface);
  border-radius: var(--pk-radius-xl);
  padding: 14px;
  display: flex;
  align-items: center;
  gap: 10px;
  box-shadow: var(--pk-shadow-sm);
}

.msc-icon {
  width: 38px;
  height: 38px;
  border-radius: var(--pk-radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}

.msc--income .msc-icon { background: var(--pk-primary-light); color: var(--pk-primary); }
.msc--expense .msc-icon { background: var(--pk-danger-light); color: var(--pk-danger); }
.msc--balance .msc-icon { background: var(--pk-gold-light); color: var(--pk-gold); }
.msc--available .msc-icon { background: var(--ion-color-medium-tint); color: var(--pk-muted); }

.msc-body { flex: 1; min-width: 0; }

.msc-label {
  font-size: 10px;
  font-weight: 700;
  color: var(--pk-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.msc-value {
  font-size: 15px;
  font-weight: 700;
  color: var(--pk-text);
  margin-top: 2px;
}

.msc-edit-btn {
  width: 28px;
  height: 28px;
  border: none;
  background: var(--pk-border);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--pk-muted);
  font-size: 13px;
  flex-shrink: 0;
}
</style>
