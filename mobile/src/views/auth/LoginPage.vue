<template>
  <ion-page>
    <ion-content :fullscreen="true">
      <div class="login-wrapper">
        <!-- Logo -->
        <div class="login-header">
          <img src="/logo-name.png" alt="Poketrako" class="login-logo" />
        </div>

        <!-- Card formulaire -->
        <div class="login-card">
          <h1 class="login-title">Connexion</h1>

          <form @submit.prevent="handleLogin">
            <div class="field-group">
              <label class="field-label">EMAIL</label>
              <ion-item lines="none" class="field-item">
                <ion-input
                  v-model="form.email"
                  type="email"
                  placeholder="ex. ash@poketrako.com"
                  autocomplete="email"
                  required
                />
              </ion-item>
            </div>

            <div class="field-group">
              <label class="field-label">MOT DE PASSE</label>
              <ion-item lines="none" class="field-item">
                <ion-input
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="••••••••"
                  autocomplete="current-password"
                  required
                >
                  <ion-button
                    slot="end"
                    fill="clear"
                    size="small"
                    @click="showPassword = !showPassword"
                    class="toggle-btn"
                  >
                    <ion-icon :icon="showPassword ? eyeOffOutline : eyeOutline" />
                  </ion-button>
                </ion-input>
              </ion-item>
            </div>

            <div v-if="authStore.error" class="error-box">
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

        <!-- Statut API -->
        <button class="api-status" @click="checkApi">
          <span class="status-dot" :class="apiOnline ? 'online' : 'offline'" />
          <span class="status-label">API {{ apiOnline ? 'connectée' : 'hors ligne' }}</span>
        </button>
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
import { eyeOutline, eyeOffOutline, alertCircleOutline } from 'ionicons/icons'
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
  authStore.error = null
})
</script>

<style scoped>
.login-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  padding: 40px 24px 32px;
  background: var(--pk-bg);
}

.login-header {
  margin-bottom: 32px;
  text-align: center;
}

.login-logo {
  height: 96px;
  width: auto;
  object-fit: contain;
}

.login-card {
  width: 100%;
  max-width: 440px;
  background: var(--pk-surface);
  border-radius: var(--pk-radius-2xl);
  padding: 28px 24px;
  box-shadow: var(--pk-shadow-md);
}

.login-title {
  font-size: 22px;
  font-weight: 700;
  color: var(--pk-text);
  margin: 0 0 24px;
  text-align: center;
}

.field-group {
  margin-bottom: 16px;
}

.field-label {
  display: block;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--pk-muted);
  margin-bottom: 6px;
  padding-left: 4px;
}

.field-item {
  --background: var(--pk-bg);
  --border-radius: 12px;
  --padding-start: 14px;
  --padding-end: 8px;
  --inner-padding-end: 0;
  border-radius: 12px;
}

.toggle-btn {
  --color: var(--pk-muted);
  margin: 0;
}

.error-box {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 14px;
  background: rgba(194, 91, 63, 0.08);
  color: var(--ion-color-danger);
  border-radius: 12px;
  font-size: 13px;
  font-weight: 500;
  margin-bottom: 16px;
}

.login-btn {
  --background: var(--ion-color-primary);
  --background-activated: #1B4332;
  --border-radius: 12px;
  height: 50px;
  font-weight: 600;
  font-size: 15px;
  margin-top: 8px;
  text-transform: none;
  letter-spacing: 0;
}

.api-status {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 28px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px 12px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.status-dot.online {
  background: var(--ion-color-primary);
  box-shadow: 0 0 6px var(--ion-color-primary);
}

.status-dot.offline {
  background: var(--ion-color-danger);
  box-shadow: 0 0 6px var(--ion-color-danger);
}

.status-label {
  font-size: 12px;
  color: var(--pk-muted);
  font-weight: 500;
}
</style>
