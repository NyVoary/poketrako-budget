<template>
  <ion-page>
    <ion-content class="ion-padding" :fullscreen="true">
      <div class="login-container">
        <div class="login-header">
          <ion-icon :icon="walletOutline" class="login-logo"></ion-icon>
          <h1>Poketrako</h1>
          <p>Gestion de budget personnel</p>
        </div>

        <form @submit.prevent="handleLogin">
          <ion-list>
            <ion-item>
              <ion-input
                v-model="form.email"
                type="email"
                label="Email"
                label-placement="floating"
                placeholder="votre@email.com"
                required
              ></ion-input>
            </ion-item>

            <ion-item>
              <ion-input
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                label="Mot de passe"
                label-placement="floating"
                placeholder="********"
                required
              >
                <ion-button
                  slot="end"
                  fill="clear"
                  @click="showPassword = !showPassword"
                >
                  <ion-icon :icon="showPassword ? eyeOffOutline : eyeOutline"></ion-icon>
                </ion-button>
              </ion-input>
            </ion-item>
          </ion-list>

          <ion-text v-if="authStore.error" color="danger" class="error-text">
            <p>{{ authStore.error }}</p>
          </ion-text>

          <ion-button
            expand="block"
            type="submit"
            :disabled="authStore.loading"
            class="login-btn"
          >
            <ion-spinner v-if="authStore.loading" name="crescent"></ion-spinner>
            <span v-else>Se connecter</span>
          </ion-button>
        </form>

        <div class="api-status">
          <ion-chip :color="apiOnline ? 'success' : 'danger'" @click="checkApi">
            <ion-icon :icon="apiOnline ? cloudDoneOutline : cloudOfflineOutline"></ion-icon>
            <ion-label>API {{ apiOnline ? 'connectée' : 'hors ligne' }}</ion-label>
          </ion-chip>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage, IonContent, IonList, IonItem, IonInput,
  IonButton, IonText, IonSpinner, IonIcon, IonChip, IonLabel,
} from '@ionic/vue';
import {
  walletOutline, eyeOutline, eyeOffOutline,
  cloudDoneOutline, cloudOfflineOutline,
} from 'ionicons/icons';
import { useAuthStore } from '../../stores/auth';
import { authService } from '../../services/auth';

const router = useRouter();
const authStore = useAuthStore();

const form = ref({ email: '', password: '' });
const showPassword = ref(false);
const apiOnline = ref(false);

async function checkApi() {
  apiOnline.value = await authService.healthCheck();
}

async function handleLogin() {
  try {
    await authStore.login(form.value);
    router.replace('/tabs/dashboard');
  } catch {
    // Error handled by store
  }
}

onMounted(() => {
  checkApi();
});
</script>

<style scoped>
.login-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 100%;
  max-width: 400px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.login-header {
  text-align: center;
  margin-bottom: 2rem;
}

.login-logo {
  font-size: 4rem;
  color: var(--ion-color-primary);
}

.login-header h1 {
  margin: 0.5rem 0 0.25rem;
  font-size: 1.8rem;
  font-weight: 700;
}

.login-header p {
  margin: 0;
  color: var(--ion-color-medium);
}

.login-btn {
  margin-top: 1.5rem;
}

.error-text {
  display: block;
  text-align: center;
  margin-top: 1rem;
}

.api-status {
  text-align: center;
  margin-top: 2rem;
}
</style>
