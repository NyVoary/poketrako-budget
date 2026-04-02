<template>
  <ion-modal
    :is-open="isOpen"
    :initial-breakpoint="0.92"
    :breakpoints="[0, 0.92]"
    handle-behavior="cycle"
    @did-dismiss="$emit('update:isOpen', false)"
  >
    <ion-header>
      <ion-toolbar>
        <ion-title>{{ editing ? 'Modifier dépense' : 'Nouvelle dépense' }}</ion-title>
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
          <label class="form-label">Catégorie</label>
          <ion-select v-model="form.category_id" placeholder="Sélectionner" class="form-select">
            <ion-select-option :value="null">Sans catégorie</ion-select-option>
            <ion-select-option v-for="cat in categories" :key="cat.id" :value="cat.id">
              {{ cat.name }}
            </ion-select-option>
          </ion-select>
        </div>

        <div class="form-field">
          <label class="form-label">Date *</label>
          <ion-input v-model="form.date" type="date" required class="form-input" />
        </div>

        <div class="form-field">
          <label class="form-label">Description</label>
          <ion-input v-model="form.description" type="text" placeholder="Description (optionnel)" class="form-input" />
        </div>

        <div class="form-field">
          <label class="form-label">Événement lié</label>
          <ion-select v-model="form.event_id" placeholder="Aucun" class="form-select">
            <ion-select-option :value="null">Aucun</ion-select-option>
            <ion-select-option v-for="ev in eventsStore.activeEvents" :key="ev.id" :value="ev.id">
              {{ ev.name }}
            </ion-select-option>
          </ion-select>
        </div>

        <div class="form-toggle">
          <label class="form-label">Dépense imprévue</label>
          <ion-toggle v-model="form.is_unexpected" />
        </div>

        <ion-button
          type="submit"
          expand="block"
          class="submit-btn"
          :disabled="loading"
        >
          <ion-spinner v-if="loading" name="crescent" slot="start" />
          {{ editing ? 'Modifier' : 'Enregistrer' }}
        </ion-button>

        <div v-if="error" class="form-error">{{ error }}</div>
      </form>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import {
  IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton,
  IonContent, IonInput, IonSelect, IonSelectOption, IonToggle, IonSpinner,
} from '@ionic/vue'
import { useTransactionsStore } from '../../stores/transactions'
import { useEventsStore } from '../../stores/events'
import { useDashboardStore } from '../../stores/dashboard'
import categoriesService from '../../services/categories'
import type { Category } from '../../services/categories'
import type { Transaction } from '../../services/months'

const props = defineProps<{
  isOpen: boolean
  editing?: Transaction | null
}>()

const emit = defineEmits<{
  'update:isOpen': [v: boolean]
  saved: []
}>()

const transactionsStore = useTransactionsStore()
const eventsStore = useEventsStore()
const dashboardStore = useDashboardStore()

const categories = ref<Category[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

const defaultForm = () => ({
  amount: '' as string | number,
  category_id: null as number | null,
  date: new Date().toISOString().substring(0, 10),
  description: '',
  event_id: null as number | null,
  is_unexpected: false,
})

const form = ref(defaultForm())

onMounted(async () => {
  categories.value = await categoriesService.getAll()
  if (eventsStore.items.length === 0) eventsStore.fetchAll()
})

watch(() => props.isOpen, (open) => {
  if (open) {
    if (props.editing) {
      form.value = {
        amount: props.editing.amount,
        category_id: props.editing.category_id,
        date: props.editing.date.substring(0, 10),
        description: props.editing.description ?? '',
        event_id: props.editing.event_id,
        is_unexpected: props.editing.is_unexpected,
      }
    } else {
      form.value = defaultForm()
    }
    error.value = null
  }
})

async function handleSubmit() {
  const monthId = dashboardStore.selectedMonthId
  if (!monthId) { error.value = 'Aucun mois actif'; return }

  loading.value = true
  error.value = null
  try {
    const payload = {
      type: 'expense' as const,
      amount: Number(form.value.amount),
      category_id: form.value.category_id,
      date: form.value.date,
      description: form.value.description || null,
      event_id: form.value.event_id,
      is_unexpected: form.value.is_unexpected,
    }
    if (props.editing) {
      await transactionsStore.updateTransaction(monthId, props.editing.id, payload)
    } else {
      await transactionsStore.createTransaction(monthId, payload)
    }
    await dashboardStore.fetchCurrentMonth()
    emit('saved')
    emit('update:isOpen', false)
  } catch (e: unknown) {
    error.value = (e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Erreur lors de l\'enregistrement'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.modal-form { display: flex; flex-direction: column; gap: 16px; padding-bottom: 32px; }
.form-field { display: flex; flex-direction: column; gap: 6px; }
.form-label { font-size: 12px; font-weight: 700; color: var(--pk-muted); text-transform: uppercase; letter-spacing: 0.05em; }
.form-input, .form-select {
  background: var(--pk-border);
  border-radius: var(--pk-radius-md);
  --padding-start: 12px; --padding-end: 12px;
  --padding-top: 12px; --padding-bottom: 12px;
}
.form-toggle { display: flex; align-items: center; justify-content: space-between; }
.submit-btn { margin-top: 8px; --background: var(--pk-primary); }
.form-error { color: var(--pk-danger); font-size: 13px; text-align: center; }
</style>
