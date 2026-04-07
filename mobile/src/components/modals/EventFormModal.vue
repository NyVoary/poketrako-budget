<template>
  <ion-modal
    :is-open="isOpen"
    :initial-breakpoint="0.90"
    :breakpoints="[0, 0.90]"
    handle-behavior="cycle"
    @did-dismiss="$emit('update:isOpen', false)"
  >
    <ion-header>
      <ion-toolbar>
        <ion-title>{{ editing ? 'Modifier événement' : 'Nouvel événement' }}</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="$emit('update:isOpen', false)">Annuler</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <form @submit.prevent="handleSubmit" class="modal-form">
        <div class="form-field">
          <label class="form-label">Nom *</label>
          <ion-input v-model="form.name" type="text" placeholder="Ex: Pâques 2026" required class="form-input" />
        </div>

        <div class="form-row">
          <div class="form-field">
            <label class="form-label">Début *</label>
            <ion-input v-model="form.start_date" type="date" required class="form-input" />
          </div>
          <div class="form-field">
            <label class="form-label">Fin *</label>
            <ion-input v-model="form.end_date" type="date" required class="form-input" />
          </div>
        </div>

        <div class="form-field">
          <label class="form-label">Budget estimé (Ar) *</label>
          <ion-input v-model="form.estimated_budget" type="number" placeholder="0" required class="form-input" />
        </div>

        <div class="form-field">
          <label class="form-label">Description</label>
          <ion-textarea v-model="form.description" placeholder="Description (optionnel)" class="form-input" :rows="2" />
        </div>

        <ion-button type="submit" expand="block" class="submit-btn" :disabled="loading">
          <ion-spinner v-if="loading" name="crescent" slot="start" />
          {{ editing ? 'Modifier' : 'Créer' }}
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
  IonContent, IonInput, IonTextarea, IonSpinner,
} from '@ionic/vue'
import { useEventsStore } from '../../stores/events'
import type { AppEvent } from '../../services/events'

const props = defineProps<{ isOpen: boolean; editing?: AppEvent | null }>()
const emit = defineEmits<{ 'update:isOpen': [v: boolean]; saved: [] }>()

const eventsStore = useEventsStore()
const loading = ref(false)
const error = ref<string | null>(null)

const form = ref({
  name: '',
  start_date: '',
  end_date: '',
  estimated_budget: '' as string | number,
  description: '',
})

watch(() => props.isOpen, (open) => {
  if (open) {
    form.value = {
      name: props.editing?.name ?? '',
      start_date: props.editing?.start_date?.substring(0, 10) ?? '',
      end_date: props.editing?.end_date?.substring(0, 10) ?? '',
      estimated_budget: props.editing?.estimated_budget ?? '',
      description: props.editing?.description ?? '',
    }
    error.value = null
  }
})

async function handleSubmit() {
  loading.value = true
  error.value = null
  try {
    const payload = {
      name: form.value.name,
      start_date: form.value.start_date,
      end_date: form.value.end_date,
      estimated_budget: Number(form.value.estimated_budget),
      description: form.value.description || undefined,
    }
    if (props.editing) {
      await eventsStore.update(props.editing.id, payload)
    } else {
      await eventsStore.create(payload)
    }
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
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.form-field { display: flex; flex-direction: column; gap: 6px; }
.form-label { font-size: 12px; font-weight: 700; color: var(--pk-muted); text-transform: uppercase; letter-spacing: 0.05em; }
.form-input { background: var(--pk-border); border-radius: var(--pk-radius-md); --padding-start: 12px; --padding-end: 12px; --padding-top: 12px; --padding-bottom: 12px; }
.submit-btn { margin-top: 8px; --background: var(--pk-gold); }
.form-error { color: var(--pk-danger); font-size: 13px; text-align: center; }
</style>
