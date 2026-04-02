<template>
  <Teleport to="body">
    <Transition name="fab-overlay">
      <div v-if="open" class="fab-overlay" @click="$emit('update:open', false)" />
    </Transition>

    <div class="fab-actions-wrapper" :class="{ open }">
      <Transition name="fab-action" appear>
        <button v-if="open" class="fab-action fab-action--event" @click="select('event')" style="--delay:0.05s">
          <ion-icon :icon="sparklesOutline" />
          <span>Événement</span>
        </button>
      </Transition>
      <Transition name="fab-action" appear>
        <button v-if="open" class="fab-action fab-action--income" @click="select('income')" style="--delay:0.1s">
          <ion-icon :icon="arrowUpCircleOutline" />
          <span>Revenu</span>
        </button>
      </Transition>
      <Transition name="fab-action" appear>
        <button v-if="open" class="fab-action fab-action--expense" @click="select('expense')" style="--delay:0.15s">
          <ion-icon :icon="arrowDownCircleOutline" />
          <span>Dépense</span>
        </button>
      </Transition>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { arrowDownCircleOutline, arrowUpCircleOutline, sparklesOutline } from 'ionicons/icons'
import { useHaptics } from '../../composables/useHaptics'

defineProps<{ open: boolean }>()
const emit = defineEmits<{
  'update:open': [value: boolean]
  'action': [type: 'expense' | 'income' | 'event']
}>()

const { impact } = useHaptics()

async function select(type: 'expense' | 'income' | 'event') {
  await impact('light')
  emit('action', type)
  emit('update:open', false)
}
</script>

<style scoped>
.fab-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 26, 46, 0.45);
  backdrop-filter: blur(2px);
  z-index: 900;
}

.fab-actions-wrapper {
  position: fixed;
  bottom: 90px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  z-index: 901;
  pointer-events: none;
}

.fab-actions-wrapper.open {
  pointer-events: auto;
}

.fab-action {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 20px;
  border: none;
  border-radius: 50px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: var(--pk-shadow-md);
  transition: transform 0.15s ease;
}

.fab-action:active {
  transform: scale(0.96);
}

.fab-action ion-icon {
  font-size: 20px;
}

.fab-action--expense {
  background: var(--pk-danger);
  color: white;
}

.fab-action--income {
  background: var(--pk-primary);
  color: white;
}

.fab-action--event {
  background: var(--pk-gold);
  color: white;
}

/* Transitions */
.fab-overlay-enter-active,
.fab-overlay-leave-active {
  transition: opacity 0.2s ease;
}
.fab-overlay-enter-from,
.fab-overlay-leave-to {
  opacity: 0;
}

.fab-action-enter-active {
  transition: opacity 0.2s ease var(--delay, 0s), transform 0.2s ease var(--delay, 0s);
}
.fab-action-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.fab-action-enter-from {
  opacity: 0;
  transform: translateY(20px) scale(0.9);
}
.fab-action-leave-to {
  opacity: 0;
  transform: translateY(10px) scale(0.95);
}
</style>
