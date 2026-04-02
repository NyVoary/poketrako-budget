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
        <ion-title>{{ editing ? 'Modifier charge fixe' : 'Nouvelle charge fixe' }}</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="$emit('update:isOpen', false)">Annuler</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <form @submit.prevent="handleSubmit" class="modal-form">
        <div class="form-field">
          <label class="form-label">Nom *</label>
          <ion-input v-model="form.name" type="text" placeholder="Ex: Loyer, Internet..." required class="form-input" />
        </div>

        <div class="form-field">
          <label class="form-label">Montant mensuel (Ar) *</label>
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
import { ref, watch, onMounted } from 'vue'
import {
  IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton,
  IonContent, IonInput, IonSelect, IonSelectOption, IonSpinner,
} from '@ionic/vue'
import { useFixedChargesStore } from '../../stores/fixedCharges'
import categoriesService from '../../services/categories'
import type { Category } from '../../services/categories'
import type { FixedCharge } from '../../services/fixedCharges'

const props = defineProps<{ isOpen: boolean; editing?: FixedCharge | null }>()
const emit = defineEmits<{ 'update:isOpen': [v: boolean]; saved: [] }>()

const fixedChargesStore = useFixedChargesStore()
const categories = ref<Category[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const form = ref({ name: '', amount: '' as string | number, category_id: null as number | null })

onMounted(async () => {
  categories.value = await categoriesService.getAll()
})

watch(() => props.isOpen, (open) => {
  if (open) {
    form.value = {
      name: props.editing?.name ?? '',
      amount: props.editing?.amount ?? '',
      category_id: props.editing?.category?.id ?? null,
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
      amount: Number(form.value.amount),
      category_id: form.value.category_id ?? undefined,
    }
    if (props.editing) {
      await fixedChargesStore.update(props.editing.id, payload)
    } else {
      await fixedChargesStore.create(payload)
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
.form-input, .form-select { background: var(--pk-border); border-radius: var(--pk-radius-md); --padding-start: 12px; --padding-end: 12px; --padding-top: 12px; --padding-bottom: 12px; }
.submit-btn { margin-top: 8px; --background: var(--pk-primary); }
.form-error { color: var(--pk-danger); font-size: 13px; text-align: center; }
</style>
