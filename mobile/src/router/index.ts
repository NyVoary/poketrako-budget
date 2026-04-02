import { createRouter, createWebHistory } from '@ionic/vue-router'
import { RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import TabsPage from '../views/TabsPage.vue'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/auth/LoginPage.vue'),
    meta: { guest: true },
  },
  {
    path: '/',
    redirect: '/tabs/dashboard',
  },
  {
    path: '/tabs/',
    component: TabsPage,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: '/tabs/dashboard',
      },
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('../views/tabs/DashboardPage.vue'),
      },
      {
        path: 'transactions',
        name: 'Transactions',
        component: () => import('../views/tabs/TransactionsPage.vue'),
      },
      {
        path: 'gestion',
        name: 'Gestion',
        component: () => import('../views/tabs/GestionPage.vue'),
        children: [
          {
            path: '',
            name: 'GestionOverview',
            component: () => import('../views/tabs/gestion/GestionOverview.vue'),
          },
          {
            path: 'categories',
            name: 'GestionCategories',
            component: () => import('../views/tabs/gestion/CategoriesSubPage.vue'),
          },
          {
            path: 'fixed-charges',
            name: 'GestionFixedCharges',
            component: () => import('../views/tabs/gestion/FixedChargesSubPage.vue'),
          },
          {
            path: 'goals',
            name: 'GestionGoals',
            component: () => import('../views/tabs/gestion/GoalsSubPage.vue'),
          },
          {
            path: 'events',
            name: 'GestionEvents',
            component: () => import('../views/tabs/gestion/EventsSubPage.vue'),
          },
        ],
      },
      {
        path: 'mois',
        name: 'Mois',
        component: () => import('../views/tabs/MoisPage.vue'),
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('../views/tabs/SettingsPage.vue'),
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach((to, _from, next) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login')
  } else if (to.meta.guest && authStore.isAuthenticated) {
    next('/tabs/dashboard')
  } else {
    next()
  }
})

export default router
