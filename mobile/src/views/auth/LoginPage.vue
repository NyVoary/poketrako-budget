<template>
  <ion-page>
    <ion-content :fullscreen="true">
      <div class="login-container">
        <!-- Logo & branding -->
        <div class="login-header">
          <div class="login-logo-container">
            <ion-icon :icon="walletOutline" class="login-logo" />
          </div>
          <h1 class="login-title">Poketrako</h1>
          <p class="login-subtitle">Gestion de budget personnel</p>
        </div>

        <!-- Form card -->
        <div class="login-card">
          <form @submit.prevent="handleLogin">
            <div class="form-group">
              <ion-item lines="none" class="input-item">
                <ion-input
                  v-model="form.email"
                  type="email"
                  label="Email"
                  label-placement="floating"
                  placeholder="votre@email.com"
                  required
                />
              </ion-item>
            </div>

            <div class="form-group">
              <ion-item lines="none" class="input-item">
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
                    size="small"
                    @click="showPassword = !showPassword"
                    class="toggle-password"
                  >
                    <ion-icon :icon="showPassword ? eyeOffOutline : eyeOutline" />
                  </ion-button>
                </ion-input>
              </ion-item>
            </div>

            <div v-if="authStore.error" class="error-message">
              <ion-icon :icon="alertCircleOutline" />
              <span>{{ authStore.error }}</span>
            </div>

            <ion-button
              expand="block"
              type="submit"
              :disabled="authStore.loading"
              class="login-btn"
            >
              <ion-spinner v-if="authStore.loading" name="crescent" />
              <span v-else>Se connecter</span>
            </ion-button>
          </form>
        </div>

        <!-- API status -->
        <div class="api-status" @click="checkApi">
          <div class="status-dot" :class="apiOnline ? 'online' : 'offline'" />
          <span class="status-text">API {{ apiOnline ? 'connectée' : 'hors ligne' }}</span>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonPage, IonContent, IonItem, IonInput,
  IonButton, IonSpinner, IonIcon,
} from '@ionic/vue'
import {
  walletOutline, eyeOutline, eyeOffOutline, alertCircleOutline,
} from 'ionicons/icons'
import { useAuthStore } from '../../stores/auth'
import { authService } from '../../services/auth'

const router = useRouter()
const authStore = useAuthStore()

const form = ref({ email: '', password: '' })
const showPassword = ref(false)
const apiOnline = ref(false)

async function checkApi() {
  apiOnline.value = await authService.healthCheck()
}

async function handleLogin() {
  try {
    await authStore.login(form.value)
    router.replace('/tabs/dashboard')
  } catch {
    // Error handled by store
  }
}

onMounted(() => {
  checkApi()
})
</script>

<style scoped>
.login-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 100%;
  padding: 32px 24px;
  background: var(--pk-bg);
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-logo-container {
  width: 80px;
  height: 80px;
  margin: 0 auto 16px;
  background: linear-gradient(135deg, var(--pk-primary) 0%, #1B4332 100%);
  border-radius: var(--pk-radius-2xl);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--pk-shadow-md);
}

.login-logo {
  font-size: 36px;
  color: white;
}

.login-title {
  font-size: 28px;
  font-weight: 800;
  color: var(--pk-text);
  margin: 0 0 4px;
}

.login-subtitle {
  font-size: 14px;
  color: var(--pk-muted);
  margin: 0;
}

.login-card {
  background: var(--pk-surface);
  border-radius: var(--pk-radius-2xl);
  padding: 24px;
  box-shadow: var(--pk-shadow-md);
}

.form-group {
  margin-bottom: 16px;
}

.input-item {
  --background: var(--pk-bg);
  --border-radius: var(--pk-radius-md);
  --padding-start: 16px;
  --padding-end: 16px;
  --inner-padding-end: 8px;
}

.toggle-password {
  --color: var(--pk-muted);
}

.error-message {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: var(--pk-danger-light);
  color: var(--pk-danger);
  border-radius: var(--pk-radius-md);
  font-size: 13px;
  font-weight: 500;
  margin-bottom: 16px;
}

.login-btn {
  --background: var(--pk-primary);
  --background-activated: #1B4332;
  --border-radius: var(--pk-radius-md);
  height: 50px;
  font-weight: 600;
  font-size: 15px;
  margin-top: 8px;
}

.api-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 32px;
  cursor: pointer;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-dot.online {
  background: var(--pk-primary);
  box-shadow: 0 0 8px var(--pk-primary);
}

.status-dot.offline {
  background: var(--pk-danger);
  box-shadow: 0 0 8px var(--pk-danger);
}

.status-text {
  font-size: 12px;
  color: var(--pk-muted);
  font-weight: 500;
}
</style>
