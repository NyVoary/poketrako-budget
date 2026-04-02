<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/gestion" />
        </ion-buttons>
        <ion-title>Catégories</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="uiStore.openModal('category')">
            <ion-icon slot="icon-only" :icon="addOutline" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-refresher slot="fixed" @ionRefresh="handleRefresh">
        <ion-refresher-content />
      </ion-refresher>

      <!-- Loading -->
      <div v-if="loading" class="state-container">
        <ion-spinner name="crescent" color="primary" />
      </div>

      <!-- Empty state -->
      <div v-else-if="categories.length === 0" class="state-container">
        <div class="empty-icon">
          <ion-icon :icon="pricetagsOutline" />
        </div>
        <div class="empty-title">Aucune catégorie</div>
        <div class="empty-text">Créez des catégories pour organiser vos dépenses</div>
        <ion-button fill="solid" @click="uiStore.openModal('category')">
          <ion-icon slot="start" :icon="addOutline" />
          Ajouter une catégorie
        </ion-button>
      </div>

      <!-- List -->
      <div v-else class="categories-list">
        <div class="section">
          <div class="section-header">
            <span class="section-title">Catégories fixes</span>
            <span class="section-count">{{ fixedCategories.length }}</span>
          </div>
          <div class="cards-container">
            <CategoryCard
              v-for="cat in fixedCategories"
              :key="cat.id"
              :category="cat"
              @edit="handleEdit"
              @delete="handleDelete"
            />
          </div>
        </div>

        <div class="section">
          <div class="section-header">
            <span class="section-title">Catégories variables</span>
            <span class="section-count">{{ variableCategories.length }}</span>
          </div>
          <div class="cards-container">
            <CategoryCard
              v-for="cat in variableCategories"
              :key="cat.id"
              :category="cat"
              @edit="handleEdit"
              @delete="handleDelete"
            />
          </div>
        </div>
      </div>
    </ion-content>

    <!-- Delete confirmation alert -->
    <ion-alert
      :is-open="!!deleteTarget"
      header="Supprimer la catégorie ?"
      :message="`Voulez-vous vraiment supprimer « ${deleteTarget?.name} » ?`"
      :buttons="[
        { text: 'Annuler', role: 'cancel', handler: () => { deleteTarget = null } },
        { text: 'Supprimer', role: 'destructive', handler: confirmDelete }
      ]"
      @didDismiss="deleteTarget = null"
    />
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonBackButton,
  IonContent, IonRefresher, IonRefresherContent, IonIcon, IonSpinner, IonAlert,
} from '@ionic/vue'
import { addOutline, pricetagsOutline } from 'ionicons/icons'
import { categoriesService, type Category } from '../../../services/categories'
import { useUiStore } from '../../../stores/ui'
import CategoryCard from '../../../components/gestion/CategoryCard.vue'

const uiStore = useUiStore()
const categories = ref<Category[]>([])
const loading = ref(true)
const deleteTarget = ref<Category | null>(null)

const fixedCategories = computed(() => categories.value.filter(c => c.type === 'fixe'))
const variableCategories = computed(() => categories.value.filter(c => c.type === 'variable'))

async function fetchCategories() {
  loading.value = true
  try {
    categories.value = await categoriesService.getAll()
  } finally {
    loading.value = false
  }
}

async function handleRefresh(event: CustomEvent) {
  await fetchCategories()
  ;(event.target as HTMLIonRefresherElement).complete()
}

function handleEdit(category: Category) {
  uiStore.openModal('category', { editCategory: category })
}

function handleDelete(category: Category) {
  deleteTarget.value = category
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  try {
    await categoriesService.remove(deleteTarget.value.id)
    categories.value = categories.value.filter(c => c.id !== deleteTarget.value!.id)
  } finally {
    deleteTarget.value = null
  }
}

// Reload when modal closes (could have created/edited)
watch(() => uiStore.openModalType, (newVal, oldVal) => {
  if (oldVal === 'category' && newVal === null) {
    fetchCategories()
  }
})

onMounted(fetchCategories)
</script>

<style scoped>
.state-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 24px;
  text-align: center;
  gap: 12px;
}

.empty-icon {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--pk-primary-light);
  color: var(--pk-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  margin-bottom: 8px;
}

.empty-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--pk-text);
}

.empty-text {
  font-size: 14px;
  color: var(--pk-muted);
  max-width: 260px;
}

.categories-list {
  padding: 16px;
  padding-bottom: 80px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.section-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--pk-muted);
  text-transform: uppercase;
  letter-spacing: 0.07em;
}

.section-count {
  font-size: 12px;
  font-weight: 600;
  color: var(--pk-muted);
  background: var(--pk-border);
  padding: 2px 8px;
  border-radius: 10px;
}

.cards-container {
  background: var(--pk-surface);
  border-radius: var(--pk-radius-xl);
  overflow: hidden;
  box-shadow: var(--pk-shadow-sm);
}
</style>
