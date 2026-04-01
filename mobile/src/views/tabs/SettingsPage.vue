<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Réglages</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <!-- User Info -->
      <ion-card v-if="authStore.user">
        <ion-card-content>
          <div class="user-info">
            <ion-avatar>
              <div class="avatar-placeholder">
                {{ authStore.user.name?.charAt(0).toUpperCase() }}
              </div>
            </ion-avatar>
            <div class="user-details">
              <h2>{{ authStore.user.name }}</h2>
              <p>{{ authStore.user.email }}</p>
            </div>
          </div>
        </ion-card-content>
      </ion-card>

      <!-- API Status -->
      <ion-list>
        <ion-item>
          <ion-icon :icon="serverOutline" slot="start"></ion-icon>
          <ion-label>
            <h3>API Backend</h3>
            <p>{{ apiUrl }}</p>
          </ion-label>
          <ion-badge slot="end" :color="apiOnline ? 'success' : 'danger'">
            {{ apiOnline ? 'En ligne' : 'Hors ligne' }}
          </ion-badge>
        </ion-item>
        <ion-item button @click="checkApi">
          <ion-icon :icon="refreshOutline" slot="start"></ion-icon>
          <ion-label>Tester la connexion API</ion-label>
        </ion-item>
      </ion-list>

      <!-- Logout -->
      <ion-button expand="block" color="danger" class="logout-btn" @click="handleLogout">
        <ion-icon :icon="logOutOutline" slot="start"></ion-icon>
        Se déconnecter
      </ion-button>

      <!-- App Info -->
      <div class="app-info">
        <p>Poketrako Mobile v1.0.0</p>
        <p>Ionic + Vue 3 + Capacitor</p>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonCard, IonCardContent, IonList, IonItem, IonLabel,
  IonBadge, IonIcon, IonButton, IonAvatar,
} from '@ionic/vue';
import { serverOutline, refreshOutline, logOutOutline } from 'ionicons/icons';
import { useAuthStore } from '../../stores/auth';
import { authService } from '../../services/auth';

const router = useRouter();
const authStore = useAuthStore();
const apiOnline = ref(false);
const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

async function checkApi() {
  apiOnline.value = await authService.healthCheck();
}

async function handleLogout() {
  await authStore.logout();
  router.replace('/login');
}

onMounted(checkApi);
</script>

<style scoped>
.user-info {
  display: flex; align-items: center; gap: 1rem;
}
.avatar-placeholder {
  width: 48px; height: 48px; border-radius: 50%;
  background: var(--ion-color-primary); color: white;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.2rem; font-weight: 700;
}
.user-details h2 { margin: 0; font-size: 1.1rem; }
.user-details p { margin: 4px 0 0; color: var(--ion-color-medium); }
.logout-btn { margin-top: 2rem; }
.app-info {
  text-align: center; margin-top: 2rem;
  color: var(--ion-color-medium); font-size: 0.8rem;
}
.app-info p { margin: 2px 0; }
</style>
