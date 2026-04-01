import { createRouter, createWebHistory } from '@ionic/vue-router';
import { RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import TabsPage from '../views/TabsPage.vue';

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
        path: 'months',
        name: 'Months',
        component: () => import('../views/tabs/MonthsPage.vue'),
      },
      {
        path: 'months/:id',
        name: 'MonthDetail',
        component: () => import('../views/tabs/MonthDetailPage.vue'),
      },
      {
        path: 'categories',
        name: 'Categories',
        component: () => import('../views/tabs/CategoriesPage.vue'),
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('../views/tabs/SettingsPage.vue'),
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach((to, _from, next) => {
  const authStore = useAuthStore();

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login');
  } else if (to.meta.guest && authStore.isAuthenticated) {
    next('/tabs/dashboard');
  } else {
    next();
  }
});

export default router;
