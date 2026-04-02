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
        <ion-title>{{ editing ? 'Modifier objectif' : 'Nouvel objectif' }}</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="$emit('update:isOpen', false)">Annuler</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <form @submit.prevent="handleSubmit" class="modal-form">
        <div class="form-field">
          <label class="form-label">Nom *</label>
          <ion-input v-model="form.name" type="text" placeholder="Ex: Rentrée scolaire..." required class="form-input" />
        </div>

        <div class="form-field">
          <label class="form-label">Montant cible (Ar) *</label>
          <ion-input v-model="form.target_amount" type="number" placeholder="0" required class="form-input" />
        </div>

        <div class="form-field">
          <label class="form-label">Date limite</label>
          <ion-input v-model="form.deadline" type="date" class="form-input" />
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
  IonContent, IonInput, IonSpinner,
} from '@ionic/vue'
import { useGoalsStore } from '../../stores/goals'
import type { Goal } from '../../services/goals'

const props = defineProps<{ isOpen: boolean; editing?: Goal | null }>()
const emit = defineEmits<{ 'update:isOpen': [v: boolean]; saved: [] }>()

const goalsStore = useGoalsStore()
const loading = ref(false)
const error = ref<string | null>(null)
const form = ref({ name: '', target_amount: '' as string | number, deadline: '' })

watch(() => props.isOpen, (open) => {
  if (open) {
    form.value = {
      name: props.editing?.name ?? '',
      target_amount: props.editing?.target_amount ?? '',
      deadline: props.editing?.deadline ?? '',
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
      target_amount: Number(form.value.target_amount),
      deadline: form.value.deadline || undefined,
    }
    if (props.editing) {
      await goalsStore.update(props.editing.id, payload)
    } else {
      await goalsStore.create(payload)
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
.form-field { display: flex; flex-direction: column; gap: 6px; }
.form-label { font-size: 12px; font-weight: 700; color: var(--pk-muted); text-transform: uppercase; letter-spacing: 0.05em; }
.form-input { background: var(--pk-border); border-radius: var(--pk-radius-md); --padding-start: 12px; --padding-end: 12px; --padding-top: 12px; --padding-bottom: 12px; }
.submit-btn { margin-top: 8px; --background: var(--pk-primary); }
.form-error { color: var(--pk-danger); font-size: 13px; text-align: center; }
</style>
