<template>
  <ion-modal
    :is-open="isOpen"
    :initial-breakpoint="0.75"
    :breakpoints="[0, 0.75]"
    handle-behavior="cycle"
    @did-dismiss="$emit('update:isOpen', false)"
  >
    <ion-header>
      <ion-toolbar>
        <ion-title>Nouveau revenu</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="$emit('update:isOpen', false)">Annuler</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <form @submit.prevent="handleSubmit" class="modal-form">
        <div class="form-field">
          <label class="form-label">Montant (Ar) *</label>
          <ion-input v-model="form.amount" type="number" placeholder="0" required class="form-input" />
        </div>

        <div class="form-field">
          <label class="form-label">Date *</label>
          <ion-input v-model="form.date" type="date" required class="form-input" />
        </div>

        <div class="form-field">
          <label class="form-label">Description</label>
          <ion-input v-model="form.description" type="text" placeholder="Description (optionnel)" class="form-input" />
        </div>

        <ion-button type="submit" expand="block" class="submit-btn" :disabled="loading">
          <ion-spinner v-if="loading" name="crescent" slot="start" />
          Enregistrer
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
import { useTransactionsStore } from '../../stores/transactions'
import { useDashboardStore } from '../../stores/dashboard'

const props = defineProps<{ isOpen: boolean }>()
const emit = defineEmits<{ 'update:isOpen': [v: boolean]; saved: [] }>()

const transactionsStore = useTransactionsStore()
const dashboardStore = useDashboardStore()
const loading = ref(false)
const error = ref<string | null>(null)

const form = ref({
  amount: '' as string | number,
  date: new Date().toISOString().substring(0, 10),
  description: '',
})

watch(() => props.isOpen, (open) => {
  if (open) {
    form.value = { amount: '', date: new Date().toISOString().substring(0, 10), description: '' }
    error.value = null
  }
})

async function handleSubmit() {
  const monthId = dashboardStore.selectedMonthId
  if (!monthId) { error.value = 'Aucun mois actif'; return }

  loading.value = true
  error.value = null
  try {
    await transactionsStore.createTransaction(monthId, {
      type: 'income',
      amount: Number(form.value.amount),
      date: form.value.date,
      description: form.value.description || null,
    })
    await dashboardStore.fetchCurrentMonth()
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
.modal-form { display: flex; flex-direction: column; gap: 16px; padding-bottom: 32px; }
.form-field { display: flex; flex-direction: column; gap: 6px; }
.form-label { font-size: 12px; font-weight: 700; color: var(--pk-muted); text-transform: uppercase; letter-spacing: 0.05em; }
.form-input { background: var(--pk-border); border-radius: var(--pk-radius-md); --padding-start: 12px; --padding-end: 12px; --padding-top: 12px; --padding-bottom: 12px; }
.submit-btn { margin-top: 8px; --background: var(--pk-primary); }
.form-error { color: var(--pk-danger); font-size: 13px; text-align: center; }
</style>
