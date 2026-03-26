<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet></ion-router-outlet>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="dashboard" href="/tabs/dashboard">
          <ion-icon :icon="homeOutline" />
          <ion-label>Accueil</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="months" href="/tabs/months">
          <ion-icon :icon="calendarOutline" />
          <ion-label>Mois</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="categories" href="/tabs/categories">
          <ion-icon :icon="layersOutline" />
          <ion-label>Catégories</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="settings" href="/tabs/settings">
          <ion-icon :icon="settingsOutline" />
          <ion-label>Réglages</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonTabBar, IonTabButton, IonTabs, IonLabel,
  IonIcon, IonPage, IonRouterOutlet,
} from '@ionic/vue';
import {
  homeOutline, calendarOutline, layersOutline, settingsOutline,
} from 'ionicons/icons';
</script>
