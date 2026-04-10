<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet />

      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="dashboard" href="/tabs/dashboard">
          <ion-icon :icon="trendingUpOutline" />
          <ion-label>Accueil</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="transactions" href="/tabs/transactions">
          <ion-icon :icon="listOutline" />
          <ion-label>Transactions</ion-label>
        </ion-tab-button>

        <!-- FAB placeholder: visual slot only, not a real tab -->
        <ion-tab-button class="fab-tab-placeholder" :disabled="true">
          <div class="fab-center-btn" @click.stop="toggleFab">
            <ion-icon :icon="fabOpen ? closeOutline : addOutline" />
          </div>
        </ion-tab-button>

        <ion-tab-button tab="gestion" href="/tabs/gestion">
          <ion-icon :icon="optionsOutline" />
          <ion-label>Gestion</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="mois" href="/tabs/mois">
          <ion-icon :icon="calendarOutline" />
          <ion-label>Mois</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>

    <!-- FAB popup menu -->
    <FabMenu v-model:open="fabOpen" @action="onFabAction" />

    <!-- Global modals controlled by uiStore -->
    <ExpenseModal
      :is-open="uiStore.openModalType === 'expense'"
      :editing="uiStore.openModalType === 'expense' ? (uiStore.modalContext as any) : null"
      @update:is-open="(v) => !v && uiStore.closeModal()"
      @saved="uiStore.closeModal()"
    />
    <IncomeModal
      :is-open="uiStore.openModalType === 'income'"
      @update:is-open="(v) => !v && uiStore.closeModal()"
      @saved="uiStore.closeModal()"
    />
    <EventFormModal
      :is-open="uiStore.openModalType === 'event'"
      @update:is-open="(v) => !v && uiStore.closeModal()"
      @saved="uiStore.closeModal()"
    />
    <CategoryFormModal
      :is-open="uiStore.openModalType === 'category'"
      :editing="uiStore.openModalType === 'category' ? (uiStore.modalContext as any) : null"
      @update:is-open="(v) => !v && uiStore.closeModal()"
      @saved="uiStore.closeModal()"
    />
    <FixedChargeFormModal
      :is-open="uiStore.openModalType === 'fixed-charge'"
      :editing="uiStore.openModalType === 'fixed-charge' ? (uiStore.modalContext as any) : null"
      @update:is-open="(v) => !v && uiStore.closeModal()"
      @saved="uiStore.closeModal()"
    />
    <GoalFormModal
      :is-open="uiStore.openModalType === 'goal'"
      :editing="uiStore.openModalType === 'goal' ? (uiStore.modalContext as any) : null"
      @update:is-open="(v) => !v && uiStore.closeModal()"
      @saved="uiStore.closeModal()"
    />
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import {
  IonPage, IonTabs, IonRouterOutlet, IonTabBar, IonTabButton, IonIcon, IonLabel,
} from '@ionic/vue'
import {
  trendingUpOutline, listOutline, addOutline, closeOutline,
  optionsOutline, calendarOutline,
} from 'ionicons/icons'
import FabMenu from '../components/layout/FabMenu.vue'
import ExpenseModal from '../components/modals/ExpenseModal.vue'
import IncomeModal from '../components/modals/IncomeModal.vue'
import EventFormModal from '../components/modals/EventFormModal.vue'
import CategoryFormModal from '../components/modals/CategoryFormModal.vue'
import FixedChargeFormModal from '../components/modals/FixedChargeFormModal.vue'
import GoalFormModal from '../components/modals/GoalFormModal.vue'
import { useUiStore } from '../stores/ui'
import { useHaptics } from '../composables/useHaptics'

const uiStore = useUiStore()
const { impact } = useHaptics()

const fabOpen = ref(false)

async function toggleFab() {
  await impact('light')
  fabOpen.value = !fabOpen.value
}

function onFabAction(type: 'expense' | 'income' | 'event') {
  uiStore.openModal(type)
}
</script>

<style scoped>
.fab-tab-placeholder {
  --ripple-color: transparent;
  pointer-events: none;
  position: relative;
}

.fab-center-btn {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  width: 54px;
  height: 54px;
  background: var(--pk-primary);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 16px rgba(45, 106, 79, 0.4);
  pointer-events: auto;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  z-index: 10;
}

.fab-center-btn:active {
  transform: translateX(-50%) scale(0.93);
  box-shadow: 0 2px 8px rgba(45, 106, 79, 0.3);
}

.fab-center-btn ion-icon {
  font-size: 24px;
  color: white;
  transition: transform 0.2s ease;
}
</style>
