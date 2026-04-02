<template>
  <ion-modal
    :is-open="isOpen"
    :initial-breakpoint="0.55"
    :breakpoints="[0, 0.55]"
    handle-behavior="cycle"
    @did-dismiss="$emit('update:isOpen', false)"
  >
    <ion-header>
      <ion-toolbar>
        <ion-title>Mettre de côté</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="$emit('update:isOpen', false)">Annuler</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div v-if="goal" class="goal-info">
        <div class="goal-info-name">{{ goal.name }}</div>
        <div class="goal-info-progress">{{ formatMoney(goal.current_amount) }} / {{ formatMoney(goal.target_amount) }}</div>
      </div>

      <form @submit.prevent="handleSubmit" class="modal-form">
        <div class="form-field">
          <label class="form-label">Montant (Ar) *</label>
          <ion-input v-model="amount" type="number" placeholder="0" required class="form-input" />
        </div>

        <ion-button type="submit" expand="block" class="submit-btn" :disabled="loading">
          <ion-spinner v-if="loading" name="crescent" slot="start" />
          Confirmer
        </ion-button>

        <div v-if="error" class="form-error">{{ error }}</div>
      </form>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import {
  IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton,
  IonContent, IonInput, IonSpinner,
} from '@ionic/vue'
import { useGoalsStore } from '../../stores/goals'
import { useFormatMoney } from '../../composables/useFormatMoney'
import type { Goal } from '../../services/goals'

const props = defineProps<{ isOpen: boolean; goal?: Goal | null }>()
const emit = defineEmits<{ 'update:isOpen': [v: boolean]; saved: [] }>()

const goalsStore = useGoalsStore()
const { formatMoney } = useFormatMoney()
const loading = ref(false)
const error = ref<string | null>(null)
const amount = ref<string | number>('')

watch(() => props.isOpen, (open) => {
  if (open) { amount.value = ''; error.value = null }
})

async function handleSubmit() {
  if (!props.goal) return
  loading.value = true
  error.value = null
  try {
    await goalsStore.addFunds(props.goal.id, Number(amount.value))
    emit('saved')
    emit('update:isOpen', false)
  } catch (e: unknown) {
    error.value = (e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Erreur'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.goal-info { background: var(--pk-primary-light); border-radius: var(--pk-radius-lg); padding: 14px 16px; margin-bottom: 20px; }
.goal-info-name { font-size: 15px; font-weight: 700; color: var(--pk-primary); }
.goal-info-progress { font-size: 13px; color: var(--pk-primary); margin-top: 4px; opacity: 0.8; }
.modal-form { display: flex; flex-direction: column; gap: 16px; padding-bottom: 32px; }
.form-field { display: flex; flex-direction: column; gap: 6px; }
.form-label { font-size: 12px; font-weight: 700; color: var(--pk-muted); text-transform: uppercase; letter-spacing: 0.05em; }
.form-input { background: var(--pk-border); border-radius: var(--pk-radius-md); --padding-start: 12px; --padding-end: 12px; --padding-top: 12px; --padding-bottom: 12px; }
.submit-btn { margin-top: 8px; --background: var(--pk-primary); }
.form-error { color: var(--pk-danger); font-size: 13px; text-align: center; }
</style>
