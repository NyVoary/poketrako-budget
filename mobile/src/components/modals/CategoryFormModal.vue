<template>
  <ion-modal
    :is-open="isOpen"
    :initial-breakpoint="0.65"
    :breakpoints="[0, 0.65]"
    handle-behavior="cycle"
    @did-dismiss="$emit('update:isOpen', false)"
  >
    <ion-header>
      <ion-toolbar>
        <ion-title>{{ editing ? 'Modifier catégorie' : 'Nouvelle catégorie' }}</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="$emit('update:isOpen', false)">Annuler</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <form @submit.prevent="handleSubmit" class="modal-form">
        <div class="form-field">
          <label class="form-label">Nom *</label>
          <ion-input v-model="form.name" type="text" placeholder="Nom de la catégorie" required class="form-input" />
        </div>

        <div class="form-field">
          <label class="form-label">Type *</label>
          <ion-segment v-model="form.type" class="type-segment">
            <ion-segment-button value="variable">Variable</ion-segment-button>
            <ion-segment-button value="fixe">Fixe</ion-segment-button>
          </ion-segment>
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
  IonContent, IonInput, IonSegment, IonSegmentButton, IonSpinner,
} from '@ionic/vue'
import categoriesService from '../../services/categories'
import type { Category } from '../../services/categories'

const props = defineProps<{ isOpen: boolean; editing?: Category | null }>()
const emit = defineEmits<{ 'update:isOpen': [v: boolean]; saved: [cat: Category] }>()

const loading = ref(false)
const error = ref<string | null>(null)
const form = ref({ name: '', type: 'variable' as 'variable' | 'fixe' })

watch(() => props.isOpen, (open) => {
  if (open) {
    form.value = {
      name: props.editing?.name ?? '',
      type: props.editing?.type ?? 'variable',
    }
    error.value = null
  }
})

async function handleSubmit() {
  loading.value = true
  error.value = null
  try {
    const cat = props.editing
      ? await categoriesService.update(props.editing.id, form.value)
      : await categoriesService.create(form.value)
    emit('saved', cat)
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
.type-segment { --background: var(--pk-border); border-radius: var(--pk-radius-md); }
.submit-btn { margin-top: 8px; --background: var(--pk-primary); }
.form-error { color: var(--pk-danger); font-size: 13px; text-align: center; }
</style>
