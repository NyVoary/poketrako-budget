<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Catégories</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <ion-refresher slot="fixed" @ionRefresh="doRefresh($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      <div v-if="loading" class="loading-container">
        <ion-spinner name="crescent"></ion-spinner>
      </div>

      <template v-else>
        <ion-list v-if="categories.length">
          <ion-item-sliding v-for="cat in categories" :key="cat.id">
            <ion-item>
              <ion-label>
                <h2>{{ cat.name }}</h2>
              </ion-label>
              <ion-badge slot="end" :color="cat.type === 'fixe' ? 'primary' : 'secondary'">
                {{ cat.type === 'fixe' ? 'Fixe' : 'Variable' }}
              </ion-badge>
            </ion-item>
            <ion-item-options side="end">
              <ion-item-option color="danger" @click="removeCategory(cat.id)">
                <ion-icon :icon="trashOutline" slot="icon-only"></ion-icon>
              </ion-item-option>
            </ion-item-options>
          </ion-item-sliding>
        </ion-list>

        <div v-else class="empty-state">
          <ion-icon :icon="layersOutline" class="empty-icon"></ion-icon>
          <h3>Aucune catégorie</h3>
        </div>
      </template>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonList, IonItem, IonItemSliding, IonItemOptions, IonItemOption,
  IonLabel, IonBadge, IonIcon, IonSpinner,
  IonRefresher, IonRefresherContent, alertController,
} from '@ionic/vue';
import { trashOutline, layersOutline } from 'ionicons/icons';
import { categoriesService, type Category } from '../../services/categories';

const categories = ref<Category[]>([]);
const loading = ref(false);

async function fetchCategories() {
  loading.value = true;
  try {
    categories.value = await categoriesService.getAll();
  } catch (err) {
    console.error('Erreur:', err);
  } finally {
    loading.value = false;
  }
}

async function removeCategory(id: number) {
  const alert = await alertController.create({
    header: 'Confirmer',
    message: 'Supprimer cette catégorie ?',
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      {
        text: 'Supprimer',
        role: 'destructive',
        handler: async () => {
          await categoriesService.remove(id);
          await fetchCategories();
        },
      },
    ],
  });
  await alert.present();
}

async function doRefresh(event: any) {
  await fetchCategories();
  event.target.complete();
}

onMounted(fetchCategories);
</script>

<style scoped>
.loading-container { display: flex; justify-content: center; padding: 3rem; }
.empty-state { text-align: center; padding: 3rem 1rem; }
.empty-icon { font-size: 4rem; color: var(--ion-color-medium); }
</style>
